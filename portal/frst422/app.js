/* FRST 422 browser lab: rolling-horizon planning under stochastic disturbance.
 *
 * This is a teaching model, not an operational forecast and not the full WS4
 * optimizer. The landscape, block geometry and standing-volume curves come from
 * the public AFRF Gavin Lake WS4 instance. The disturbance generator, harvest
 * scheduler and visualization are intentionally compact and auditable.
 */
(() => {
  'use strict';

  const DATA = window.GAVIN_DATA;
  if (!DATA) {
    document.body.innerHTML =
      '<p style="padding:2rem;font:16px system-ui">The Gavin Lake data file did not load. ' +
      'Serve this folder over HTTP or check <code>data/gavin.js</code>.</p>';
    return;
  }

  const PERIODS = 20;
  const PERIOD_YEARS = 10;
  const MIN_AGE = 80;
  const MAX_AGE = 300;
  const DPR = () => Math.min(2, window.devicePixelRatio || 1);

  const $ = (id) => document.getElementById(id);
  const els = {
    run: $('run'),
    play: $('play'),
    seed: $('seed'),
    disturbance: $('disturbance'),
    landbase: $('landbase'),
    returnInterval: $('return'),
    returnOut: $('returnOut'),
    target: $('target'),
    targetOut: $('targetOut'),
    salvage: $('salvage'),
    salvageOut: $('salvageOut'),
    spatial: $('spatial'),
    mapRolling: $('mapRolling'),
    mapStatic: $('mapStatic'),
    mapDifference: $('mapDifference'),
    mapNote: $('mapNote'),
    mapBadge: $('mapBadge'),
    mapLegend: $('mapLegend'),
    map: $('map'),
    tooltip: $('tooltip'),
    periodTitle: $('periodTitle'),
    periodSummary: $('periodSummary'),
    time: $('time'),
    timeOut: $('timeOut'),
    prev: $('prev'),
    next: $('next'),
    harvestChart: $('harvestChart'),
    stockChart: $('stockChart'),
    eventLog: $('eventLog'),
    eventCount: $('eventCount'),
    comparisonTable: $('comparisonTable'),
    runStatus: $('runStatus'),
    focus: $('focus'),
    guidedStepLabel: $('guidedStepLabel'),
    guidedTitle: $('guidedTitle'),
    guidedText: $('guidedText'),
    guidedPrev: $('guidedPrev'),
    guidedNext: $('guidedNext'),
    takeaway: $('takeaway'),
    scaleBar: $('scaleBar'),
  };

  const state = {
    results: null,
    events: [],
    params: null,
    current: 0,
    view: 'rolling',
    playing: false,
    timer: null,
    selected: null,
    guidedStep: -1,
    guidedBusy: false,
    mapSize: { w: 0, h: 0 },
    paths: null,
    projection: null,
    hoverRaf: null,
  };

  // -------------------------------------------------------------------------
  // Small utilities
  // -------------------------------------------------------------------------

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const sum = (values) => values.reduce((a, b) => a + b, 0);
  const mean = (values) => (values.length ? sum(values) / values.length : 0);

  function fmtInt(value) {
    return Math.round(value).toLocaleString('en-CA');
  }

  function fmtM3(value) {
    return `${fmtInt(value)} m³`;
  }

  function fmtCompact(value) {
    const abs = Math.abs(value);
    if (abs >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (abs >= 1e3) return `${(value / 1e3).toFixed(0)}k`;
    return `${Math.round(value)}`;
  }

  function fmtHa(value) {
    return `${fmtInt(value)} ha`;
  }

  function fmtPct(value) {
    return `${Math.round(value * 100)}%`;
  }

  function niceMax(value) {
    if (!Number.isFinite(value) || value <= 0) return 1;
    const exponent = Math.floor(Math.log10(value));
    const fraction = value / 10 ** exponent;
    const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
    return nice * 10 ** exponent;
  }

  function mulberry32(seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function poisson(lambda, rng) {
    if (lambda <= 0) return 0;
    const limit = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k += 1;
      p *= rng();
    } while (p > limit && k < 20);
    return k - 1;
  }

  function ageColor(age) {
    if (age < 40) return '#d9f0c4';
    if (age < 80) return '#b7e4a0';
    if (age < 120) return '#8fd07a';
    if (age < 200) return '#3f8f4a';
    return '#1d4d33';
  }

  function mutedAgeColor(age) {
    if (age < 40) return '#e7efe2';
    if (age < 80) return '#d9e7d4';
    if (age < 120) return '#c9ddc5';
    if (age < 200) return '#b6ceb6';
    return '#a3bdaa';
  }

  function ageClass(age) {
    if (age < 40) return '0–40 yr';
    if (age < 80) return '40–80 yr';
    if (age < 120) return '80–120 yr';
    if (age < 200) return '120–200 yr';
    return '200+ yr';
  }

  // -------------------------------------------------------------------------
  // Landscape state and process model
  // -------------------------------------------------------------------------

  function makeState(landbase = 'all') {
    return {
      blocks: DATA.blocks.map((b, index) => ({
        index,
        id: b.id,
        area: b.a,
        age: b.age,
        managed: b.m === 1,
        harvestable: landbase === 'all' || b.m === 1,
        curve: b.c,
        bec: b.bec,
        cx: b.cx,
        cy: b.cy,
        poly: b.p,
        volume: b.a * DATA.curves[b.c][b.age],
      })),
    };
  }

  function cloneState(s) {
    return { blocks: s.blocks.map((b) => ({ ...b })) };
  }

  function yieldAt(block, age) {
    const a = clamp(Math.round(age), 0, MAX_AGE);
    return block.area * DATA.curves[block.curve][a];
  }

  function totalVolume(s) {
    return sum(s.blocks.map((b) => b.volume));
  }

  function advance(s) {
    for (const block of s.blocks) {
      const previousAge = block.age;
      const previousPotential = yieldAt(block, previousAge);
      block.age = Math.min(MAX_AGE, block.age + PERIOD_YEARS);
      const potential = yieldAt(block, block.age);
      const increment = Math.max(0, potential - previousPotential);
      block.volume = Math.min(potential, block.volume + increment);
    }
  }

  function harvestBlock(block, period) {
    const volume = block.volume;
    block.volume = 0;
    block.age = 0;
    block.lastHarvest = period;
    return volume;
  }

  function applyEvent(s, event, period, salvageRate) {
    let salvage = 0;
    let lost = 0;
    let area = 0;

    for (const [index, severity] of event.impacts) {
      const block = s.blocks[index];
      if (!block) continue;
      const before = block.volume;
      const killed = before * severity;
      area += block.area;

      if (before > 0) {
        block.volume = Math.max(0, before - killed);
        if (event.type === 'fire' && severity >= 0.65) {
          block.age = 0;
          block.volume = 0;
        }
        const merchantableKilled = block.harvestable ? killed : 0;
        const recovered = merchantableKilled * salvageRate;
        salvage += recovered;
        lost += killed - recovered;
      }
    }

    return { salvage, lost, area };
  }

  function generateEvents(seed, params) {
    const rng = mulberry32(seed);
    const eventsByPeriod = Array.from({ length: PERIODS }, () => []);
    const pool = DATA.blocks
      .map((block, index) => ({ ...block, index }))
      .filter((b) => b.a > 0 && (b.age > 0 || b.m === 1));
    if (params.disturbance === 'none') return eventsByPeriod;
    const lambda = PERIOD_YEARS / params.returnInterval;
    let serial = 0;

    for (let period = 1; period < PERIODS; period += 1) {
      let count = poisson(lambda, rng);
      if (count > 2) count = 2;
      for (let i = 0; i < count; i += 1) {
        const type =
          params.disturbance === 'both'
            ? rng() < 0.5
              ? 'blowdown'
              : 'fire'
            : params.disturbance;
        const center = pool[Math.floor(rng() * pool.length)];
        if (!center) continue;
        const targetArea =
          type === 'fire'
            ? 150 + 500 * rng() * rng()
            : 80 + 320 * rng() * rng();
        const baseSeverity =
          type === 'fire' ? 0.45 + 0.55 * rng() : 0.25 + 0.55 * rng();
        const angle = rng() * Math.PI * 2;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const ranked = pool
          .map((block) => {
            const dx = block.cx - center.cx;
            const dy = block.cy - center.cy;
            let distance;
            if (type === 'blowdown') {
              const nx = dx * cos + dy * sin;
              const ny = -dx * sin + dy * cos;
              distance = Math.sqrt((nx / 2.4) ** 2 + (ny / 0.9) ** 2);
            } else {
              distance = Math.sqrt(dx * dx + dy * dy);
            }
            return { block, score: distance * (0.72 + 0.56 * rng()) };
          })
          .sort((a, b) => a.score - b.score || a.block.id.localeCompare(b.block.id));

        const impacts = [];
        let area = 0;
        for (const row of ranked) {
          if (area >= targetArea) break;
          const severity = clamp(
            baseSeverity * (0.55 + 0.9 * rng()),
            0.05,
            1,
          );
          impacts.push([row.block.index, severity]);
          area += row.block.a;
        }
        if (!impacts.length) continue;
        serial += 1;
        eventsByPeriod[period].push({
          id: `E${serial}`,
          period,
          year: period * PERIOD_YEARS,
          type,
          area,
          severityMean: mean(impacts.map((row) => row[1])),
          impacts,
          center: [center.cx, center.cy],
        });
      }
    }

    return eventsByPeriod;
  }

  function distance(a, b) {
    return Math.hypot(a.cx - b.cx, a.cy - b.cy);
  }

  function selectHarvest(s, target, spatial) {
    const eligible = s.blocks
      .filter((b) => b.harvestable && b.age >= MIN_AGE && b.volume > 0)
      .sort(
        (a, b) =>
          b.volume - a.volume ||
          b.age - a.age ||
          a.id.localeCompare(b.id, undefined, { numeric: true }),
      );

    const selected = [];
    const selectedIds = new Set();
    let total = 0;
    const minDistance = spatial ? 120 : 0;

    function tryAdd(block, useDistance, useOvershoot) {
      if (selectedIds.has(block.id)) return false;
      if (useDistance && minDistance > 0) {
        if (selected.some((other) => distance(block, other) < minDistance)) {
          return false;
        }
      }
      if (
        useOvershoot &&
        total > target * 0.85 &&
        total + block.volume > target * 1.15
      ) {
        return false;
      }
      selected.push(block);
      selectedIds.add(block.id);
      total += block.volume;
      return true;
    }

    for (const block of eligible) {
      if (total >= target) break;
      tryAdd(block, true, true);
    }

    if (total < target) {
      for (const block of eligible) {
        if (total >= target * 1.01) break;
        tryAdd(block, false, false);
      }
    }

    return selected.map((block) => block.index);
  }

  function planHarvest(s, startPeriod, endPeriod, params) {
    const sim = cloneState(s);
    const plan = Array.from({ length: PERIODS }, () => []);
    for (let period = startPeriod; period <= endPeriod; period += 1) {
      const ids = selectHarvest(sim, params.target, params.spatial);
      plan[period] = ids;
      for (const index of ids) {
        harvestBlock(sim.blocks[index], period);
      }
      advance(sim);
    }
    return plan;
  }

  function snapshot(s) {
    return {
      ages: Uint16Array.from(s.blocks.map((b) => b.age)),
      volumes: Float32Array.from(s.blocks.map((b) => b.volume)),
    };
  }

  function runScenario(mode, events, params) {
    const s = makeState(params.landbase);
    const result = {
      mode,
      periods: [],
      snapshots: [snapshot(s)],
    };
    let plan = mode === 'static' ? planHarvest(s, 0, PERIODS - 1, params) : null;

    for (let period = 0; period < PERIODS; period += 1) {
      const periodEvents = events[period] || [];
      const eventSummaries = [];
      let salvage = 0;
      let lost = 0;
      let disturbedArea = 0;

      for (const event of periodEvents) {
        const applied = applyEvent(s, event, period, params.salvageRate);
        salvage += applied.salvage;
        lost += applied.lost;
        disturbedArea += applied.area;
        eventSummaries.push({
          ...event,
          appliedArea: applied.area,
          salvage: applied.salvage,
          lost: applied.lost,
        });
      }

      if (mode === 'rolling') {
        plan = planHarvest(s, period, PERIODS - 1, params);
      }

      const harvestIds = plan[period] || [];
      let harvest = 0;
      for (const index of harvestIds) {
        harvest += harvestBlock(s.blocks[index], period);
      }

      advance(s);
      result.periods.push({
        period,
        year: period * PERIOD_YEARS,
        harvest,
        salvage,
        lost,
        disturbedArea,
        eventSummaries,
        harvestIds,
        stockEnd: totalVolume(s),
      });
      result.snapshots.push(snapshot(s));
    }

    return result;
  }

  function metrics(result, target) {
    const harvests = result.periods.map((p) => p.harvest);
    const below = harvests.filter((value) => value < target * 0.98).length;
    return {
      totalHarvest: sum(harvests),
      meanHarvest: mean(harvests),
      minHarvest: Math.min(...harvests),
      periodsBelow: below,
      hitRate: (PERIODS - below) / PERIODS,
      endingStock: result.periods[PERIODS - 1].stockEnd,
      salvage: sum(result.periods.map((p) => p.salvage)),
      lost: sum(result.periods.map((p) => p.lost)),
      disturbedArea: sum(result.periods.map((p) => p.disturbedArea)),
    };
  }

  // -------------------------------------------------------------------------
  // Simulation run and UI state
  // -------------------------------------------------------------------------

  function readParams() {
    return {
      seed: clamp(parseInt(els.seed.value, 10) || 1, 1, 9999),
      disturbance: els.disturbance.value,
      landbase: els.landbase.value,
      returnInterval: parseInt(els.returnInterval.value, 10),
      target: parseInt(els.target.value, 10) * 1000,
      salvageRate: parseInt(els.salvage.value, 10) / 100,
      spatial: els.spatial.checked,
    };
  }

  function updateControlLabels() {
    els.returnOut.textContent = `${els.returnInterval.value} yr`;
    els.targetOut.textContent = `${els.target.value}k m³ / period`;
    els.salvageOut.textContent = `${els.salvage.value}%`;
  }

  function syncMapButtons() {
    els.mapRolling.classList.toggle('active', state.view === 'rolling');
    els.mapStatic.classList.toggle('active', state.view === 'static');
    els.mapDifference.classList.toggle('active', state.view === 'difference');
  }

  function setControlValues(values) {
    if (values.disturbance !== undefined) els.disturbance.value = values.disturbance;
    if (values.landbase !== undefined) els.landbase.value = values.landbase;
    if (values.seed !== undefined) els.seed.value = values.seed;
    if (values.returnInterval !== undefined) els.returnInterval.value = values.returnInterval;
    if (values.target !== undefined) els.target.value = values.target;
    if (values.salvage !== undefined) els.salvage.value = values.salvage;
    if (values.spatial !== undefined) els.spatial.checked = values.spatial;
    updateControlLabels();
  }

  function runSimulation(onDone) {
    updateControlLabels();
    const params = readParams();
    els.run.disabled = true;
    els.runStatus.textContent = 'Running…';
    stopPlay();

    setTimeout(() => {
      const events = generateEvents(params.seed, params);
      const staticResult = runScenario('static', events, params);
      const rollingResult = runScenario('rolling', events, params);
      state.params = params;
      state.events = events;
      state.results = { static: staticResult, rolling: rollingResult };
      state.current = 0;
      state.view = 'rolling';
      state.selected = null;
      syncMapButtons();
      els.play.disabled = false;
      els.run.disabled = false;
      const count = events.flat().length;
      els.runStatus.textContent = `Run complete · ${count} disturbance${count === 1 ? '' : 's'} · seed ${params.seed}`;
      renderAll();
      if (typeof onDone === 'function') onDone();
    }, 25);
  }

  function setCurrent(period) {
    state.current = clamp(period, 0, PERIODS);
    if (state.current >= PERIODS) stopPlay();
    renderAll();
  }

  function togglePlay() {
    if (!state.results) return;
    if (state.playing) {
      stopPlay();
      return;
    }
    if (state.current >= PERIODS) state.current = 0;
    state.playing = true;
    els.play.textContent = '❚❚ Pause';
    state.timer = setInterval(() => {
      if (state.current >= PERIODS) {
        stopPlay();
      } else {
        setCurrent(state.current + 1);
      }
    }, 900);
    renderAll();
  }

  function stopPlay() {
    state.playing = false;
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
    els.play.textContent = '▶ Play';
  }

  function setView(view) {
    state.view = view;
    syncMapButtons();
    renderAll();
  }

  // -------------------------------------------------------------------------
  // Guided walkthrough
  // -------------------------------------------------------------------------

  const GUIDED_STEPS = [
    {
      title: 'Start with a deterministic world.',
      text: 'Disturbance = None. Both policies are identical because there is nothing to react to. This is the year-0 plan with no surprises.',
    },
    {
      title: 'Add the stochastic disturbance.',
      text: 'Switch to blowdown and run. The event sequence is seeded, so the static and rolling policies will see exactly the same events.',
    },
    {
      title: 'Jump to the first response.',
      text: 'Move to the period after the first blowdown. Red blocks are disturbed; orange blocks are the rolling harvest after re-planning.',
    },
    {
      title: 'Show the fixed plan.',
      text: 'Switch to Static. This is the year-0 schedule, unchanged. Look at the map note: it was fixed at year 0 and has no recourse.',
    },
    {
      title: 'Show the difference.',
      text: 'Switch to Difference. Orange = harvested only by rolling; blue = harvested only by static; purple = both. This is what switching the map actually does.',
    },
    {
      title: 'Read the comparison.',
      text: 'Use the table and charts. Ask which metric matters: total harvest, minimum period, ending stock, salvage, or lost volume.',
    },
  ];

  function renderGuided() {
    const step = state.guidedStep;
    if (step < 0) {
      els.guidedStepLabel.textContent = 'Ready';
      els.guidedTitle.textContent = 'Run the six-minute demo without hunting for controls.';
      els.guidedText.textContent =
        'Click Start. Each step sets the scenario, runs the simulation, and moves the map and timeline to the right place.';
      els.guidedNext.textContent = 'Start';
      els.guidedPrev.disabled = true;
      els.guidedNext.disabled = state.guidedBusy;
      return;
    }
    const info = GUIDED_STEPS[step];
    els.guidedStepLabel.textContent = `Step ${step + 1} / ${GUIDED_STEPS.length}`;
    els.guidedTitle.textContent = info.title;
    els.guidedText.textContent = info.text;
    els.guidedNext.textContent = step < GUIDED_STEPS.length - 1 ? 'Next step →' : 'Restart';
    els.guidedPrev.disabled = state.guidedBusy || step === 0;
    els.guidedNext.disabled = state.guidedBusy;
  }

  function applyGuidedStep() {
    const step = state.guidedStep;
    if (step < 0 || state.guidedBusy) return;
    state.guidedBusy = true;
    els.guidedNext.disabled = true;
    els.guidedPrev.disabled = true;
    els.guidedNext.textContent = 'Applying…';

    const done = () => {
      state.guidedBusy = false;
      renderGuided();
    };

    if (step === 0) {
      setControlValues({
        disturbance: 'none',
        landbase: 'all',
        seed: 7,
        returnInterval: 30,
        target: 185,
        salvage: 65,
        spatial: true,
      });
      runSimulation(() => {
        setCurrent(0);
        setView('rolling');
        done();
      });
      return;
    }

    if (step === 1) {
      setControlValues({
        disturbance: 'blowdown',
        landbase: 'all',
        seed: 7,
        returnInterval: 30,
        target: 185,
        salvage: 65,
        spatial: true,
      });
      runSimulation(() => {
        setCurrent(0);
        setView('rolling');
        done();
      });
      return;
    }

    if (step === 2) {
      const first = state.events
        .flat()
        .sort((a, b) => a.period - b.period || a.id.localeCompare(b.id))[0];
      setCurrent(first ? Math.min(PERIODS, first.period + 2) : 0);
      setView('rolling');
      done();
      return;
    }

    if (step === 3) {
      setView('static');
      done();
      return;
    }

    if (step === 4) {
      setView('difference');
      done();
      return;
    }

    if (step === 5) {
      setView('rolling');
      const panel = document.querySelector('.results-panel');
      if (panel) panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      done();
    }
  }

  function guidedNext() {
    if (state.guidedBusy) return;
    if (state.guidedStep < 0) {
      state.guidedStep = 0;
    } else if (state.guidedStep < GUIDED_STEPS.length - 1) {
      state.guidedStep += 1;
    } else {
      state.guidedStep = -1;
      renderGuided();
      return;
    }
    renderGuided();
    applyGuidedStep();
  }

  function guidedPrev() {
    if (state.guidedBusy) return;
    if (state.guidedStep > 0) {
      state.guidedStep -= 1;
      renderGuided();
      applyGuidedStep();
    } else {
      state.guidedStep = -1;
      renderGuided();
    }
  }

  // -------------------------------------------------------------------------
  // Map rendering
  // -------------------------------------------------------------------------

  function resizeMap() {
    const rect = els.map.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = DPR();
    els.map.width = Math.round(rect.width * dpr);
    els.map.height = Math.round(rect.height * dpr);
    state.mapSize = { w: rect.width, h: rect.height, dpr };
    buildMapPaths();
  }

  function buildMapPaths() {
    const { w, h } = state.mapSize;
    if (!w || !h) return;
    const bbox = DATA.meta.bbox;
    const bw = bbox[2] - bbox[0];
    const bh = bbox[3] - bbox[1];
    const pad = 16;
    const scale = Math.min((w - pad * 2) / bw, (h - pad * 2) / bh);
    const usedW = bw * scale;
    const usedH = bh * scale;
    const offsetX = (w - usedW) / 2;
    const offsetY = (h - usedH) / 2;
    state.projection = { bbox, scale, offsetX, offsetY, w, h };
    state.paths = DATA.blocks.map((block) => {
      const path = new Path2D();
      block.p.forEach(([x, y], idx) => {
        const px = offsetX + (x - bbox[0]) * scale;
        const py = h - (offsetY + (y - bbox[1]) * scale);
        if (idx === 0) path.moveTo(px, py);
        else path.lineTo(px, py);
      });
      path.closePath();
      return path;
    });
    const meters = scale > 0.16 ? 1000 : scale > 0.08 ? 500 : 250;
    els.scaleBar.style.width = `${Math.max(40, meters * scale)}px`;
    els.scaleBar.textContent = meters >= 1000 ? `${meters / 1000} km` : `${meters} m`;
  }

  function renderMap() {
    const ctx = els.map.getContext('2d');
    if (!ctx || !state.results) return;
    const { w, h, dpr } = state.mapSize;
    if (!w || !h) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const isDifference = state.view === 'difference';
    const result = isDifference ? state.results.rolling : state.results[state.view];
    const snap = state.results.rolling.snapshots[state.current];
    const action = isDifference
      ? state.current > 0
        ? state.results.rolling.periods[state.current - 1]
        : null
      : state.current > 0
        ? result.periods[state.current - 1]
        : null;
    const staticAction =
      isDifference && state.current > 0
        ? state.results.static.periods[state.current - 1]
        : null;
    const harvested = new Set(action ? action.harvestIds : []);
    const staticHarvested = new Set(staticAction ? staticAction.harvestIds : []);
    const disturbed = new Set();
    if (action) {
      for (const event of action.eventSummaries) {
        for (const [index] of event.impacts) disturbed.add(index);
      }
    }

    for (let i = 0; i < DATA.blocks.length; i += 1) {
      const block = DATA.blocks[i];
      const isHarvested = harvested.has(i);
      const isStatic = staticHarvested.has(i);
      const isDisturbed = disturbed.has(i);
      let fill;
      if (isDifference) {
        if (isHarvested && isStatic) fill = '#6d28d9';
        else if (isHarvested) fill = '#e8590c';
        else if (isStatic) fill = '#1d4ed8';
        else if (isDisturbed) fill = '#b42318';
        else if (block.m !== 1) fill = '#e6e1d6';
        else fill = mutedAgeColor(snap.ages[i]);
      } else if (isHarvested && isDisturbed) {
        fill = '#7a271a';
      } else if (isHarvested) {
        fill = '#e8590c';
      } else if (isDisturbed) {
        fill = '#b42318';
      } else if (block.m !== 1) {
        fill = '#ded8ca';
      } else {
        fill = ageColor(snap.ages[i]);
      }

      ctx.fillStyle = fill;
      ctx.fill(state.paths[i]);
      ctx.lineWidth = 0.4;
      ctx.strokeStyle = isDifference ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.28)';
      ctx.stroke(state.paths[i]);
    }

    if (state.selected !== null) {
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#ffd166';
      ctx.stroke(state.paths[state.selected]);
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = 'rgba(0,0,0,0.6)';
      ctx.stroke(state.paths[state.selected]);
    }

    // North arrow and a quiet frame.
    ctx.fillStyle = 'rgba(0,33,69,0.72)';
    ctx.font = '700 11px Manrope, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('N ↑', w - 14, 20);
    ctx.textAlign = 'left';

    renderMapNote();
    renderMapLegend();
  }

  function renderMapNote() {
    if (!state.results) {
      els.mapBadge.className = 'map-badge';
      els.mapBadge.textContent = 'Initial landscape';
      els.mapNote.innerHTML = 'Run the simulation to compare the two policies.';
      return;
    }
    if (state.current === 0) {
      els.mapBadge.className = 'map-badge';
      els.mapBadge.textContent = 'Initial landscape';
      els.mapNote.innerHTML =
        '<b>Initial landscape.</b> No harvest or disturbance has been applied yet. Use <b>Play</b> or the timeline to move through the run.';
      return;
    }
    const start = (state.current - 1) * PERIOD_YEARS;
    const end = state.current * PERIOD_YEARS;
    if (state.view === 'static') {
      els.mapBadge.className = 'map-badge static';
      els.mapBadge.textContent = 'Static · fixed at year 0';
      els.mapNote.innerHTML =
        `<b>Static plan · fixed at year 0.</b> The ${start}–${end} harvest was scheduled before any disturbance. ` +
        'There is no recourse: the plan does not move when the landscape changes.';
      return;
    }
    if (state.view === 'difference') {
      els.mapBadge.className = 'map-badge difference';
      els.mapBadge.textContent = 'Difference · rolling vs static';
      const s = state.results.static.periods[state.current - 1];
      const r = state.results.rolling.periods[state.current - 1];
      const sSet = new Set(s.harvestIds);
      const rSet = new Set(r.harvestIds);
      const both = [...rSet].filter((id) => sSet.has(id)).length;
      const rollingOnly = r.harvestIds.length - both;
      const staticOnly = s.harvestIds.length - both;
      els.mapNote.innerHTML =
        `<b>Difference · ${start}–${end}.</b> ` +
        `<span style="color:#b93d10"><b>${rollingOnly}</b> rolling-only</span> · ` +
        `<span style="color:#1d4ed8"><b>${staticOnly}</b> static-only</span> · ` +
        `<span style="color:#6d28d9"><b>${both}</b> shared</span> harvest blocks. ` +
        'The red blocks are the disturbance.';
      return;
    }
    const observed = state.events.flat().filter((event) => event.period < state.current).length;
    els.mapBadge.className = 'map-badge rolling';
    els.mapBadge.textContent = `Rolling · re-solved at year ${start}`;
    els.mapNote.innerHTML =
      `<b>Rolling plan · re-solved at year ${start}.</b> ` +
      `${observed} disturbance${observed === 1 ? '' : 's'} observed so far. ` +
      'The remaining horizon is re-optimized and only the current period is committed.';
  }

  function renderMapLegend() {
    if (!els.mapLegend) return;
    if (state.view === 'difference') {
      els.mapLegend.innerHTML =
        '<span><i class="sw diff-rolling"></i>Rolling only</span>' +
        '<span><i class="sw diff-static"></i>Static only</span>' +
        '<span><i class="sw diff-both"></i>Both</span>' +
        '<span><i class="sw disturbed"></i>Disturbed</span>' +
        '<span><i class="sw nonmanaged"></i>Other</span>';
      return;
    }
    els.mapLegend.innerHTML =
      '<span><i class="sw age-0"></i>0–40</span>' +
      '<span><i class="sw age-1"></i>40–80</span>' +
      '<span><i class="sw age-2"></i>80–120</span>' +
      '<span><i class="sw age-3"></i>120–200</span>' +
      '<span><i class="sw age-4"></i>200+</span>' +
      '<span><i class="sw harvested"></i>Harvested</span>' +
      '<span><i class="sw disturbed"></i>Disturbed</span>' +
      '<span><i class="sw nonmanaged"></i>N-class</span>';
  }

  function pointInPolygon(poly, x, y) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
      const xi = poly[i][0];
      const yi = poly[i][1];
      const xj = poly[j][0];
      const yj = poly[j][1];
      const intersect =
        yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function handleMapMove(event) {
    if (!state.results) return;
    if (state.hoverRaf) cancelAnimationFrame(state.hoverRaf);
    const clientX = event.clientX;
    const clientY = event.clientY;
    state.hoverRaf = requestAnimationFrame(() => {
      const rect = els.map.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const { bbox, scale, offsetX, offsetY, h } = state.projection || {};
      if (!bbox) return;
      const mx = (x - offsetX) / scale + bbox[0];
      const my = (h - y - offsetY) / scale + bbox[1];
      let hit = null;
      for (let i = 0; i < DATA.blocks.length; i += 1) {
        if (pointInPolygon(DATA.blocks[i].p, mx, my)) {
          hit = i;
          break;
        }
      }
      if (hit === null) {
        els.tooltip.hidden = true;
        return;
      }
      state.selected = hit;
      const block = DATA.blocks[hit];
      const isDifference = state.view === 'difference';
      const rollingResult = state.results.rolling;
      const snap = rollingResult.snapshots[state.current];
      const rollingAction =
        state.current > 0 ? rollingResult.periods[state.current - 1] : null;
      const staticAction =
        isDifference && state.current > 0
          ? state.results.static.periods[state.current - 1]
          : null;
      const harvestedRolling = rollingAction && rollingAction.harvestIds.includes(hit);
      const harvestedStatic = staticAction && staticAction.harvestIds.includes(hit);
      const disturbed =
        rollingAction &&
        rollingAction.eventSummaries.some((e) => e.impacts.some(([index]) => index === hit));
      const status = isDifference
        ? harvestedRolling && harvestedStatic
          ? 'Harvested by both policies'
          : harvestedRolling
            ? 'Rolling-only harvest'
            : harvestedStatic
              ? 'Static-only harvest'
              : disturbed
                ? 'Disturbed this period'
                : block.m === 1
                  ? 'C-class timber'
                  : 'N-class'
        : harvestedRolling
          ? disturbed
            ? 'Harvested + disturbed'
            : 'Harvested this period'
          : disturbed
            ? 'Disturbed this period'
            : block.m === 1
              ? 'C-class timber'
              : 'N-class';

      els.tooltip.innerHTML =
        `<b>Block ${block.id}</b><br>` +
        `${block.a.toFixed(1)} ha · ${status}<br>` +
        `Age ${snap.ages[hit]} yr (${ageClass(snap.ages[hit])})<br>` +
        `Volume ${fmtM3(snap.volumes[hit])}`;
      els.tooltip.hidden = false;
      const wrapRect = els.map.parentElement.getBoundingClientRect();
      const left = clamp(clientX - wrapRect.left + 12, 8, wrapRect.width - 240);
      const top = clamp(clientY - wrapRect.top + 12, 8, wrapRect.height - 100);
      els.tooltip.style.left = `${left}px`;
      els.tooltip.style.top = `${top}px`;
      renderMap();
    });
  }

  function handleMapLeave() {
    els.tooltip.hidden = true;
    state.selected = null;
    renderMap();
  }

  // -------------------------------------------------------------------------
  // Charts
  // -------------------------------------------------------------------------

  function prepareCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const dpr = DPR();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  function chartFrame(ctx, w, h, maxY, yLabel) {
    const pad = { left: 48, right: 10, top: 10, bottom: 24 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;
    ctx.clearRect(0, 0, w, h);
    ctx.font = '10px Manrope, system-ui, sans-serif';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#e4ded2';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      const y = pad.top + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = '#7d8a83';
      ctx.textAlign = 'right';
      ctx.fillText(fmtCompact(maxY * (1 - i / 4)), pad.left - 7, y);
    }

    ctx.strokeStyle = '#cfc8ba';
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top);
    ctx.lineTo(pad.left, pad.top + plotH);
    ctx.lineTo(w - pad.right, pad.top + plotH);
    ctx.stroke();

    ctx.fillStyle = '#7d8a83';
    ctx.textAlign = 'left';
    ctx.fillText(yLabel, pad.left, 4);

    const xFor = (index) => pad.left + (index / (PERIODS - 1)) * plotW;
    const yFor = (value) => pad.top + plotH - (clamp(value, 0, maxY) / maxY) * plotH;

    ctx.fillStyle = '#7d8a83';
    [0, 5, 10, 15, 19].forEach((index) => {
      const year = index === 19 ? '190–200' : `${index * PERIOD_YEARS}`;
      ctx.textAlign = index === 0 ? 'left' : index === 19 ? 'right' : 'center';
      ctx.fillText(year, xFor(index), h - 8);
    });

    return { pad, plotW, plotH, maxY, xFor, yFor };
  }

  function drawEventBands(ctx, frame) {
    if (!state.results) return;
    for (const event of state.events.flat()) {
      const x = frame.xFor(event.period);
      ctx.fillStyle = 'rgba(159,45,32,0.075)';
      ctx.fillRect(x - 4, frame.pad.top, 8, frame.plotH);
    }
    const marker = state.current > 0 ? state.current - 1 : 0;
    const x = frame.xFor(marker);
    ctx.strokeStyle = 'rgba(0,33,69,0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(x, frame.pad.top);
    ctx.lineTo(x, frame.pad.top + frame.plotH);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawHarvestChart() {
    const prepared = prepareCanvas(els.harvestChart);
    if (!prepared) return;
    const { ctx, w, h } = prepared;
    if (!state.results) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#7d8a83';
      ctx.font = '11px Manrope, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Run the simulation to compare harvest trajectories.', w / 2, h / 2);
      return;
    }
    const target = state.params.target;
    const rolling = state.results.rolling.periods.map((p) => p.harvest);
    const fixed = state.results.static.periods.map((p) => p.harvest);
    const maxY = niceMax(Math.max(target, ...rolling, ...fixed) * 1.12);
    const frame = chartFrame(ctx, w, h, maxY, 'm³ / period');
    drawEventBands(ctx, frame);

    const barWidth = Math.max(4, (frame.plotW / PERIODS) * 0.48);
    rolling.forEach((value, index) => {
      const x = frame.xFor(index);
      const y = frame.yFor(value);
      ctx.fillStyle = 'rgba(194,65,12,0.78)';
      ctx.fillRect(x - barWidth / 2, y, barWidth, frame.pad.top + frame.plotH - y);
    });

    ctx.strokeStyle = '#002145';
    ctx.lineWidth = 2;
    ctx.beginPath();
    fixed.forEach((value, index) => {
      const x = frame.xFor(index);
      const y = frame.yFor(value);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    const targetY = frame.yFor(target);
    ctx.strokeStyle = '#7d8a83';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(frame.pad.left, targetY);
    ctx.lineTo(w - frame.pad.right, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#7d8a83';
    ctx.font = '9px Manrope, system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('target', w - frame.pad.right - 2, targetY - 5);
  }

  function drawStockChart() {
    const prepared = prepareCanvas(els.stockChart);
    if (!prepared) return;
    const { ctx, w, h } = prepared;
    if (!state.results) {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#7d8a83';
      ctx.font = '11px Manrope, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Growing stock appears after a run.', w / 2, h / 2);
      return;
    }
    const rolling = state.results.rolling.periods.map((p) => p.stockEnd);
    const fixed = state.results.static.periods.map((p) => p.stockEnd);
    const maxY = niceMax(Math.max(...rolling, ...fixed) * 1.05);
    const frame = chartFrame(ctx, w, h, maxY, 'm³');
    drawEventBands(ctx, frame);

    ctx.strokeStyle = '#002145';
    ctx.lineWidth = 2;
    ctx.beginPath();
    fixed.forEach((value, index) => {
      const x = frame.xFor(index);
      const y = frame.yFor(value);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    rolling.forEach((value, index) => {
      const x = frame.xFor(index);
      const y = frame.yFor(value);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  // -------------------------------------------------------------------------
  // Text panels
  // -------------------------------------------------------------------------

  function renderPeriodTitle() {
    if (state.current === 0) {
      els.periodTitle.textContent = 'Year 0 · initial landscape';
    } else if (state.current >= PERIODS) {
      els.periodTitle.textContent =
        state.view === 'difference' ? 'Year 200 · policy difference' : 'Year 200 · end state';
    } else if (state.view === 'difference') {
      els.periodTitle.textContent = `Year ${state.current * PERIOD_YEARS} · policy difference`;
    } else {
      els.periodTitle.textContent = `Year ${state.current * PERIOD_YEARS} · ${state.view} plan`;
    }
  }

  function renderPeriodSummary() {
    if (!state.results) {
      els.periodSummary.innerHTML =
        'Press <strong>Run simulation</strong> to generate a disturbance sequence and compare the two policies.';
      return;
    }
    if (state.current === 0) {
      const meta = DATA.meta;
      els.periodSummary.innerHTML =
        `<strong>Initial landscape.</strong> ${fmtInt(meta.blocks)} blocks, ` +
        `${fmtInt(meta.managed_area_ha)} ha C-class, ` +
        `${fmtInt(meta.total_area_ha)} ha total. ` +
        `Total initial growing stock: <strong>${fmtCompact(meta.initial_volume_m3)} m³</strong>.`;
      return;
    }
    if (state.view === 'difference') {
      const staticPeriod = state.results.static.periods[state.current - 1];
      const rollingPeriod = state.results.rolling.periods[state.current - 1];
      const staticSet = new Set(staticPeriod.harvestIds);
      const rollingSet = new Set(rollingPeriod.harvestIds);
      const both = [...rollingSet].filter((id) => staticSet.has(id)).length;
      const rollingOnly = rollingPeriod.harvestIds.length - both;
      const staticOnly = staticPeriod.harvestIds.length - both;
      const eventText = rollingPeriod.eventSummaries.length
        ? ' Disturbance: ' +
          rollingPeriod.eventSummaries
            .map(
              (event) =>
                `${event.type === 'fire' ? 'fire' : 'blowdown'} ${fmtHa(event.appliedArea)} at ${fmtPct(event.severityMean)} severity`,
            )
            .join(' · ') +
          '.'
        : ' No disturbance this period.';
      els.periodSummary.innerHTML =
        `<strong>Year ${(state.current - 1) * PERIOD_YEARS}–${state.current * PERIOD_YEARS} · static vs rolling.</strong> ` +
        `Static harvest <strong>${fmtCompact(staticPeriod.harvest)} m³</strong> (${staticPeriod.harvestIds.length} blocks) · ` +
        `rolling harvest <strong>${fmtCompact(rollingPeriod.harvest)} m³</strong> (${rollingPeriod.harvestIds.length} blocks). ` +
        `<span style="color:#b93d10"><b>${rollingOnly}</b> rolling-only</span>, ` +
        `<span style="color:#1d4ed8"><b>${staticOnly}</b> static-only</span>, ` +
        `<span style="color:#6d28d9"><b>${both}</b> shared</span>.` +
        eventText;
      return;
    }
    const result = state.results[state.view];
    const period = result.periods[state.current - 1];
    const eventText = period.eventSummaries.length
      ? period.eventSummaries
          .map(
            (event) =>
              `<strong>${event.type === 'fire' ? 'Fire' : 'Blowdown'}</strong> ` +
              `${fmtHa(event.appliedArea)} · severity ${fmtPct(event.severityMean)} · ` +
              `salvage ${fmtCompact(event.salvage)} m³ · lost ${fmtCompact(event.lost)} m³`,
          )
          .join(' · ')
      : 'No disturbance';
    els.periodSummary.innerHTML =
      `<strong>Year ${(state.current - 1) * PERIOD_YEARS}–${state.current * PERIOD_YEARS}.</strong> ` +
      `${eventText}. Harvest: <strong>${fmtCompact(period.harvest)} m³</strong> ` +
      `(${period.harvestIds.length} blocks). ` +
      `Growing stock: ${fmtCompact(period.stockEnd)} m³.`;
  }

  function renderEventLog() {
    if (!state.results) {
      els.eventLog.innerHTML = '<p class="muted">Run the simulation to generate a stochastic event sequence.</p>';
      els.eventCount.textContent = '—';
      return;
    }
    const events = state.events.flat();
    els.eventCount.textContent = `${events.length} event${events.length === 1 ? '' : 's'}`;
    if (!events.length) {
      els.eventLog.innerHTML =
        '<p class="muted">No disturbance events in this run. Change the seed or shorten the return interval.</p>';
      return;
    }
    els.eventLog.innerHTML = events
      .map((event) => {
        const result = state.results.rolling.periods[event.period];
        const applied = result.eventSummaries.find((row) => row.id === event.id);
        const salvage = applied ? applied.salvage : 0;
        const lost = applied ? applied.lost : 0;
        return `<button class="event-row" type="button" data-period="${event.period + 1}">
          <span class="event-year">${event.year}</span>
          <span class="event-main"><span class="badge ${event.type}">${event.type}</span>
          <b>${fmtHa(event.area)}</b> · severity ${fmtPct(event.severityMean)}<br>
          salvage ${fmtCompact(salvage)} m³ · lost ${fmtCompact(lost)} m³</span>
        </button>`;
      })
      .join('');
    els.eventLog.querySelectorAll('[data-period]').forEach((button) => {
      button.addEventListener('click', () => setCurrent(parseInt(button.dataset.period, 10)));
    });
  }

  function renderComparison() {
    if (!state.results) return;
    const target = state.params.target;
    const a = metrics(state.results.static, target);
    const b = metrics(state.results.rolling, target);
    const rows = [
      ['Total harvest', a.totalHarvest, b.totalHarvest, fmtM3, 'higher'],
      ['Mean harvest / period', a.meanHarvest, b.meanHarvest, fmtM3, 'higher'],
      ['Minimum period harvest', a.minHarvest, b.minHarvest, fmtM3, 'higher'],
      ['Periods below target (−2%)', a.periodsBelow, b.periodsBelow, (v) => `${v} / ${PERIODS}`, 'lower'],
      ['Target hit rate', a.hitRate, b.hitRate, fmtPct, 'higher'],
      ['Ending growing stock', a.endingStock, b.endingStock, fmtM3, 'higher'],
      ['Salvage recovered', a.salvage, b.salvage, fmtM3, 'higher'],
      ['Volume lost', a.lost, b.lost, fmtM3, 'lower'],
      ['Disturbed area', a.disturbedArea, b.disturbedArea, fmtHa, 'neutral'],
    ];
    const body = rows
      .map(([label, staticValue, rollingValue, formatter, better]) => {
        const diff = rollingValue - staticValue;
        const improved = better === 'higher' ? diff > 0 : better === 'lower' ? diff < 0 : false;
        const worsened = better === 'higher' ? diff < 0 : better === 'lower' ? diff > 0 : false;
        const diffText =
          better === 'neutral'
            ? (diff >= 0 ? '+' : '') + formatter(diff)
            : `${diff >= 0 ? '+' : ''}${formatter(diff)}`;
        const cls = improved ? 'positive' : worsened ? 'negative' : '';
        return `<tr><td>${label}</td><td>${formatter(staticValue)}</td><td>${formatter(rollingValue)}</td><td class="${cls}">${diffText}</td></tr>`;
      })
      .join('');
    els.comparisonTable.querySelector('tbody').innerHTML = body;

    const harvestGain = b.totalHarvest - a.totalHarvest;
    const stockGain = b.endingStock - a.endingStock;
    const lostGain = b.lost - a.lost;
    els.takeaway.innerHTML =
      '<div class="kicker">The teaching point</div>' +
      `<p>With this seed, rolling re-planning changes total harvest by <strong>${harvestGain >= 0 ? '+' : ''}${fmtCompact(harvestGain)} m³</strong>, ` +
      `ending growing stock by <strong>${stockGain >= 0 ? '+' : ''}${fmtCompact(stockGain)} m³</strong>, and ` +
      `volume lost to disturbance by <strong>${lostGain >= 0 ? '+' : ''}${fmtCompact(lostGain)} m³</strong>. ` +
      `The fixed plan is not “wrong” at year 0; it becomes wrong as the future diverges from the assumptions used to build it. Recourse buys back some of that error, at the cost of re-solving and accepting that the plan will move.</p>`;
  }

  function renderTimeline() {
    els.time.value = state.current;
    els.timeOut.textContent = `Year ${state.current * PERIOD_YEARS}`;
    els.prev.disabled = state.current <= 0;
    els.next.disabled = state.current >= PERIODS;
  }

  function renderAll() {
    renderTimeline();
    renderPeriodTitle();
    renderPeriodSummary();
    renderMap();
    renderMapNote();
    renderMapLegend();
    drawHarvestChart();
    drawStockChart();
    renderEventLog();
    renderComparison();
  }

  // -------------------------------------------------------------------------
  // Events and initialization
  // -------------------------------------------------------------------------

  function bind() {
    els.run.addEventListener('click', () => runSimulation());
    els.play.addEventListener('click', togglePlay);
    els.prev.addEventListener('click', () => setCurrent(state.current - 1));
    els.next.addEventListener('click', () => setCurrent(state.current + 1));
    els.time.addEventListener('input', () => setCurrent(parseInt(els.time.value, 10)));
    els.mapRolling.addEventListener('click', () => setView('rolling'));
    els.mapStatic.addEventListener('click', () => setView('static'));
    els.mapDifference.addEventListener('click', () => setView('difference'));
    els.returnInterval.addEventListener('input', updateControlLabels);
    els.target.addEventListener('input', updateControlLabels);
    els.salvage.addEventListener('input', updateControlLabels);
    els.map.addEventListener('mousemove', handleMapMove);
    els.map.addEventListener('mouseleave', handleMapLeave);
    els.guidedNext.addEventListener('click', guidedNext);
    els.guidedPrev.addEventListener('click', guidedPrev);
    els.focus.addEventListener('click', () => {
      document.body.classList.toggle('focus');
      const on = document.body.classList.contains('focus');
      els.focus.textContent = on ? 'Exit focus' : 'Focus lab';
      if (on) setTimeout(() => document.getElementById('lab').scrollIntoView({ behavior: 'smooth' }), 50);
    });

    const resize = () => {
      window.clearTimeout(resize._timer);
      resize._timer = window.setTimeout(() => {
        resizeMap();
        renderMap();
        drawHarvestChart();
        drawStockChart();
      }, 120);
    };
    window.addEventListener('resize', resize);
    if (window.ResizeObserver) {
      new ResizeObserver(resize).observe(els.map.parentElement);
    }

    document.addEventListener('keydown', (event) => {
      if (event.target instanceof HTMLElement && event.target.matches('input, select, textarea')) return;
      if (event.code === 'Space') {
        event.preventDefault();
        togglePlay();
      } else if (event.key === 'ArrowRight') {
        setCurrent(state.current + 1);
      } else if (event.key === 'ArrowLeft') {
        setCurrent(state.current - 1);
      }
    });
  }

  function init() {
    const meta = DATA.meta;
    $('statBlocks').textContent = fmtInt(meta.blocks);
    $('statArea').textContent = `${fmtInt(meta.total_area_ha)} ha`;
    $('statStock').textContent = `${(meta.initial_volume_m3 / 1e6).toFixed(2)}M m³`;
    updateControlLabels();
    bind();
    renderGuided();
    requestAnimationFrame(() => {
      resizeMap();
      // Auto-run the default scenario so the page is alive when it opens.
      runSimulation();
    });
  }

  // Exposed for classroom debugging and for the presenter console.
  window.FRST422 = { state, runSimulation, readParams, generateEvents };

  init();
})();
