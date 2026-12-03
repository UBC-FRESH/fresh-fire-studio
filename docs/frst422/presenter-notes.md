---
title: "FRST 422 — Presenter notes"
subtitle: "Rolling-horizon planning under natural disturbance"
author: "UBC FRESH Lab · Faculty of Forestry & Environmental Stewardship"
date: "December 2026"
lang: en
---

**Lab:** <https://ubc-fresh.github.io/fresh-fire-studio/frst422/>  
**Lecture page:** <https://ubc-fresh.github.io/fresh-fire-studio/frst422/lecture.html>  
**Offline backup:** open `portal/frst422/index.html` directly in a browser.

## The one-sentence framing

A deterministic plan is optimal for the future it assumes; rolling-horizon planning with recourse lets later decisions respond to the disturbance that actually occurred.

## Before class

- Open the lab URL and hard-refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`) so you are not looking at a cached version.
- Click **Focus lab** in the top bar to hide the hero and lecture notes.
- Confirm the controls:
  - **Seed:** 7
  - **Disturbance:** Blowdown
  - **Land base:** All blocks
  - **Return interval:** 30 yr
  - **Harvest target:** 185k m³ / period
  - **Salvage rate:** 65%
  - **Spatial dispersion:** on
- Click **Run simulation** once. The status should read **Run complete · 11 disturbances · seed 7**.
- Keep this page beside the laptop. The first six steps of the presenter strip are the six-minute version.

## The six-minute walkthrough

The **Presenter walkthrough** strip above the controls executes these steps automatically. Click **Start**, then **Next step ->**. These steps are the talk track.

### Step 1 — Start

**Click:** Start.  
**Say:** “First, no disturbance. The static and rolling policies are identical because there is nothing to react to. The planner hits the target in every period — for the world it assumes.”

### Step 2 — Add the disturbance

**Click:** Next step.  
**Say:** “Now add stochastic blowdown. Eleven events hit the same landscape for both policies. The only difference is whether the policy can respond.”

### Step 3 — Jump to the first response

**Click:** Next step.  
**Say:** “This is year 50, after the first blowdown. Red blocks are disturbed; orange blocks are the rolling harvest after re-planning.”

### Step 4 — Show the fixed plan

**Click:** Next step.  
**Say:** “Switch to Static. This is the year-0 schedule, unchanged. The badge says fixed at year 0; there is no recourse.”

### Step 5 — Show the difference

**Click:** Next step.  
**Say:** “Switch to Difference. Orange is rolling-only harvest, blue is static-only, purple is shared. This is exactly where the two policies diverge.”

### Step 6 — Read the comparison

**Click:** Next step.  
**Say:** “Now read the table. Rolling keeps the harvest commitment, but it ends with less growing stock. That is the trade-off, not a free lunch.”

If you prefer to drive manually, use the text script in the collapsible **Full presenter script** section below the lab.

## Default run: the numbers to expect

Seed 7 · blowdown · 30-year return interval · 185,000 m³ target · 65% salvage · all blocks.

| Metric | Static plan | Rolling horizon | Difference |
| --- | ---: | ---: | ---: |
| Total harvest | 3,608,595 m³ | 3,718,034 m³ | **+109,439 m³** |
| Mean harvest / period | 180,430 m³ | 185,902 m³ | +5,472 m³ |
| Minimum period harvest | 169,289 m³ | 185,047 m³ | +15,758 m³ |
| Periods below target (-2%) | 10 / 20 | 0 / 20 | -10 |
| Target hit rate | 50% | 100% | +50% |
| Ending growing stock | 771,093 m³ | 689,671 m³ | **-81,422 m³** |
| Salvage recovered | 102,428 m³ | 99,546 m³ | -2,882 m³ |
| Volume lost | 55,153 m³ | 53,602 m³ | -1,552 m³ |
| Disturbed area | 1,880 ha | 1,880 ha | 0 ha |

At year 50, the **Difference** map reports **10 rolling-only**, **8 static-only** and **48 shared** harvest blocks. That is the visual evidence of recourse.

## Suggested 50-minute class flow

1. **0–10 min — the deterministic plan.** Start with `Disturbance = None`. Both policies are identical and hit the target. Ask what the plan assumes about the future.
2. **10–20 min — introduce the disturbance.** Switch to blowdown. Run. Show the event log and the map at the first disturbance. The fixed plan cannot move.
3. **20–30 min — rolling re-planning.** Switch to the rolling map at the next period. Show the changed harvest blocks and the re-solved trajectory.
4. **30–40 min — compare.** Use the table and charts. Ask which metric matters: total harvest, minimum period, ending stock, salvage or lost volume.
5. **40–50 min — change the world.** Change seed, return interval, disturbance type, salvage rate or land base. Re-run. The lesson is the comparison, not a single “right” answer.

## What to emphasise

- **The plan is not wrong at year 0.** It is optimal for the state and assumptions used to build it.
- **Disturbance changes the state equation.** The fixed plan keeps executing on a landscape it did not anticipate.
- **Recourse is the ability to respond after uncertainty is revealed.** Rolling re-planning commits only the next period and re-solves the rest.
- **Rolling is not free.** It can raise total harvest and target reliability, but it also draws down ending stock and requires repeated re-solving.
- **The map difference is the argument.** Static-only, rolling-only and shared blocks make the policy contrast visible.

## Troubleshooting

**The Static map looks almost the same as Rolling.**  
That can happen in periods where the disturbance did not change the selected blocks. Use **Difference** and move to a post-event period (the guided walkthrough goes to year 50). The badge and map note now state whether the map is the fixed year-0 plan or a re-solved plan.

**The table shows no disturbances.**  
Check that **Disturbance** is not set to **None**. Change the seed or shorten the return interval, then click **Run simulation**.

**I changed a control and nothing happened.**  
Changing a slider or selector does not re-run automatically. Click **Run simulation**.

**The page looks stale.**  
Hard-refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`). GitHub Pages may cache the old script briefly.

**I need to run without internet.**  
Open the local `portal/frst422/index.html` file directly. The landscape data loads from `data/gavin.js`, so no server is required.

## Model boundary — say this out loud

This is a teaching model, not an operational forecast. The harvest scheduler is a compact deterministic heuristic, not the full WS4 optimizer. The disturbance generator is a scenario device, not a calibrated Gavin Lake blowdown or fire model. Roads, milling, silviculture, habitat and carbon are outside the demo. The data come from the public AFRF Gavin Lake WS4 instance; derived artifacts are CC BY 4.0, source layers OGL-BC.


## If you only have one minute

1. Open the lab with the default seed and click **Run simulation**.
2. Move the timeline to **year 50**.
3. Switch the map to **Difference**.
4. Point at the orange, blue and purple blocks.
5. Read the last two rows of the comparison: rolling keeps the target, but ends with less growing stock.

Keyboard: `Space` = play/pause; `←` / `→` = step one period. Map modes: Rolling, Static, Difference.
