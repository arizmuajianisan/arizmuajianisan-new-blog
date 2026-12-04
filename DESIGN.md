---
name: Ariz Muajianisan
description: A lead tech's notebook laid out as a factory floor under visual control.
colors:
  floor: "#dadbd3"
  plate: "#e7e8e1"
  plate-deep: "#cfd1c8"
  ink: "#1b201d"
  ink-muted: "#474e49"
  ink-dim: "#5f665f"
  line: "#a3a89f"
  tape: "#f2c200"
  tape-hover: "#ffd21f"
  run-green: "#1a7f45"
  live-red: "#c41d31"
  code-panel: "#1d211f"
  floor-night: "#171a18"
  plate-night: "#1f2320"
  plate-deep-night: "#2a2f2b"
  ink-night: "#e6e8e1"
  ink-muted-night: "#aab1a9"
  ink-dim-night: "#8a9189"
  line-night: "#3f4541"
  run-green-night: "#43c178"
  live-red-night: "#ff5a6c"
  code-panel-night: "#111312"
typography:
  display:
    fontFamily: "'Big Shoulders', 'Arial Narrow', sans-serif"
    fontSize: "clamp(3.5rem, 11vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "0em"
  headline:
    fontFamily: "'Big Shoulders', 'Arial Narrow', sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "0em"
  title:
    fontFamily: "'Public Sans', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.375
  body:
    fontFamily: "'Public Sans', ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.75
  label:
    fontFamily: "'Big Shoulders', 'Arial Narrow', sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "0.06em"
  stencil:
    fontFamily: "'Big Shoulders Stencil', 'Big Shoulders', 'Arial Narrow', sans-serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  data:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace"
    fontSize: "0.8125rem"
    fontWeight: 400
    fontFeature: "tnum"
rounded:
  none: "0px"
  ui: "2px"
  lamp: "9999px"
spacing:
  rule: "2px"
  lane: "8px"
  part-y: "18px"
  plate-sm: "32px"
  plate-lg: "48px"
  section: "96px"
components:
  button-tape:
    backgroundColor: "{colors.tape}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-tape-hover:
    backgroundColor: "{colors.tape-hover}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 20px"
    height: "48px"
  button-line-hover:
    backgroundColor: "{colors.plate}"
  input-search:
    backgroundColor: "{colors.plate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0 16px 0 40px"
    height: "48px"
  chip-tag:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.data}"
    rounded: "{rounded.none}"
    padding: "4px 8px"
  part-row:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    padding: "18px 12px"
  part-row-hover:
    backgroundColor: "{colors.plate}"
  plate:
    backgroundColor: "{colors.plate}"
    rounded: "{rounded.none}"
    padding: "32px"
  lamp:
    rounded: "{rounded.lamp}"
    size: "12px"
---

# Design System: Ariz Muajianisan

## Overview

**Creative North Star: "The Plant Floor"**

The site is a Japanese factory floor run by visual control. Sealed concrete is the ground, safety-yellow lane tape divides the zones, andon lamps report status, and stencilled station numbers say where each piece of work came from. Six disciplines are six stations on one line; every post and project is a part that came off a station and carries the same label: station, title, year, read time.

The surface is flat and dense in the way signage is dense: big condensed headings, small uppercase floor markings, mono data columns, and nothing floating. Depth comes from the plate sitting on the floor and the 2px rule around it, never from a shadow. Light mode is daylight concrete (green-grey); dark mode is the night shift on the same floor, with the tape unchanged. The world refuses both the dark developer portfolio with a terminal card and neon accent, and its cream-serif editorial opposite.

**Key Characteristics:**
- One stroke weight (2px) for every rule, border, outline, and underline.
- Safety-yellow tape as structure (bands, lane gaps, primary button), always with black ink on it.
- Andon lamps as the only status language: off, green running, one red for what is live now.
- One label grid for every post and project, identical everywhere it appears.
- Square, flat panels; concrete grain as the only texture.

## Colors

Concrete neutrals carry the page; one saturated yellow divides it; two signal colors live only inside lamps.

### Primary
- **Lane Tape Yellow** ({colors.tape}): header and footer tape bands (8px), the gaps between stations in every lane grid, the primary button, the active nav underline (4px), link underlines, selection, and the active station filter. Identical in both modes. Hover lightens to Tape Hover ({colors.tape-hover}).

### Secondary
- **Andon Green** ({colors.run-green}; night {colors.run-green-night}): a station that has published work. Lamps only.
- **Live Red** ({colors.live-red}; night {colors.live-red-night}): exactly one thing at a time: the latest post and its station. Lamp plus the "Latest" marking beside it.

### Neutral
- **Sealed Concrete** ({colors.floor}; night {colors.floor-night}): page ground and the fill of every cell inside a lane grid. Overlaid with a fixed, 35%-opacity fractal-noise grain.
- **Steel Plate** ({colors.plate}; night {colors.plate-night}): raised panels (contact close, project plate, search field), row and station hover.
- **Deep Plate** ({colors.plate-deep}; night {colors.plate-deep-night}): screenshot wells, inline code.
- **Ink** ({colors.ink}; night {colors.ink-night}): headings, body text, strong 2px borders, text on tape.
- **Ink Muted** ({colors.ink-muted}; night {colors.ink-muted-night}): supporting copy, station names in labels, data columns.
- **Ink Dim** ({colors.ink-dim}; night {colors.ink-dim-night}): placeholders, idle lamp outline, scrollbar thumb.
- **Line** ({colors.line}; night {colors.line-night}): row dividers, secondary borders, chips.
- **Code Panel** ({colors.code-panel}; night {colors.code-panel-night}): code blocks are always dark (github-dark highlighting in both modes).

### Named Rules
**The Black-On-Tape Rule.** Text on yellow is always ink; yellow is never a text color on concrete.

**The One Red Rule.** Live Red marks one item: the newest post (and its station). Nothing else is red; it is not an error or emphasis color.

**The Lamp-Only Signal Rule.** Green and red appear only as lamp fills and the live label. No green or red buttons, backgrounds, or text blocks.

## Typography

**Display Font:** Big Shoulders 800 (with Arial Narrow)
**Body Font:** Public Sans 400/600 (with ui-sans-serif, system-ui)
**Label/Mono Font:** Big Shoulders Stencil 700 for station numerals; JetBrains Mono 400 for data

**Character:** A condensed industrial grotesk shouting from the wall, a plain public-signage sans for reading, a stencil for numbers painted on the floor, and mono for the readouts.

### Hierarchy
- **Display** (800, clamp(3.5rem, 11vw, 6rem), 0.92): page titles, uppercase. Article titles use clamp(2.5rem, 6.5vw, 4.25rem) in sentence case.
- **Headline** (800, 3rem to 3.75rem, 0.92): section heads ("The floor", "Off the line", "Shipped"), uppercase. Card titles step down to 1.4375-2.5rem.
- **Title** (Public Sans 600, 1.125rem, 1.375): post titles in the parts list; lead lines at 1.5-1.75rem.
- **Body** (Public Sans 400, 1.0625rem mobile / 1.125rem desktop, 1.75): article prose at max 70ch; supporting copy 1.125rem at 1.625 within 52-62ch.
- **Label** (Big Shoulders 700, 0.9375rem, 0.06em, uppercase): nav, links, station names, lamp states. Smallest step 0.75rem.
- **Stencil** (Big Shoulders Stencil 700, tabular): station codes, 2.25-2.75rem on stations, 1.125rem as "ST-01" in labels.
- **Data** (JetBrains Mono 400, 0.8125rem, tabular): years, read times, dates, tech chips, counts.
- **Prose headings**: h2 2rem and h3 1.5rem in Big Shoulders 800, 0.01em, 1.05.

### Named Rules
**The Station Code Rule.** A station is always named as stencil code plus marking name ("ST-02 INFRASTRUCTURE"). It is data, not decoration, and appears only where the item really belongs to that station.

**The Signage Voice Rule.** Uppercase belongs to the display and marking faces only. Public Sans is never set in caps.

## Layout

Content sits in the Nuxt UI container (max 80rem with responsive gutters); articles narrow to a 48rem column with prose at 70ch. Sections are separated by 96px; plates pad 32px (48px from sm). The header is a 64px sticky bar on the floor color, closed by an 8px tape band; the footer opens with the same band.

The lane grid is the signature layout: a yellow container with 8px padding and 8px gaps, so the tape shows between cells and each cell is filled with concrete. Home floor plan: 2 columns, 6 from lg. Posts station filter: 2, 4 from sm, 7 from lg.

The parts list is a four-column grid (11.5rem station / 1fr title / 3.5rem year / 4.5rem read), 1.5rem column gap, baseline-aligned, 18px by 12px row padding. Under 40rem it collapses to title and data with station on its own line. Showcase plates split 7/5 on a 12-column grid from md.

### Named Rules
**The One Module Rule.** Every post and project row uses the parts grid. Nothing is featured larger; stations are identical in size.

## Elevation & Depth

Flat. There are no shadows, glows, or glass anywhere. Depth is tonal (Steel Plate on Sealed Concrete) plus a 2px ink border. The only texture is the fixed concrete grain behind the page.

### Named Rules
**The Flat Floor Rule.** Panels lie flat on the floor. If something needs to stand out, give it plate, a 2px rule, or tape; never a shadow.

## Shapes

Square corners throughout (0). Nuxt UI primitives inherit a 2px radius ({rounded.ui}). The andon lamp is the one round form: a 12px circle with a 2px ring (8px for the inline live label). Every border, divider, underline, and focus outline is 2px; tape is 8px; the active-nav underline is 4px; project titles underline at 4px on hover.

### Named Rules
**The One Stroke Rule.** 2px for every line. Tape widths (4px, 8px) are tape, not strokes.

## Components

### Buttons
Tactile signage, uppercase in the label face at 1.125rem, 800 weight, 0.04em.
- **Shape:** square, 2px border, min-height 48px, 0 20px padding, 10px icon gap.
- **Tape (primary):** yellow fill, ink text and border (tape border in dark). Hover lightens to Tape Hover. Used once per group for the main contact action.
- **Line (secondary):** transparent with ink text and 2px ink border; hover fills Steel Plate.
- **Hover / Active:** trailing arrow nudges 3px right (200ms, cubic-bezier(0.16, 1, 0.3, 1)); press moves down 1px.

### Chips
- **Tag chip:** mono 0.8125rem, 2px Line border, 4px by 8px padding, Ink Muted text, "#slug"; hover strengthens border and text to ink.
- **Tech chip:** same frame, ink text, not interactive.

### Cards / Containers
- **Plate:** Steel Plate fill, 2px ink border, 32/48px padding, square. Used for the contact close and the project plate.
- **Project plate:** screenshot well on Deep Plate at phone scale (max 26rem high, 2px ink border), then the label line, display title, description, tech chips, and marking links. The whole plate is the link target.
- **Tape figure:** a full yellow block with ink type, used once on About for the pull quote.

### Inputs / Fields
- **Search:** 48px, Steel Plate fill, 2px ink border, 40px left inset for the search icon, Ink Dim placeholder.
- **Focus:** 2px solid outline offset 3px, ink in light and tape in dark (global for every focusable element).

### Navigation
Logo set in display at 1.625rem uppercase. Desktop links are markings with a 4px underline that turns tape when active; inactive links are Ink Muted and go ink on hover. Mobile opens a stacked list in display at 1.875rem with 2px dividers and a green lamp on the active route. Square 40px icon buttons with 2px Line border toggle theme and menu.

### Andon Lamp (signature)
A 12px circle with a 2px ring: Ink Dim ring when idle, solid Andon Green when running, solid Live Red for live. On page load lamps power on station by station (420ms each, 110ms stagger after 250ms) and the lane grid wipes in left to right (700ms); both only without reduced-motion. Content is visible from the start.

### Station
A cell in the lane grid: stencil code and lamp on top, display name, one line of work, then a 2px divider and marking links. Pointing at or focusing a station powers it: plate fill, lamp scales to 1.4, and an 8px tape strip runs along its foot (360ms). Below, its parts light (tape mixed 24% into the floor) and the rest dim to 35%.

### Parts Row
The universal label: stencil "ST-0x" plus marking station name, Public Sans 600 title (tape underline on hover), optional live lamp and "Latest", then mono year and read time. Rows divide with 2px Line rules under a 2px ink top rule.

## Do's and Don'ts

### Do:
- **Do** divide zones with tape: 8px bands, or a lane grid whose 8px gaps are tape.
- **Do** keep every rule, border, focus outline, and underline at 2px.
- **Do** put ink on yellow, and use yellow for the one primary action in a group.
- **Do** label every post and project with the parts grid: station, title, year, read time.
- **Do** express status only with andon lamps, and keep Live Red to the single latest item.
- **Do** keep code panels dark in both modes with a 2px border.
- **Do** gate the power-on motion behind prefers-reduced-motion and keep content visible without it.

### Don't:
- **Don't** use shadows, glows, glass, or blur on any surface.
- **Don't** round corners except the lamp's circle and Nuxt UI's inherited 2px.
- **Don't** set yellow text on concrete or any non-ink text on yellow.
- **Don't** use green or red outside lamps and the live label.
- **Don't** feature one station or one post at a larger size than its siblings.
- **Don't** return to the dark terminal-card portfolio with a neon accent, or to cream paper with serif headings.
