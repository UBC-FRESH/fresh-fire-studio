---
title: "FRESH Fire Studio and WS4"
subtitle: "An open testbed for fire behaviour, suppression and landscape planning"
author: "UBC FRESH Lab — Faculty of Forestry & Environmental Stewardship"
date: "December 2026"
lang: en
---

**Prepared for:** SOPFEU (Société de protection des forêts contre le feu) — Scientific and Technological Innovation Service

**Subject:** Introduction and possible collaboration

**Version:** 1.0 — working document

## In brief

- **The platform.** FRESH Fire Studio is a public, deterministic 3D replay platform for Canadian benchmark fires. It is powered by WS4, the UBC FRESH Lab's spatially explicit forest landscape model, and by the FBP fire-behaviour core: Rothermel surface fire, Van Wagner crown fire, the FWI System and Huygens arrival-time growth on a grid.
- **What is demonstrated.** The kernel reproduces Rothermel/Anderson and FBP/cffdrs standard cases. Six public fires are replayed. A suppression module already explores containment lines, drops, aircraft cycles, water persistence and breaches.
- **What is not.** The suppression module is a research testbed, not an operational tool. It does not predict the outcome of a real intervention and is not calibrated for Quebec.
- **Why SOPFEU.** Quebec brings fires, fuels, weather and suppression operations that are missing from our current cases. A partnership would let us confront the model with real data and build something useful, open and auditable.
- **Next step.** A 60–90 minute technical meeting to choose one or two Quebec fires and define a first 4–6 month deliverable.

## 1. Context

Wildfire decisions are getting harder: extreme seasons, wildland-urban interfaces, limited resources and climate change. Organisations must choose where to intervene, with what, and when — often using proprietary models or tools whose assumptions cannot be inspected.

Fire modelling is already mature in many respects: FBP, FSim, Prometheus, FireSTARR and Cell2Fire, among others. The gap is not a new spread model. The gap is an open, auditable chain from public or partner data to fire behaviour, suppression effects, landscape planning and 3D communication — with reproducible results, explicit uncertainty and documented failures.

The research question is therefore: to what extent can such a testbed help an organisation like SOPFEU compare suppression and management strategies without overstating what science can predict?

## 2. The platform in five layers

| Layer | What it does | Current state |
| --- | --- | --- |
| 1. Behaviour and growth | FBP, Rothermel, Van Wagner crown, FWI, Huygens | Standard-case validated; event-scale limits |
| 2. Suppression effects | Lines, drops, water, decay, breaches | Research prototype |
| 3. Logistics and decisions | Travel, queues, cycles, resources | Prototype; optimisation next |
| 4. Landscape and planning | WS4, fire regime, risk, optimisation | Mature for forest planning; fire-aware next |
| 5. Visualisation and communication | 3D replay, observed vs modelled extent | Public; communication, not prediction |

### 2.1 Behaviour and growth

The FBP core (Canadian Forest Fire Behavior Prediction System) implements Rothermel surface fire, Van Wagner crown fire, the FWI System and Huygens growth on a grid. Each cell is evaluated from fuel, weather, slope and aspect; the front is the envelope of arrival times. The model is deterministic and reproducible.

The kernel has been validated against Rothermel/Anderson and FBP/cffdrs standard cases, then compared with observed fires including Dogrib 2001. Event-scale comparisons remain modest, with an IoU around 0.2 on Dogrib, consistent with the published state of practice. We do not present a high IoU as proof of operational skill.

### 2.2 Suppression effects

The suppression module represents time-stamped events: containment lines built, held, breached or abandoned; water or retardant drops with geometry, depth, canopy penetration and decay; aircraft cycles; queues; required depth; and local effects on rate of spread.

Effect parameters come from the literature: Wheatley (2024) for rate-of-spread reduction, intensity reduction and hold times; McFayden et al. (2023) for drop contours, stacking and breach criteria; Van Wagner and Taylor (2022) for theoretical water depths. These parameters are treated as uncertainty ranges, not constants.

### 2.3 Logistics and decisions

A deterministic dispatch and assignment prototype already exists: it computes travel, service times, availability windows, delays and resource utilisation. The next step is a discrete-event engine with bases, water sources, refilling, crew shifts, safety constraints and competing incidents. That engine will feed resource and tactic optimisation.

### 2.4 Landscape and planning

WS4 (Wood Supply Simulation System) is a spatially explicit forest landscape model: fragments are the decision units, blocks are aggregated at runtime, and adjacency, patch structure and road access are enforced inside simulation and optimisation. It has a mature optimisation engine for harvest schedules and spatial targets, with exact replay; GPU acceleration is part of the Fresh Solutions research architecture.

Fire enters as a source of events and risk. Fire-aware optimisation is not yet supported: in the current estate case the objective is harvest area, and a fire-blind repeat produces the same schedule. We document that boundary explicitly rather than claiming a capability we do not have.

### 2.5 Visualisation and communication

FRESH Fire Studio adds a 3D layer: landscape, fuel, terrain, synthetic trees, flames, smoke, tree states and observed-versus-modelled perimeters. The replay is deterministic and can be inspected, paused and compared.

![3D replay of a VRI pilot landscape in British Columbia. The tree layer is synthetic; colours distinguish tree states (live, burned, consumed).](assets/vri-pilot.jpg){width=75%}

The tree layer is synthetic and the replay is not an operational prediction. It is a communication and inspection tool, useful for explaining a scenario, a result or a limit.

## 3. What we have demonstrated

### 3.1 Kernel validation

The standard cases pass: Rothermel/Anderson, FBP/cffdrs, Van Wagner crown and the growth ellipse. The Dogrib comparison is a separate event test. These tests are necessary but not sufficient to validate a landscape. Event comparisons remain inside the published envelope, with substantial area and perimeter biases.

### 3.2 The 2003_526 case

The 2003_526 case is a 520 ha observed fire. Under free burn, the model fills the burnable basin and reaches 5,325 ha. That is an important negative result: the model does not contain the fire because suppression is not in the kernel. That is precisely the problem the suppression module is designed to represent.

A realistic mission of 21 sorties and 126,000 L does not change the final area: it remains 5,325 ha. The line is too short, too thin or poorly placed; the flanks remain open; the water evaporates. A synthetic 20-cell control barrier, held permanently, reduces the area to 3,575 ha. The message is clear: when geometry is sufficient, the effect branch responds; when geometry is not sufficient, the result is a placement failure, not a kernel failure.

A 12-aircraft, 228-sortie scenario wets the entire line before arrival, but the water is effective for only 17–18 minutes; every cell breaches after expiry. To maintain a line by re-wetting, the successful lower bounds range from 54 to 65 aircraft, with perfect continuous supply. These are diagnostic results, not operational plans, but they show the kind of question the testbed can inform.

### 3.3 Optimisation

WS4 already optimises harvest schedules at scale, with hundreds of thousands of blocks, spatial constraints, targets and exact replay. In the current estate case, fire is an event source but the objective remains harvest.

The current boundary is therefore clear: we can optimise the landscape, not yet the suppression. The next step is to put suppression decisions inside the optimisation loop, with explicit objectives and operational constraints.

## 4. Suppression simulation and optimisation

The development programme has three stages.

| Stage | Content | State |
| --- | --- | --- |
| 1. Contract and effects | Scenarios, lines, drops, water, decay, breaches | Prototype |
| 2. Logistics | Bases, water sources, cycles, queues, refilling, shifts, safety | In development |
| 3. Optimisation | Resources, timing, placement, fleet, receding horizon, 3D replay | To build |

Optimisation will target explicit, multiple objectives: area burned at a given horizon, containment time, water or retardant volume, residual risk, cost and safety constraints. Results will be scenario comparisons under uncertainty, not a single "optimum".

The optimisation architecture is the one developed in WS4 and Fresh Solutions: compiled state, exact evaluation, hybrid CPU/GPU search and exact replay of every solution. It has been demonstrated on large problems. We want to apply it to suppression logistics, where decisions are sequential, spatial and resource-constrained.

## 5. Why SOPFEU, why now

Quebec is not British Columbia. Fuels, weather, topography, suppression practices, fleet and operational constraints differ. Our current cases are Canadian, but they are not Quebec-specific.

A partnership with SOPFEU would bring:

- reference fires and operational data;
- expertise on tactics, resources and decisions;
- a testbed for calibration and validation;
- relevant research questions and grounding in practice.

In return, SOPFEU would get:

- an independent, open testbed for comparing scenarios;
- a training and after-action review tool;
- capacity to analyse logistics and resources;
- leverage for grants and collaborations;
- no dependence on a proprietary vendor.

## 6. Four collaboration tracks

| Track | Question | First deliverable | Horizon |
| --- | --- | --- | --- |
| A. Quebec benchmark | Does the model reproduce two or three Quebec fires adequately? | Benchmark report and 3D replay | 4–6 months |
| B. Suppression logistics | Which resources, delays and placements contain a fire? | Scenario simulator and optimisation prototype | 6–12 months |
| C. Training and communication | Can 3D replay support after-action reviews and briefings? | Replay module and workshop | 3–6 months |
| D. Landscape and treatments | Where should fuel be treated to reduce landscape risk? | Treatment scenario analysis | 12–18 months |

### A. Quebec benchmark

We propose to select two or three recent fires, representative of different conditions and sizes, and replay them with available data: perimeters, ignition, weather, fuel, terrain and, where possible, suppression actions. Part of the work will be to adapt the conversion rules from Quebec ecoforest inventory to FBP fuel types, and to test the sensitivity of results to those rules. The goal is not to win an IoU contest, but to understand biases, sensitivities and the conditions under which the model is useful.

### B. Suppression logistics

This is the track most directly tied to the next development step. The task is to encode SOPFEU resources, bases, water sources, cycles, safety rules and priorities in a scenario, then simulate and optimise deployment choices. Typical questions: how many aircraft, at what time, on which segment, with what relay, and with what level of confidence?

### C. Training and communication

3D replay can help explain a fire, a scenario or a decision. It can also support after-action reviews and briefings with partners or communities. The condition is to distinguish clearly between what is observed, what is simulated and what is illustrative.

### D. Landscape and treatments

Longer term, the testbed can connect suppression to landscape planning: fuel treatments, fuel breaks, access and residual risk. This track builds on WS4's existing spatial optimisation and fire-regime calibration.

## 7. Data, governance and ownership

Our default policy is simple:

- public data only in public repositories;
- partner data in a private instance, under a data-sharing agreement;
- no transfer of raw data without written agreement;
- partner review of results before any publication;
- acknowledgement and co-authorship under the lab's guidelines.

Data can remain with SOPFEU or be hosted at UBC in a segregated environment. Sensitive documents are not published. Indigenous and territorial data questions are handled under free, prior and informed consent principles, with the communities concerned.

The code is open, but that does not mean the data are. The separation between public code, partner data and published results is explicit in how we work.

For a first pilot, the most useful data would be:

- observed perimeters and their time progression;
- ignition point and time;
- hourly or daily weather;
- the ecoforest map and fuel types;
- the digital terrain model;
- the resource and action log (type, time, location, volume), plus containment times and line locations.

Missing data can be replaced by public values or scenarios, but the quality of the benchmark depends on them.

## 8. Next steps

We propose the following sequence:

1. A 60–90 minute technical meeting with the Scientific and Technological Innovation Service and, if appropriate, operations.
2. Selection of one or two Quebec fires and a quick audit of available data.
3. Definition of a 4–6 month pilot with deliverables, responsibilities and success criteria.
4. A data-sharing agreement and, if the fit is good, a joint grant application.

Questions for the first meeting:

- Which fires are most representative for SOPFEU?
- What data are available, at what resolution and under what conditions?
- Which decision problem should be prioritised: initial attack, aerial support, fleet management, training?
- What level of fidelity and what decision horizon are useful?
- Who are the operational experts who could validate the scenarios?

## Appendix A — What the system does not do

- It is not a real-time operational prediction system.
- It is not a validated model of suppression effectiveness in Quebec.
- It is not a replacement for SOPFEU professional judgement.
- It is not a coupled fire-atmosphere model.
- Spotting and ember transport are screening approximations, off by default.
- The tree layer is synthetic; it is not a measured inventory.
- Structure loss, evacuation and health impacts are adjacent layers, not outputs of the suppression model.
- Fire-aware landscape optimisation and suppression logistics optimisation are research directions, not delivered products.

## Appendix B — Links and references

**Links**

- FRESH Fire Studio: <https://ubc-fresh.github.io/fresh-fire-studio/>
- VRI pilot (real landscape, synthetic trees): <https://ubc-fresh.github.io/fresh-fire-studio/pilot-vri.html>
- Suppression case study: <https://ubc-fresh.github.io/fresh-fire-studio/static/p179-case-study.pdf>
- Diagnostic suppression replay: <https://ubc-fresh.github.io/fresh-fire-studio/suppression/>
- Studio code: <https://github.com/UBC-FRESH/fresh-fire-studio>
- WS4 code: <https://github.com/UBC-FRESH/ws4>

**Key references**

- Forestry Canada Fire Danger Group. 1992. *Development and structure of the Canadian Forest Fire Behavior Prediction System*. Information Report ST-X-3.
- Rothermel, R.C. 1972. *A mathematical model for predicting fire spread in wildland fuels*. USDA Forest Service Research Paper INT-115.
- Van Wagner, C.E. 1977. Conditions for the start and spread of crown fire. *Canadian Journal of Forest Research* 7: 23–34.
- Van Wagner, C.E., and Taylor, S.W. 2022. *Theoretical Amounts of Water to Put Out Forest Fires*. Canadian Forest Service Information Report BC-X-458.
- Wheatley, M.J. 2024. *Forest Fire Suppression Effectiveness in the Canadian Boreal Forest*. PhD thesis, University of Toronto.
- McFayden, C.B., Wotton, B.M., Robinson, J.W., et al. 2023. *Reference Guide to the Drop Effectiveness of Skimmer and Rotary Wing Airtankers*. Canadian Forest Service Information Report GLC-X-35.
- Martell, D.L. 1982. A review of operational research studies in forest fire management. *Canadian Journal of Forest Research* 12: 119–140.
- Podur, J.J., and Martell, D.L. 2007. A simulation model of the growth and suppression of large forest fires in Ontario. *International Journal of Wildland Fire* 16: 285–294.

**Contact**

Gregory Paradis, P.Eng., PhD — UBC FRESH Lab  
<gregory.paradis@ubc.ca>
