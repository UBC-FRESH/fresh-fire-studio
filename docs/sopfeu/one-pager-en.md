---
title: "FRESH Fire Studio × SOPFEU"
subtitle: "An open testbed for fire behaviour, suppression and landscape planning"
author: "UBC FRESH Lab — Faculty of Forestry & Environmental Stewardship"
date: "December 2026"
lang: en
fontsize: 10pt
---

**One-page introduction — SOPFEU Scientific and Technological Innovation Service**

## What it is

FRESH Fire Studio is a public, deterministic 3D replay platform for Canadian benchmark fires. It is powered by WS4, the UBC FRESH Lab's spatially explicit forest landscape model. The fire-behaviour core is the Canadian Forest Fire Behavior Prediction System (FBP): Rothermel surface fire, Van Wagner crown fire, the FWI System, and Huygens arrival-time growth on a grid with real fuel, terrain and weather.

## What is already in place

- Six public benchmark fires, including Dogrib 2001, Hay River 2023 and several CFSDS cases.
- A kernel validated against Rothermel/Anderson and FBP/cffdrs standard cases, then compared with observed fires.
- A suppression module with containment lines, drops, aircraft cycles, delays, water depth, breaches and uncertainty.
- An optimisation engine for spatial forest planning, with exact replay; a GPU-accelerated architecture is developed in Fresh Solutions.
- Deterministic 3D replay: every scenario can be replayed, inspected and compared.

## What is in development

- Suppression logistics simulation: dispatch and resource assignment, queues, bases, refilling, crew shifts and safety constraints.
- Optimisation of resources and tactics: where, when and with what to intervene, and at what scale.
- Integration of suppression animations (aircraft, crews, lines, pumping) into the same 3D landscape.

## What we do not claim

- This is not an operational prediction system.
- This is not a validated model of suppression effectiveness in Quebec.
- The tree layer is synthetic; the 3D replay is a visualisation, not an inventory.
- Fire-aware landscape optimisation is a research direction, not a delivered product.

## Why SOPFEU

Quebec offers fires, fuels, weather and suppression operations that are not represented in our current cases. A partnership would let us confront the model with operational data, calibrate Quebec scenarios, and build a tool that is genuinely useful to SOPFEU — without a proprietary black box.

## Three concrete tracks

1. **Quebec benchmark** — replay two or three recent fires with SOPFEU data and compare perimeters, delays and decisions.
2. **Suppression logistics** — encode SOPFEU resources, bases, cycles and rules in a scenario, then test deployment hypotheses.
3. **Training and communication** — use 3D replay for after-action reviews, briefings and community engagement.

## Next step

A 60–90 minute technical meeting with the Scientific and Technological Innovation Service to choose a Quebec case and define a first 4–6 month deliverable.

---

**Studio:** <https://ubc-fresh.github.io/fresh-fire-studio/> · **Code:** <https://github.com/UBC-FRESH/fresh-fire-studio> · <https://github.com/UBC-FRESH/ws4> · **Contact:** Gregory Paradis, UBC FRESH Lab — <gregory.paradis@ubc.ca>

*This one-pager is self-contained. The full introduction note provides the scientific detail, limits and collaboration arrangements.*
