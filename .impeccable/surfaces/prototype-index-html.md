---
version: 1
slug: "prototype-index-html"
primary_target: "prototype/index.html"
related_targets: []
---

# Surface brief: Allure prototype (prototype/index.html)

Scope: mobile-first app prototype, 7 screens + session mode + demo panel. Mode: operate.
Full UX brief: docs/brief-prototype.md (job, states, ranges, interactions).

## Direction contract

THESIS: The training plan is a running track at night: each week is a lane, today runs in lane 1, effort is the brick of the tartan. It refuses the category default of dark tiles, progress rings and a neon accent.

OWN-WORLD: Night ground (deep blue-black), raised asphalt surfaces, floodlight-white text, white lane-line hairlines as the structural rule, tartan brick used only for intensity, infield green / amber / dim grey for readiness states. Barlow for UI, Barlow Condensed with tabular figures as the lane-number voice for paces and times. Small radii, no glow, no glass.

STORY: In one look the runner knows what to run today, at what pace, and why the plan moved; before the run the session opens full screen; after it, the review lands and the feel is reported in two taps.

FIRST VIEWPORT: Today screen on a 390px phone: top bar (Allure, sync button with last-sync time), readiness verdict word + one-line reason, session title, target pace in very large condensed figures, the full-width track strip (blocks sized by duration, brick for intensity), primary "Mode séance" button; readiness trio starts at the fold; standard bottom tab bar (Aujourd'hui, Plan, Coach, Progression).

FORM: Grounded candidate 1 of 7 (user chose impeccable's pick over assigned candidate 6, race bib), seed:cdc5cfc97fbe2846. Signature move: the plan drawn as lanes, segments along each week's lane; signature interaction: tapping a segment opens that session or its review; motion grammar: track segments draw left to right on state change, 200ms ease-out, off under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
