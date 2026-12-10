# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- Real app: Static PWA (Next.js export) installed on the iPhone home screen, hosted free on GitHub Pages. No server, no database, no account: data and API keys stay on the phone (localStorage). Changed on 10 Dec 2026: the user found Vercel + Supabase + Google login too heavy for a personal project.
- Prototype (current phase): one static HTML/CSS/JS page published as a claude.ai artifact, opened on iPhone, with simulated data and the real rules engine in JS.

## Users

One person: the owner, a student runner, using it alone. Running only for now. iPhone user, Garmin watch synced to Garmin Connect.
Opens the app mostly:
- in the morning, to see today's session and readiness (sleep, HRV, fatigue);
- just before running, often outdoors, to check the session structure and target paces.
Both moments are glance moments: today's session and its paces must read in one look.

## Product Purpose

A personal running coach. It asks onboarding questions, analyses current level from watch data, proposes a quantified goal with a date (e.g. 10 km in 47:00 within 14 weeks), builds the plan, adapts it daily and weekly, sends sessions to the watch, and writes a review after each run. Success: the owner follows the plan without thinking about it, stays uninjured, and reaches the goal.

## Positioning

A coach built for one runner's own data and constraints, at zero cost: a rules engine (Daniels VDOT paces, 80/20 intensity split, hard safety guardrails) is the core and works alone; a free AI layer (Gemini) adds written reviews and conversation, and every AI suggestion passes the guardrails first.

## Operating Context

- Data chain: Garmin watch → Garmin Connect → intervals.icu → app. Planned sessions go back to the watch through intervals.icu.
- Sync: manual "Synchroniser" button, sync on open, one automatic morning job.
- After a run: review (planned vs done, paces, HR zones, advice) plus a felt-effort rating 1–10 and a free comment.
- Morning: readiness check may change today's session; notification if it does.
- Chat with shortcuts: pain, absence, move a session.

## Capabilities and Constraints

- Screens: Questionnaire, Objectif, Aujourd'hui, Plan, Bilan, Coach, Progression (+ Réglages in the real app).
- Plan shows phases to the goal (base, development, taper) with only the next 2 weeks detailed; level re-estimated about every 4 weeks.
- Guardrails: weekly volume +10% max; lighter week every 3–4 weeks; never two hard sessions in a row; reported pain → rest or easy; very poor HRV/sleep → no intensity that day.
- Budget is 0 €. Single user, single password.
- Language French; units km and min/km.
- Prototype cannot call intervals.icu or Gemini: data and AI texts are simulated there, and that must be stated in the prototype.
- Product name: **Allure**.

## Brand Commitments

- Coach voice: technical and neutral. Facts and numbers first, little emotion, no flattery, no hype. Informal "tu" in French.
- Visual constraint stated by the user: dark and sporty, watch-face feel, high contrast, one vivid colour for effort.
- Standing preference (December 2026): the user rejected the bespoke "piste de nuit" world as generic-looking and, from a full direction round, chose the category standard. Allure follows the familiar sport-app grammar and is held to the craft level of Strava and Garmin Connect (without copying their branding).

## Evidence on Hand

No real data in the prototype phase. All runs, sleep, HRV and AI texts in the prototype are simulated for a fictional runner and must be labelled as such. No testimonials, users or results exist; none may be invented.

## Product Principles

1. Today first: the session of the day and its paces are always one look away.
2. Rules before AI: the guardrails always win; the AI only phrases and nuances.
3. Numbers over adjectives: every advice cites the measure behind it.
4. The plan bends, the goal stays honest: adapt sessions freely, revise the goal only on evidence.
5. Free and private by default.

## Accessibility & Inclusion

Must stay readable outdoors in daylight on an iPhone, at arm's length, possibly while out of breath: large pace figures, high contrast, big tap targets.
