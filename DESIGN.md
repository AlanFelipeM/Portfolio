---
name: Alan Felipe — Galeria Noturna
description: Portfolio as a solo exhibition after hours; every work lit by one cyan spotlight.
colors:
  wall: "#090916"
  wall-deep: "#040418"
  wall-raised: "#11112a"
  plinth: "#141432"
  light: "#4EC9D1"
  reflect: "#A855F7"
  ink: "#ffffff"
  ink-muted: "#b4b4c2"
  ink-quiet: "#8e8ea3"
  label: "#F4F4F6"
  label-ink: "#090916"
typography:
  display:
    fontFamily: "Bodoni Moda, Didot, Times New Roman, serif"
    fontSize: "6rem"
    fontWeight: 400
    lineHeight: 0.9
    letterSpacing: "-0.025em"
  room-title:
    fontFamily: "Bodoni Moda, Didot, Times New Roman, serif"
    fontSize: "5.5rem"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  work-title:
    fontFamily: "Bodoni Moda, Didot, Times New Roman, serif"
    fontSize: "3.25rem"
    fontWeight: 400
    lineHeight: 1
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  none: "0px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 5vw, 72px)"
  col-gap: "clamp(16px, 2vw, 28px)"
  room-top: "clamp(80px, 10vw, 136px)"
  room-bottom: "clamp(40px, 5vw, 72px)"
  max: "1320px"
components:
  button-primary:
    backgroundColor: "{colors.light}"
    textColor: "{colors.label-ink}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "#6fdbe2"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 26px"
    height: "52px"
  museum-label:
    backgroundColor: "{colors.label}"
    textColor: "{colors.label-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "14px 16px 15px"
---

# Design System: Galeria Noturna

## Overview

The portfolio is a solo exhibition after closing time. Navy walls, one cyan lamp, white museum labels. Each room of the single page (Sobre mim, Trajetória, Tecnologias, Projetos, Contato) behaves like a gallery room: the light finds what is in focus, everything else stays readable in the dark. The hero is a full-bleed WebGL room behind the copy: a living sculpture of ~5,000 cyan and purple particles floating in the beam, reassembling every few seconds into a neural network globe (glowing neurons wired to their nearest neighbours, with signals travelling along the synapses), the initials AF (Bodoni), a "</>" and a double helix. The pointer parts the cloud like a hand through smoke; a click bursts it into the next form, inside a volumetric spotlight with drifting dust, over a reflective floor with a hairline grid. The camera follows the pointer and pulls back as the visitor scrolls out of the room. The greeting and the name are typed in once per load, after the lamp flickers on (shown complete under reduced motion). It is labelled "Obra nº 001". Projects are a showcase: each one is a 12-column row with sticky info on the left (outlined ghost number, 01 / 04 count, Bodoni title, type, text, stack chips, Ver projeto / Código / Assistir buttons) and a browser window on the right (dots, URL pill with the real host, screenshot). As the row scrolls in, the window unfolds like a laptop lid (scroll-driven --p: rotateX 28deg to 0, rises 70px, scales 0.92 to 1, fades in), then tilts toward the pointer with a cyan glow. On mobile the window stacks above the info and nothing is sticky. Contact is a guest book ledger.

Easter eggs are part of the system, not decoration: a light switch (and key L) turns the gallery dark and the cursor becomes a flashlight; Ctrl/Cmd+K opens a command palette; the Konami code turns the lamp purple (arcade mode); five fast clicks on the sculpture make a fighting-game combo and "K.O."; typing gol / luta / jogo / cafe anywhere turns the hero cloud into that emoji in its own colours, and matrix rains code over the page for 7s (it runs under reduced motion too, because the visitor asked for it by name); seven clicks on the footer name turn on dev mode (dashed outlines on every box plus the viewport size); `help()` in the console lists the secrets. The key left of 1 (or typing terminal, or Ctrl+K → Terminal) opens a fake shell in a browser-style window (dots, first one cyan, monospace): help, sobre, projetos / abrir N, stack, contato, email, cv, ir <seção>, ls, cat, sudo contratar, Tab completion and history; the hidden words work there too. Unknown URLs get a 404 page where a particle cloud spells 404, shrugs into a ? and returns to the neural globe. No availability badge (the owner rejected it). The cursor is the native one with brand SVGs: a cyan outlined arrow (dark fill, readable over screenshots) and a purple outlined hand on links and buttons; text fields keep the text caret. The contact section has its own small particle cloud that writes @, says Oi!/Hi! and folds into a paper plane.

### Voice
The gallery is the visual metaphor only. Copy speaks as a developer, never as an artist: no "obra", "acervo", "exposição" or "curatorial" in the interface.

## Colors

### Primary
- **Light** `#4EC9D1`: the gallery lamp. Primary action fill, active states, the spotlight cone, focus rings, selection. Only one thing at a time should feel lit.

### Secondary
- **Reflect** `#A855F7`: reflected light. Fill light in the 3D scene, future/dashed states in the corridor, and the whole accent in arcade mode. Never competes with cyan on the same element.

### Neutral
- **Wall** `#090916`, **Wall deep** `#040418` (footer, dialogs), **Wall raised** `#11112a` (mats, palette), **Plinth** `#141432`.
- **Ink** white for headings, **Ink muted** `#b4b4c2` for body, **Ink quiet** `#8e8ea3` for metadata. All pass 4.5:1 on Wall.
- **Label** `#F4F4F6` with **Label ink** `#090916`: museum labels and toasts only.

### Named Rules
- **One Lamp Rule**: cyan marks the single most important thing in view (primary action, current role, active nav dot). Lit is a state, not a decoration.
- **Arcade Swap**: in arcade mode every cyan role swaps to purple at once, via `.is-arcade` on `<html>`.

## Typography

- **Display (Bodoni Moda)**: names, room titles, work titles, ledger values. High-contrast didone like exhibition posters. Weight 400, tight negative tracking.
- **Body & labels (Hanken Grotesk)**: paragraphs, metadata, buttons, nav. Weight 400–600.

### Hierarchy
Hero name 4–6rem → room title 2.75–5.5rem → work title 2.25–3.25rem → about lead 1.75–2.5rem → placard role 1.25–1.5rem → body 1.0625rem → label 0.8125rem. Body measure ≤ 64ch. Numerals in periods and counts use `tabular-nums`.

### Named Rules
- **No Kicker Rule**: the "Hello World, eu sou" line is part of the `<h1>`, not an eyebrow. No small labels above headings anywhere else.
- E-mail addresses are set in Hanken Grotesk: Bodoni's "1" reads as "l".

## Layout

One strict 12-column module (`max 1320px`, gutter `clamp(20px,5vw,72px)`) governs every room. Room heads put the title on columns 1–7 and the intro on 8–12. Projects: info on columns 1–5 (sticky at 22vh), browser window on 6–12. The corridor is 5 columns on desktop, 3 on tablet, a vertical rail on mobile. Breakpoints: 1100px, 900px, 600px.

## Elevation & Depth

Depth comes from light, not cards. Frames and labels carry long soft drop shadows (`0 18px 40px -18px`, `0 40px 80px -40px`); the primary button carries a cyan glow with an offset. Rooms get a radial cyan wash (`is-lit`) the first time they enter view.

## Shapes

Hard edges for gallery objects (frames, labels, ledger, dialogs: radius 0). Pills only for interactive controls (buttons, language switch, "Em exibição" tag). Circles for nav dots, corridor dots and the portrait medallion.

## Components

### Buttons
Primary: cyan pill, dark ink, 52px tall, glow on hover. Ghost: cyan hairline pill, white text, cyan wash on hover. Text links: white with a hairline underline, arrow nudges on hover.

### Navigation
Fixed 72px bar, transparent at top, `rgba(9,9,22,.92)` with a hairline after scrolling. Active room shows a 5px cyan dot. Tools: command palette, light switch, PT/EN pill. Mobile: full-screen list in Bodoni.

### Museum Label (signature)
White card, Bodoni title, grotesk metadata, italic technique line, slight rotation when pinned to an object.

### Work Frame (signature)
Dark frame + raised mat + image dimmed to 62% brightness; on hover/focus a cursor-following cyan spotlight (`--mx/--my`) lights it to full, and the frame leans up to 7° toward the cursor (mouse only, off under reduced motion).

### Tech Installation (Acervo)
Shelves on columns 1–5: a hairline accordion of collections (Bodoni name, tabular count, chips of hairline-bordered tags). Installation on columns 6–12: a draggable sphere of labels, one patch per collection. Hovering or opening a collection turns its patch toward the visitor, tints it cyan, dims the rest and links its items as a constellation. The back of the sphere fades into the dark. The canvas is aria-hidden; the shelves are the accessible content.

### Timeline (Trajetória)
Newest first. Each step is a row: period (tabular) with an Atual / Em andamento pill, a dot on a vertical rail, role (Bodoni), org, text and stack tags The rail fills with cyan as the visitor scrolls through it. Mobile: rail on the left.

### Skill bars
Inside each open Tecnologias area: name, a 2px hairline bar that fills to the level (staggered), percentage in tabular numerals. Levels live in LEVELS in src/data/content.js.

### Guest Book Ledger
Hairline rows, icon + key, Bodoni value, whole row clickable, arrow or copy action at the end.

## Do's and Don'ts

### Do:
- Light one thing at a time; keep everything else readable.
- Keep content visible by default; motion only adds light (lamp flicker, wash, spotlight), never hides content.
- Respect `prefers-reduced-motion` by removing travel, not life: no scroll dolly, lamp flicker, auto-cycling or bursts; typing, fades, the caret and gentle drift stay. Fall back to the static SVG piece without WebGL.

### Don't:
- Don't use equal icon+heading+text cards, gradient text, glass panels or eyebrows.
- Don't introduce new accent colors; cyan and purple are the brand.
- Don't put the personal interests (fighting, sports, games) in the main path; they live in easter eggs only.
