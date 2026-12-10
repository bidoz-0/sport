---
name: Allure
description: A personal running coach drawn as an athletics track at night.
colors:
  night: "#0a0f1c"
  asphalt: "#131a29"
  asphalt-2: "#1b2437"
  asphalt-3: "#253049"
  line: "#eef1f5"
  line-mid: "rgba(238, 241, 245, .38)"
  line-soft: "rgba(238, 241, 245, .16)"
  ink-2: "#aab4c5"
  ink-3: "#8691a6"
  brick: "#d9512f"
  brick-ink: "#f27a58"
  brick-deep: "#7a2c1c"
  grass: "#52b97a"
  amber: "#e9a53c"
  rest: "#8f9ab0"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "clamp(64px, 21vw, 92px)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  figure:
    fontFamily: "Barlow Condensed, Barlow, system-ui, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.05
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow, system-ui, -apple-system, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.1
  title:
    fontFamily: "Barlow, system-ui, -apple-system, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: "Barlow, system-ui, -apple-system, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  body-small:
    fontFamily: "Barlow, system-ui, -apple-system, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Barlow, system-ui, -apple-system, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  md: "8px"
  tail: "2px"
  switch: "16px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  gutter: "16px"
  block: "18px"
  section: "28px"
components:
  button-primary:
    backgroundColor: "{colors.line}"
    textColor: "{colors.night}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "52px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.line}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "52px"
  button-quiet:
    backgroundColor: "{colors.asphalt-2}"
    textColor: "{colors.line}"
    rounded: "{rounded.md}"
    padding: "0 20px"
    height: "44px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.line}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "44px"
  chip-selected:
    backgroundColor: "{colors.line}"
    textColor: "{colors.night}"
    rounded: "{rounded.md}"
  input:
    backgroundColor: "{colors.asphalt}"
    textColor: "{colors.line}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
    height: "48px"
  card-detail:
    backgroundColor: "{colors.asphalt}"
    rounded: "{rounded.md}"
    padding: "16px"
  tab-bar:
    backgroundColor: "{colors.night}"
    textColor: "{colors.ink-3}"
    height: "50px"
  tab-bar-active:
    textColor: "{colors.line}"
  message-coach:
    backgroundColor: "{colors.asphalt-2}"
    textColor: "{colors.line}"
    rounded: "{rounded.md}"
    padding: "11px 14px"
  message-me:
    backgroundColor: "{colors.line}"
    textColor: "{colors.night}"
    rounded: "{rounded.md}"
    padding: "11px 14px"
  track-strip:
    backgroundColor: "{colors.asphalt}"
    height: "46px"
---

# Design System: Allure

## Overview

**Creative North Star: "The Floodlit Track"**

Allure is a running track at night. The ground is a deep blue-black, surfaces are raised asphalt one tonal step above it, and every piece of structure is a floodlight-white lane line. The training plan is drawn as lanes: each week is a lane, today runs in lane 1, and effort is shown as the brick red of the tartan. The interface reads like a watch face held at arm's length: one very large condensed pace figure, a strip that shows the shape of the session, and a single verdict word for readiness.

It is dense but quiet. Hierarchy comes from figure size and line weight, not from tiles, rings or glow. Text is floodlight white or two steps of cool grey. Colour is spent sparingly and always means something: brick means intensity, and green, amber and dim grey describe readiness. Nothing glows, nothing is glass, and nothing is a neon accent on a dark tile. That is the category default this world rejects.

Motion is one gesture: track segments draw left to right when state changes (200ms, ease-out) and buttons press in slightly. All motion turns off under reduced-motion.

**Key Characteristics:**
- Night ground with tonal asphalt steps; flat, no glow.
- Structure drawn with 2px floodlight-white lane lines and 1px soft hairlines.
- Barlow for words, Barlow Condensed with tabular figures for every number.
- Brick red marks intensity only; readiness has its own three-colour set.
- One 8px radius for containers and controls; lane structures are square.
- White-filled primary action, sentence case throughout, big tap targets (44px minimum, 52px for primary actions).

## Colors

A cold night palette of blue-blacks and floodlight whites, with one warm brick for effort and three muted signal colours for readiness.

### Primary
- **Tartan Brick** (brick): the colour of effort. It fills the hard blocks of the session strip, quality and race slots in the lane grid, high heart-rate zones (Z4 and Z5), the race week in the volume list, and the "hard" legend swatch.
- **Lit Brick** (brick-ink): a lighter brick for brick text on night, where the base brick is too dark to read: the target pace of a hard row in session mode and the intensity callout under the pace.
- **Banked Brick** (brick-deep): only the dividing stripes in race blocks on the track strip.

### Secondary
- **Infield Green** (grass): ready verdict, completed-session dot, "saved" confirmation, on state of switches, on-target pace in the review table.
- **Floodlight Amber** (amber): attention and adaptation. Used for the prudence verdict, the "session changed" banner border and heading, adapted slots, worse-than-normal deltas, off-target paces, sync errors and the destructive demo action.
- **Rest Grey** (rest): the rest verdict.

### Neutral
- **Night** (night): page ground, tab bar, composer bar, session-mode overlay; also the text colour on white fills.
- **Asphalt** (asphalt): first raised surface: detail cards, inputs, track strip ground, bottom sheets, sync button.
- **Asphalt 2** (asphalt-2): second step: coach messages, quiet buttons, today's slot, demo list rows, zone-bar track.
- **Asphalt 3** (asphalt-3): third step: selected slot, empty progress bars, switch off state, toast.
- **Floodlight** (line): primary text, lane lines, primary button fill, selected states, the runner's own message bubble.
- **Lane Mid** (line-mid): ghost-button and chip borders, easy-run bars, past volume bars, legend outlines.
- **Lane Soft** (line-soft): hairline dividers, table rules, the borders between lane cells, quiet input borders.
- **Ink 2** (ink-2): secondary text, units, captions, labels.
- **Ink 3** (ink-3): tertiary text: inactive tabs, placeholders, struck-through old values, weekday initials.

### Named Rules
**The Tartan Rule.** Brick marks effort and nothing else: hard blocks, quality and race sessions, high zones, the race week. The one exception is the brand mark, a single brick lane tile. Never use brick for buttons, links, selection, alerts or decoration.

**The Readiness Triad Rule.** Green, amber and rest grey report readiness and status. Amber is the only warning colour; there is no separate error red, because red already belongs to effort.

## Typography

**Display Font:** Barlow Condensed (with Barlow, system-ui)
**Body Font:** Barlow (with system-ui, -apple-system)

**Character:** Barlow is a grotesque with the plain, functional feel of stadium signage; its condensed cut works as the lane-number voice, tall and narrow so a pace like 5:45–6:27 fills the screen width. Only weights 400 and 700 ship, self-hosted.

### Hierarchy
- **Display** (Condensed 700, clamp(64px, 21vw, 92px), 0.9): the target pace on the Today screen. The goal time uses the same voice larger (clamp(88px, 30vw, 128px), 0.85); session-mode paces use 64px.
- **Figure** (Condensed 700, 22–44px, about 1): readiness values (26px), stats (24px), level (32px), plan goal and session-mode durations (44px), lane numbers and verdict word (22px). Units follow in Condensed 400 at roughly half size in ink-2.
- **Headline** (Barlow 700, 28px, 1.1): screen titles; session title at 26px.
- **Title** (Barlow 700, 20px, 1.1): section headings; 16px for sub-headings.
- **Body** (Barlow 400, 16px, 1.5): messages and inputs. Most supporting copy runs at 15px in ink-2.
- **Label** (Barlow 400, 13px): data labels, legends, weekday initials, notes. Tab labels are 12px bold.

### Named Rules
**The Lane Number Rule.** Every figure (pace, time, distance, count, lane number) is set in Barlow Condensed with tabular numerals; words stay in Barlow. On any screen showing a session, the pace is the largest thing.

**The Sentence Case Rule.** Headings, buttons, tabs and labels are in sentence case. There is no uppercase tracking and no small label above a heading.

## Layout

A single phone column, max 520px, centred, with 16px side gutters and safe-area padding top and bottom. Content scrolls above a fixed bottom tab bar (four equal columns on phones; four 120px columns centred from 700px). Sections are separated by 28px with a 12px gap under the heading. Components within a section stack at 14–18px. Inside components the rhythm is 4/6/8/10/12px.

Data is laid out on lines, not in tiles. The readiness trio, level pair and stats row are grids divided by hairlines; the plan is a 30px lane-number column plus seven day columns; tables use full-width hairline rows. Full-screen flows (questionnaire, session mode) drop the tab bar and end with a 32px gap above paired footer buttons.

## Elevation & Depth

The world is flat. Depth is shown only by tonal steps from night to asphalt to asphalt-2 to asphalt-3, and structure is shown with lines. The toast is the only element with a cast shadow, because it floats over content. The bottom sheet sits on a 60% black backdrop. The tab bar and composer are opaque night with a soft hairline above them, never translucent.

### Shadow Vocabulary
- **Toast drop** (`box-shadow: 0 10px 30px rgba(0, 0, 0, .45)`): the transient toast only.
- **Interval kerb** (`box-shadow: inset 0 -6px 0 rgba(255, 255, 255, .22)`): a light band at the base of interval and repetition blocks on the track strip, which separates them from tempo blocks. It is a mark, not elevation.
- **Today outline** (`box-shadow: inset 0 0 0 1px` lane-mid): outlines today's slot in the lane grid.

### Named Rules
**The No-Glow Rule.** Nothing glows, blurs or shows through. A surface is raised by one tonal step, not by a shadow.

## Shapes

There is one radius, 8px, for every container and control: buttons, chips, inputs, cards, banners, message bubbles, segmented options, the sync button, the toast and the top of the sheet. Lane structures are square: the track strip, the lane grid, phase bars, volume bars, zone bars and step indicators have hard corners and end on 2px white lines. Lane-line borders are 2px floodlight white; dividers are 1px soft hairlines. Three shapes depart from this by function: message bubbles pinch one corner to 2px on the speaker's side, the settings switch is a 16px pill, and status dots are circles.

### Named Rules
**The Lane Line Rule.** Structure is drawn with 2px floodlight-white lines: above and below the track strip, between lanes, between session-mode rows, beside the lane number, and around the brand tile and goal time. Anything that is part of the track has square corners.

## Components

### Buttons
Solid and plain, like signage.
- **Shape:** gently rounded (8px), 52px tall, 17px bold label, optional 22px stroke icon before it.
- **Primary:** floodlight fill with night text. One per view: "Mode séance", "Enregistrer", "Continuer".
- **Press:** scales to 0.98 over 150ms. Disabled at 40% opacity.
- **Ghost:** transparent with a 1px lane-mid border and floodlight text, for the secondary choice in a pair.
- **Quiet:** asphalt-2 fill, 44px tall, 15px label, for in-card actions.
- **Link:** bold floodlight text with an underline in lane-mid, 4px offset.
- **Icon button:** 44px square, transparent, floodlight stroke icon; filled asphalt-2 on press.

### Chips
- **Style:** coach shortcuts on a horizontally scrolling row: 44px tall, transparent, 1px lane-mid border, 15px bold.
- **State:** pressed fills floodlight with night text. Segmented choices and the 1–10 effort scale follow the same pattern on an asphalt fill with a soft border.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** asphalt (session detail, prefill note, sheet); asphalt-2 for list rows inside a sheet.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** none on detail cards; 1px lane-mid on the "run arrived" row and inline forms; 1px amber over an 8% amber tint on the "session changed" banner.
- **Internal Padding:** 16px; 14px 16px on banners.

### Inputs / Fields
- **Style:** asphalt fill, 1px soft border, 8px radius, 48px minimum height, 16px text, ink-3 placeholder.
- **Focus:** the border turns floodlight; no glow. Keyboard focus elsewhere is a 2px floodlight outline with a 2px offset.
- **Switch:** iOS-style 51×31px pill, asphalt-3 off and grass on, thumb slides over 200ms.

### Navigation
- **Top bar:** 52px, the brand lockup on the left (brick lane tile with a white "1" between 2px white lines, "Allure" in Condensed 700 26px, "données simulées" in 13px ink-3), the sync button (asphalt, soft border, last-sync time in bold) and the demo icon button.
- **Tab bar:** fixed, opaque night, hairline above, four tabs with 22px stroke icons over 12px bold labels. Inactive tabs are ink-3; the active tab is floodlight with a heavier stroke (2.2). No pill or indicator bar.

### Track Strip (signature)
The session drawn as a lane: a 46px asphalt band between 2px white lines, with a 30px lane number cell on the left. Blocks are sized by duration. Easy running is empty asphalt, recoveries are fine vertical hatching, tempo is solid brick, intervals are brick with a light kerb at the base, and the race is brick with banked-brick stripes. It draws left to right in 200ms when it changes. A smaller 30px version appears in cards. A legend below uses 14×10px swatches.

### Lane Grid (signature)
The plan's next two weeks: rows are weeks (lane numbers in Condensed 700 22px), columns are days, divided by 2px white lane lines and soft hairlines. Each slot shows a short bar whose length is the duration (brick for quality and race, white for the long run, lane-mid for easy), a Condensed session code and the distance. Today is outlined, the selected slot steps up to asphalt-3, a done session gets a 7px green dot, and an adapted code turns amber. Tapping a slot opens that session or its review.

### Readiness Verdict
A 10px coloured dot and a Condensed 700 22px word (Prêt, Prudence, Repos) in green, amber or rest grey, followed by a one-line reason in ink-2. Below the fold, the readiness trio shows sleep, HRV and 7-day load as Condensed figures with a 13px delta (amber when worse).

### Coach Thread
Coach messages are asphalt-2 bubbles with the bottom-left corner pinched; the runner's messages are floodlight bubbles with night text, right-aligned, bottom-right pinched; max 86% width. A plan change inside a message sits under a hairline in bold amber. The composer is fixed above the tab bar on opaque night.

## Do's and Don'ts

### Do:
- **Do** set every pace, time and distance in Barlow Condensed 700 with tabular figures, with the unit in Condensed 400 ink-2 at about half the size.
- **Do** draw structure with 2px floodlight lane lines and 1px soft hairlines, and lay data on lines rather than in tiles.
- **Do** keep brick for intensity: hard blocks, quality and race sessions, Z4–Z5, race week. Use brick-ink when brick is text.
- **Do** use the 8px radius on every control and container, and square corners on anything that belongs to the track.
- **Do** make the primary action a floodlight fill with night text, 52px tall; keep every tap target at least 44px.
- **Do** raise surfaces by tonal step (night, asphalt, asphalt-2, asphalt-3), never by shadow.
- **Do** draw segments left to right over 200ms with the ease-out curve on state change, and turn all motion off under reduced-motion.

### Don't:
- **Don't** use brick on buttons, links, selection states, warnings or decoration; amber carries warnings.
- **Don't** add glow, blur, glass, smooth gradient fills or neon accents; the world is flat and lit from above.
- **Don't** put stats on rounded dark tiles or use progress rings; readiness and stats are lines of figures.
- **Don't** introduce radii other than 8px (except the 2px bubble tail, the switch pill and dots), and don't round lane structures.
- **Don't** set labels in uppercase with tracking or put small labels above headings.
- **Don't** make the tab bar or composer translucent; they are opaque night with a hairline above.
