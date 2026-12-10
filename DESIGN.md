---
name: Allure
description: A personal running coach built to the category standard of Strava and Garmin Connect, on a true black ground.
colors:
  black: "#000000"
  tabbar-black: "#0d0d0e"
  card: "#1c1c1e"
  tile: "#2c2c2e"
  tile-raised: "#3a3a3c"
  separator: "rgba(84, 84, 88, .55)"
  text: "#ffffff"
  text-secondary: "#98989f"
  text-tertiary: "#6e6e73"
  effort: "#f25410"
  effort-ink: "#ff6a2b"
  ready-green: "#30d158"
  caution-amber: "#ffb340"
  rest-grey: "#8e8e93"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(72px, 24vw, 96px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.04em"
    fontFeature: "tnum"
  pace:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "clamp(46px, 14vw, 60px)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.03em"
    fontFeature: "tnum"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.15
  figure:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Display, Helvetica Neue, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.15
    fontFeature: "tnum"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  secondary:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Helvetica Neue, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  bar: "3px"
  slot: "8px"
  tile: "10px"
  button: "12px"
  card: "14px"
  sheet: "16px"
  pill: "18px"
  round: "50%"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "22px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.effort}"
    textColor: "{colors.text}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "54px"
  button-secondary:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.text}"
    rounded: "{rounded.button}"
    padding: "0 22px"
    height: "46px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "16px"
  tile:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "10px 12px"
  segmented-choice:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "0 14px"
    height: "44px"
  segmented-choice-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.black}"
    rounded: "{rounded.tile}"
  input:
    backgroundColor: "{colors.tile}"
    textColor: "{colors.text}"
    rounded: "{rounded.tile}"
    padding: "12px 14px"
    height: "48px"
  chip:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "36px"
  tab-bar:
    backgroundColor: "{colors.tabbar-black}"
    textColor: "{colors.text-tertiary}"
    height: "50px"
  tab-bar-active:
    textColor: "{colors.effort-ink}"
---

# Design System: Allure

## Overview

**Creative North Star: "The Category Standard, Played Straight"**

Allure sits next to Strava and Garmin Connect on the runner's phone and is judged at their craft level. It does not try to be different from them; it tries to be as good as them. The ground is true black, content lives in grouped dark-grey cards, and the figures inside those cards are set in the iOS system face with tabular numerals, large enough to read at arm's length while standing at the start of a run.

Density is that of a native iOS app: an iOS large title per screen, a stack of cards with 12px between them, tiles of facts inside the cards, and a four-tab bar fixed at the bottom. Hierarchy comes from figure size and the three-step text grey, not from decoration. There is one hue for meaning in action (orange, for effort and for the one thing to do now) and three for readiness (green, amber, grey). Everything else is black, greys and white.

The surface is flat. Depth is tonal: black, then card grey, then tile grey, then a lighter tile when something sits inside a tile. Nothing glows, nothing is glass, nothing has a gradient fill. Motion is brief and functional: buttons press to 98%, the session bar draws left to right once, toggles slide, the sync icon spins while syncing; all of it is off under reduced motion.

**Key Characteristics:**
- True black ground with three tonal surface steps (card, tile, raised tile).
- System font stack (SF Pro) everywhere; tabular figures on every number.
- One orange, spent on effort, the primary action and the active tab.
- Readiness in green / amber / grey, always as a dot plus a word, never a score ring.
- Flat: no glow, no glass, no gradients; one soft shadow on floating toasts only.

## Colors

A neutral iOS dark palette with one vivid orange and three readiness signals.

### Primary
- **Effort Orange** (`effort`): fills only. Hard blocks in the session bar, quality and race slots in the week calendar, race weeks in the plan, high heart-rate zones, the inset ring on hard rows in session mode, the full-width primary button, and the coach send button.
- **Effort Orange Ink** (`effort-ink`): the same orange lifted for text on dark grounds. Effort paces (the big pace figure when the key pace is an effort pace, hard rows in session mode, the pace in the caption), the active tab label and icon, today's weekday letter, text links, and the focus ring.

### Secondary
- **Ready Green** (`ready-green`): readiness verdict "Prêt", completed-session dot, a pace within target in the review table, the "saved" confirmation, a switched-on toggle.
- **Caution Amber** (`caution-amber`): readiness verdict "Prudence", the "plan changed" banner title and its 12% tinted ground, adapted slots in the calendar, off-target paces, a worsening delta, sync errors.
- **Rest Grey** (`rest-grey`): readiness verdict "Repos".

### Neutral
- **True Black** (`black`): page ground, session-mode ground, composer ground, and the text colour on white selected choices.
- **Tab-bar Black** (`tabbar-black`): the fixed bottom tab bar, one step off black so it separates from scrolling content with a 0.5px separator.
- **Card Grey** (`card`): every grouped card and section, coach bubbles, chips, the sync pill, the bottom sheet, review stat tiles and analysis tiles that sit directly on black.
- **Tile Grey** (`tile`): fact tiles inside cards, calendar slots, inputs, segmented choices, secondary buttons, the inactive track of bars.
- **Raised Tile Grey** (`tile-raised`): a tile inside a tile (facts inside the calendar detail panel), easy blocks in the session bar, the selected calendar slot, toggles when off, planned-volume outlines.
- **Separator** (`separator`): 0.5px hairlines between table rows, list rows, toggles, and above the tab bar and composer.
- **White** (`text`): primary text and figures; also the current phase bar, the long-run slot bar, the current-week volume bar, and the selected state of segmented choices.
- **Secondary Grey** (`text-secondary`): units beside figures, captions, tile labels, reasons, legends.
- **Tertiary Grey** (`text-tertiary`): inactive tab labels, weekday letters, easy-run slot bars, past phases, list bullets. On black only; it is too low in contrast for text on tile grey.

### Named Rules
**The Effort Orange Rule.** Orange means "this is hard" or "do this now". It fills hard blocks and the one primary action per screen, and it colours effort paces and the active tab. Easy blocks, long runs, recovery and decoration are never orange; selection is never orange.

**The Dot-and-Word Rule.** Readiness is a coloured dot followed by the verdict word in the same colour, with a plain reason underneath. There is no score, ring or gauge, because the engine computes none.

## Typography

**Display Font:** SF Pro Display via `-apple-system` (with BlinkMacSystemFont, Helvetica Neue, Arial)
**Body Font:** SF Pro Text via `-apple-system` (same fallbacks)

**Character:** The native iOS voice: neutral, legible, slightly tight. Numbers carry the interface, so every figure is tabular and bold, with its unit set smaller and in secondary grey beside it.

### Hierarchy
- **Display** (700, clamp 72 to 96px, line-height 1, -0.04em): the goal time on the goal screen only.
- **Pace** (700, clamp 46 to 60px, line-height 1, -0.03em): today's key pace on the session card; session-mode row paces use the same treatment at clamp 34 to 46px. Goal and progression headline figures sit at 40 to 44px.
- **Headline** (700, 34px, -0.025em): the iOS large title at the top of each tab screen. Screen h1 elsewhere is 30px, review title 28px.
- **Title** (700, 20px): card and section titles. Session title on the today card is 24px.
- **Figure** (700, 22px, tabular): values in fact and readiness tiles; 24px in review stats, 30px in analysis tiles. Units inside them are 14 to 15px, 600, secondary grey.
- **Body** (400, 17px, 1.4, -0.01em): default text, buttons in lists, inputs. Coach messages 16px.
- **Secondary** (400, 15px): reasons, captions, table body, legends at 14px.
- **Label** (400 to 600, 13px): tile labels, table headers, phase names; weekday letters and slot captions 12px; tab labels 11px 600.

### Named Rules
**The Tabular Figures Rule.** Every number (paces, distances, durations, HRV, volumes, dates in tables) uses tabular numerals so figures do not shift as they update.

**The Unit Step-Down Rule.** A unit never matches its figure: it drops to roughly a third to two-thirds of the size, weight 600, secondary grey (`5,2 km`, `/km`, `ms`).

## Layout

A single phone column: max width 520px, centred, 16px side gutters, safe-area insets respected top and bottom. Each tab screen opens with a small top row (brand, "données simulées", sync pill, demo icon) at 48px tall, then the iOS large title, then a stack of cards with 12px between them. Content clears the fixed tab bar with 100px bottom padding; full-screen flows (questionnaire) drop to 28px.

Inside cards, padding is 16px and facts sit in equal-width grids of tiles with 8px gaps (three across for readiness, two or auto-fit for facts and stats). The week calendar is an 8-column grid (22px week number, then seven days) with 4px gaps. Spacing steps are 4, 8, 12, 16, 22 and 32px; 14px appears as an internal gap within cards.

Above 700px the tab bar centres four 120px columns instead of stretching. Session mode is a full-screen fixed overlay with a 560px column; the demo panel is a bottom sheet capped at 520px.

## Elevation & Depth

Flat by tonal layering. Depth is read from grey steps: black ground, card grey, tile grey, raised tile grey. Borders are replaced by fills; where an outline is needed (rest day slot, planned volume, today's slot, hard session-mode row) it is an inset box-shadow ring of 1 to 2px, not a border.

### Shadow Vocabulary
- **Floating toast** (`box-shadow: 0 10px 30px rgba(0, 0, 0, .5)`): the toast only, because it floats over content.
- **Toggle knob** (`box-shadow: 0 2px 4px rgba(0, 0, 0, .3)`): the white knob of the iOS switch.

### Named Rules
**The Flat Stack Rule.** Cards, tiles and buttons never carry a drop shadow, glow, blur or gradient. A surface is lifted by moving one grey step lighter, nothing else.

## Shapes

Continuous, iOS-like rounding that tightens as elements nest: cards 14px, primary and secondary buttons 12px, tiles, inputs and segmented choices 10px, calendar slots 8px, bars 2 to 5px. Pills (sync pill, chips, message input) are fully rounded at half their height. The bottom sheet rounds only its top corners (16px). Message bubbles are 18px with the corner nearest the speaker cut to 6px. The session bar is a row of 3px-rounded segments with 2px gaps whose outer ends round to 7px, so the whole bar reads as one rounded capsule. Icons are inline stroked SVG, 1.9px stroke, round caps and joins, 22px by default.

## Components

### Buttons
- **Shape:** gently rounded (12px).
- **Primary:** Effort Orange fill, white 19px bold label, 54px tall, usually full width with a filled play glyph. One per screen.
- **Press:** scales to 0.98 and 90% opacity over 150ms with an ease-out-expo curve. Disabled is 35% opacity.
- **Secondary:** Tile Grey fill, white label; the "quiet" size is 46px tall at 17px semibold. Inside the calendar detail panel it steps to Raised Tile Grey.
- **Text link:** orange ink, semibold, no fill.
- **Icon button:** 44px circle, transparent, gains Tile Grey on press; in steppers it is a 10px-rounded tile.

### Chips
- **Style:** Card Grey pills (36px, 18px radius), white 15px semibold, horizontally scrolling above the coach composer.

### Choice controls
Pick the control by the shape of the choice, never one generic button row:
- **Segmented control** (`.segmented`): 2 to 5 short, mutually exclusive options. One Card Grey track (12px radius, 3px inset), equal segments 44px tall, unselected labels Secondary Grey 15px semibold; the selected segment is a white thumb (9px radius, soft shadow) with black text. A segment may carry a second line in 13px tabular (ambition: name over time). Used for distance, sessions per week, long-run day, max time, experience, job, ambition, days away.
- **Checklist** (`.checklist`): longer labels or options with a detail. An iOS Settings grouped list: Card Grey (Tile Grey inside a coach form), 50px rows, inset hairline separators, optional right-aligned detail in Secondary Grey, a white check mark on the selected row. Used for injuries, pain level, session to move and target day.
- **Week row** (`.week7`): seven round day toggles (up to 48px), single letters L M M J V S D, Card Grey off, white with black letter on. Multi-select; each carries the full day name as its accessible label.
- **Chips** (`.choices`): fully rounded Tile Grey pills, 40px tall, for quick picks where many short options wrap (pain location). Selected: white fill, black text.
- **Feel rating:** a 5-column grid of Tile Grey 10px tiles, selected white with black text.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** Card Grey on black.
- **Shadow Strategy:** none (see Elevation).
- **Border:** none.
- **Internal Padding:** 16px; banners and list cards 14px 16px.
- **Fact tiles:** Tile Grey, 10px radius, 10px 12px padding, 13px secondary label over a 22px bold tabular figure.
- **Plan-changed banner:** a card on a 12% amber tint with an amber 15px title, the old value struck through in grey, an arrow, and the new value.

### Inputs / Fields
- **Style:** Tile Grey fill, no stroke, 10px radius, 48px minimum height, 17px text, tertiary-grey placeholder. The coach message field is a 22px-radius pill.
- **Focus:** a 2px Effort Orange Ink ring (box-shadow); keyboard focus elsewhere is a 2px orange-ink outline offset 2px.
- **Switches:** standard iOS toggle, 51 by 31px, Raised Tile Grey off, Ready Green on.

### Navigation
- **Tab bar:** four tabs fixed to the bottom on Tab-bar Black with a 0.5px separator above; 25px stroked icon over an 11px semibold label; inactive Tertiary Grey, active Effort Orange Ink.
- **Top row:** brand in 17px bold with "données simulées" in 13px secondary grey; sync pill (Card Grey, 34px, time in tabular white) turns amber-tinted on error and spins its icon while syncing.
- **Sub-screens:** a back chevron icon button with a 17px semibold title.

### Session bar (signature)
A horizontal capsule 14px tall (10px when small), one segment per block with width proportional to duration. Hard blocks are Effort Orange, easy blocks Raised Tile Grey, recoveries Tile Grey. It draws in left to right once (350ms clip reveal) and is followed by a legend of 10px rounded squares.

### Week calendar (signature)
An 8-column grid of Tile Grey 8px-rounded slots, 62px tall, each with a short top bar (grey easy, white long run, orange quality or race), the run code in 15px bold and the distance in 12px tabular. Today carries a 2px white inset ring, rest days are an outlined empty slot, completed sessions get a 6px green dot top right, adapted sessions colour their code amber, the selected slot steps to Raised Tile Grey and opens a detail tile below.

### Readiness card
Verdict dot (10px) and word (22px bold) in the readiness colour, a 15px secondary reason, then three tiles (sleep, HRV, 7-day load) with a delta line under each that turns amber when worse.

### Coach thread
Coach messages in Card Grey bubbles on the left; any plan change they propose is a separated amber line inside the bubble, and simulated replies carry a 12px tertiary tag. The runner's own messages sit on the right. Known deviation: the build fills them with Effort Orange, which the Effort Orange Rule does not allow; new surfaces must not copy it. The questionnaire progress steps are white.

## Do's and Don'ts

### Do:
- **Do** keep orange for effort and for the single primary action and active tab on each screen; colour effort paces with `effort-ink` and fill hard blocks with `effort`.
- **Do** show readiness as dot plus word in green, amber or grey, with the reason in plain text beneath it.
- **Do** set every figure in tabular numerals with its unit stepped down in size, weight and colour.
- **Do** nest surfaces by one grey step at a time: black, `card` (14px), `tile` (10px), `tile-raised`.
- **Do** mark selection in segmented choices with a white fill and black text.
- **Do** label simulated data as simulated, in secondary or tertiary grey, wherever it appears.
- **Do** keep touch targets at 44px or more and turn off all motion under reduced motion.

### Don't:
- **Don't** add glow, glass, blur, gradient fills or drop shadows to cards, tiles or buttons.
- **Don't** draw a readiness score ring, gauge or invented metric; the engine computes no score.
- **Don't** use orange for selection, easy running, long runs, recovery or decoration.
- **Don't** use a second accent hue; information beyond effort and readiness is carried by white and greys.
- **Don't** use `text-tertiary` for text on `tile` or lighter grounds; it is for non-essential labels on black.
- **Don't** replace the system font stack with a web display face.
