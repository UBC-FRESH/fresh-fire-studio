# FRST 422 rolling-horizon lecture portal

Browser lab for the final FRST 422 lecture on stochastic natural disturbance,
harvest planning and rolling-horizon re-planning with recourse.

## Live page

<https://ubc-fresh.github.io/fresh-fire-studio/frst422/>

Printable presenter notes: <https://ubc-fresh.github.io/fresh-fire-studio/frst422/files/frst422-presenter-notes.pdf>

## What it does

- Loads the AFRF Gavin Lake block from the public WS4 instance:
  2,907 blocks, 6,315 ha, 1.42 million m³ initial growing stock.
- Builds a deterministic 200-year harvest plan with a volume-ranked scheduler,
  a minimum harvest age of 80 years and optional spatial dispersion.
- Generates a seeded stochastic disturbance sequence: blowdown, fire, both, or
  none. Events are spatial clusters with a size, severity and salvage rate.
- Runs two policies on the same event sequence:
  - **static:** solve once at year 0 and execute the fixed schedule;
  - **rolling:** observe the event, re-solve the remaining horizon, commit only
    the next period.
- Compares harvest, target shortfall, growing stock, salvage, lost volume and
  disturbed area.
- Plays the result period by period on the block map and charts.

## Source data and rebuild

Data source:
<https://github.com/UBC-FRESH/femic-afrf-gavinlake-instance> (public; derived
artifacts CC BY 4.0, source layers OGL-BC).

Regenerate the compact browser dataset:

```bash
cd /srv/shared-data/gep/ws4/fresh-fire
python scripts/build_frst422_dataset.py \
  --instance /srv/shared-data/gep/ws4/femic/external/femic-afrf-gavinlake-instance \
  --out portal/frst422/data/gavin.json
```

The script writes both `gavin.json` and `gavin.js` (the script-tag version used
by the page so it can also run from a local file).

## Model boundary

This is a teaching model, not an operational forecast and not a full WS4
optimization run. The harvest scheduler is a deterministic greedy/local
heuristic, not a formal MIP. The disturbance generator is a scenario device, not
a calibrated Gavin Lake blowdown or fire model. The block geometry is simplified
for canvas rendering. The soil, roads, silviculture, habitat and carbon layers
are not in this demo.

## Files

- `portal/frst422/index.html` — lab page.
- `portal/frst422/lecture.html` — lecture narrative.
- `portal/frst422/style.css` — visual design.
- `portal/frst422/app.js` — landscape, disturbance, planner, charts and map.
- `portal/frst422/data/gavin.js` — generated browser dataset.
- `scripts/build_frst422_dataset.py` — dataset builder.

## Suggested 50-minute class flow

1. **0–10 min — the deterministic plan.** Open with `Disturbance = none`.
   Both policies are identical. The planner hits the target; the future is
   assumed away.
2. **10–20 min — introduce the disturbance.** Switch to blowdown. Run. Show the
   event log and the map at the first disturbance. The fixed plan cannot move.
3. **20–30 min — rolling re-planning.** Switch to the rolling map at the next
   period. Show the changed harvest blocks and the re-solved trajectory.
4. **30–40 min — compare.** Use the comparison table and charts. Ask which
   metric matters: total harvest, minimum period, ending stock, salvage, or
   lost volume.
5. **40–50 min — change the world.** Change seed, return interval, disturbance
   type, salvage rate or land base. Re-run. The lesson is the comparison, not a
   single “right” answer.

## Archive note

The local `frst422/chablis.zip` contains only directory entries and macOS
`__MACOSX` metadata; no BeanShell scripts were present in the archive when it
was inspected. The rebuild does not depend on that archive.

## Teaching UI

- **Guided strip:** a six-step presenter walkthrough that sets the scenario,
  runs the simulation, and moves the map and timeline to the right period.
- **Map modes:** Rolling, Static and Difference. The Difference mode colours
  rolling-only harvest blocks orange, static-only blocks blue, shared blocks
  purple, and disturbed blocks red.
- **Map note:** explains whether the current map is a fixed year-0 plan or a
  plan re-solved after the observed disturbance, and reports how many harvest
  blocks differ.
- **Keyboard:** `Space` play/pause; `←`/`→` step.
- **Focus lab:** hides the hero and notes for projection.

## Rebuild the presenter PDF

```bash
cd /srv/shared-data/gep/ws4/fresh-fire
pandoc docs/frst422/presenter-notes.md \
  -o portal/frst422/files/frst422-presenter-notes.pdf \
  --pdf-engine=pdflatex \
  --include-in-header=docs/frst422/presenter-header.tex \
  --columns=100
```

The PDF is three letter-size pages: setup, walkthrough and numbers, then
troubleshooting and the one-minute version.
