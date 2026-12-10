---
version: 1
slug: "prototype-index-html"
primary_target: "prototype/index.html"
related_targets: []
---

# Surface brief: Allure prototype (prototype/index.html)

Scope: mobile-first app prototype, 7 screens + session mode + demo panel. Mode: operate.
Full UX brief: docs/brief-prototype.md (job, states, ranges, interactions).
History: the first world ("piste de nuit", reduced-mode roll) was rejected by the user as generic. Second roll (full catalog) presented Dossard, Feuille de résultats, Billet + tableau des départs and the category standard; the user took the standard.

## Direction contract

THESIS: Allure sits next to Strava and Garmin Connect and is judged at their craft level: the category standard played straight, without irony or smuggled quirks. Today's session is one card you read at arm's length; readiness is a status card; the plan is a familiar week calendar.

OWN-WORLD: True black ground (#000), grouped cards in #1c1c1e (radius 14), inset tiles #2c2c2e (radius 10), iOS system type (SF Pro via -apple-system) with tabular figures, one vivid orange for effort, primary actions and the active tab; green / amber / grey for readiness; flat, no glow, no glass.

STORY: In one look the runner knows today's session, its pace and whether the plan moved; one tap opens the full-screen session; after the run the review card lands and the feel is rated in two taps.

FIRST VIEWPORT: Small top row (Allure, "données simulées", sync pill, demo flask); iOS large title "Aujourd'hui"; session card first (date line, session title, pace in large figures, orange when the key pace is an effort pace, rounded segmented session bar with hard blocks in orange, distance and duration tiles, full-width orange "Démarrer la séance"); readiness card below it (verdict dot + word, reason, sleep / HRV / load tiles); week calendar card; standard 4-tab bar with orange active tab.

FORM: Standing exit (canon), taken by the user. seed:442b77ff6fd9c532. Craft references chosen by the user: Strava, Garmin Connect. No readiness score ring: the engine computes no score and the prototype invents no metric.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
