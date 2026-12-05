---
name: "VK Industries Precision Industrial System"
description: "A crisp, authoritative industrial design system for VK Industries, an ISO 9001:2015 certified manufacturer of sheet metal and pressing components, built for responsive mobile and desktop web."
---

## Overview

VK Industries is an ISO 9001:2015 certified manufacturer of precision sheet metal and pressing components based in Chengalpattu, Tamil Nadu. The digital experience serves two distinct audiences: B2B procurement engineers and industrial buyers browsing product catalogs, company credentials, and contact details across mobile and desktop; and internal administrators logging in to upload and manage product listings.

The visual language pairs **Corporate / Modern** structure with **Tactile** industrial precision—inspired directly by VK Industries' navy-on-white business card and the machined steel rings of its shop floor. High-contrast navy typography on clean, cool-white surfaces projects reliability, quality assurance, and manufacturing discipline, while tabular monospace metadata anchors part numbers, tolerances, and GSTIN/ISO credentials.

## Colors

The palette is anchored by VK Industries' signature deep industrial navy (`brand-navy: "#263B70"`), paired with cool machined off-white surfaces and slate-steel neutrals. A restrained warm bronze tertiary accent nods to brass/steel tooling and highlights certification badges without distracting from product photography.

- **Primary & Brand Teal:** `brand-navy` (`#0F4C5C`) carries the primary industrial teal identity for the VK Industries wordmark, emblem, and hover states. In light mode, `primary` (`#003441`) deepens for high-contrast interactive actions and headings on crisp white cards, while `primary-container` (`#0F4C5C`) anchors brand banners.
- **Secondary:** Warm machined copper (`#7A3E1F` with `#FDA77C` container tints) supports technical specifications, category tags, and secondary highlights.
- **Tertiary:** Warm tooling bronze (`#482700` / `#DDA975`) is reserved sparingly for quality callouts and status highlights.
- **Neutrals & Surfaces:** Cool-tinted off-whites (`#F9F9FA`, `#FFFFFF`, `#EDEEEF`) evoke clean engineering specification sheets in light mode, while deep graphite surfaces (`#111415`, `#191C1D`) support dark mode contexts.

```yaml
colors:
  brand-navy: "#0F4C5C"
  light:
    primary: "#003441"
    on-primary: "#FFFFFF"
    primary-container: "#0F4C5C"
    on-primary-container: "#87BBCE"
    secondary: "#7A3E1F"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDA77C"
    on-secondary-container: "#773A18"
    tertiary: "#482700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#623D13"
    on-tertiary-container: "#DDA975"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9F9FA"
    on-background: "#191C1D"
    surface: "#F9F9FA"
    surface-dim: "#D9DADB"
    surface-bright: "#F9F9FA"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4F5"
    surface-container: "#EDEEEF"
    surface-container-high: "#E7E8E9"
    surface-container-highest: "#E1E2E4"
    on-surface: "#191C1D"
    surface-variant: "#DCE4E7"
    on-surface-variant: "#40484B"
    outline: "#70787C"
    outline-variant: "#C0C8CB"
    inverse-surface: "#2E3132"
    inverse-on-surface: "#F0F1F2"
    inverse-primary: "#9ACEE1"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#9ACEE1"
    on-primary: "#003542"
    primary-container: "#0F4C5C"
    on-primary-container: "#87BBCE"
    secondary: "#FFB693"
    on-secondary: "#552001"
    secondary-container: "#753816"
    on-secondary-container: "#FAA479"
    tertiary: "#F3BC87"
    on-tertiary: "#492901"
    tertiary-container: "#623D13"
    on-tertiary-container: "#DDA975"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111415"
    on-background: "#E1E2E4"
    surface: "#111415"
    surface-dim: "#111415"
    surface-bright: "#37393B"
    surface-container-lowest: "#0C0F10"
    surface-container-low: "#191C1D"
    surface-container: "#1D2021"
    surface-container-high: "#282A2B"
    surface-container-highest: "#333536"
    on-surface: "#E1E2E4"
    surface-variant: "#40484B"
    on-surface-variant: "#C0C8CB"
    outline: "#8A9295"
    outline-variant: "#40484B"
    inverse-surface: "#E1E2E4"
    inverse-on-surface: "#2E3132"
    inverse-primary: "#306576"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Typography balances engineered authority with high legibility across technical spec sheets, product catalogs, and mobile forms:

- **Archivo** (Display & Headlines): A sturdy, grotesque sans-serif with tight letterforms that echoes the bold, condensed industrial wordmark on the VK Industries business card.
- **Recursive** (Body & UI): A highly legible humanist sans-serif designed for clear scanning of product descriptions, about-us narratives, and admin upload forms on both mobile and desktop screens.
- **Source Code Pro** (Monospace): Used for part numbers, sheet metal thicknesses, tolerances, GSTIN (`33AXNPP6256F1Z7`), phone numbers, and ISO 9001:2015 certification codes.

Every level above `32px` includes a `-mobile` counterpart so responsive Next.js layouts scale cleanly down to 390px viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Archivo"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 54px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Archivo"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  display-md:
    fontFamily: "Archivo"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Archivo"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Archivo"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Archivo"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Archivo"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Recursive"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Recursive"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Recursive"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
```

## Layout & Spacing

The layout uses a responsive **12-column Fixed-Max-Width Grid** (`1280px` max container) on desktop web and a **4-column Fluid Grid** on mobile (`390px`), built on an **8px base unit** (with a `4px` micro-step for tight badge and table-cell alignment).

- **Breakpoints:**
  - `sm` (`640px`): Single-column stacked cards, collapsible mobile navigation drawer, full-width form controls.
  - `md` (`768px`): 2-column product catalog grid, side-by-side contact/address blocks.
  - `lg` (`1024px`): 3-to-4-column product grid, persistent top navigation bar, split-pane admin product upload layout.
- **Density:** Public catalog and marketing pages use comfortable section spacing (`48px` vertical rhythm) for effortless scanning; admin product management and specification tables tighten internal cell padding (`8px`–`12px`) to keep part inventories scannable.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **crisp low-contrast outlines** (`1px solid` using `outline-variant`) and **subtle tonal layering** (`surface-container-lowest` `#FFFFFF` cards resting on `surface` `#FAF8FE` or `surface-container-low` `#F5F3F8`), mirroring the tactile contrast of a white specification card on a machined workbench.

Drop shadows are intentionally restrained: standard cards and form inputs remain flat with crisp `1px` borders, while only transient overlays (dropdowns, admin upload modals, sticky mobile drawers) use a tight, low-opacity navy-tinted shadow (`0 8px 24px rgba(12, 36, 89, 0.08)`).

## Shapes

The shape language reflects **precision-stamped sheet metal**: clean, intentional, slightly chamfered corners rather than overly soft pill shapes.

- `sm` (`2px`): Spec badges, ISO certification tags, and compact table chips.
- `DEFAULT` (`4px`): Form inputs, search fields, and admin upload dropzones.
- `md` (`6px`): Primary and secondary action buttons.
- `lg` (`8px`): Product cards, contact info panels, and login containers.
- `xl` (`12px`): Hero feature frames and modal dialogs.
- `full` (`9999px`): Status indicator dots and circular icon buttons only.

```yaml
rounded:
  sm: 2px
  DEFAULT: 4px
  md: 6px
  lg: 8px
  xl: 12px
  full: 9999px
```

## Motion & Micro-interaction

Motion is **crisp, mechanical, and understated**—like a calibrated press brake snapping cleanly into position.

- **What moves:** Button hover/active states, card border highlights, mobile navigation drawers, and product upload progress indicators. Product spec tables and static engineering data never animate.
- **Duration rhythm:** Local state changes (button presses, input focus rings) land within `100ms`; surface entrances (mobile menu, upload modal) take `200ms` with a firm deceleration curve; exits clear in `150ms`.
- **Restraint:** Honour `prefers-reduced-motion`. Animate only `transform`, `opacity`, and `border-color`/`background-color` transitions—never layout-triggering properties.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, factual, and dependable. Speak like an experienced manufacturing partner—clear about capabilities, tolerances, and turnaround, with zero marketing fluff.
- **Capitalisation:** Title Case for primary navigation and section headings ("Sheet Metal & Pressing Components", "About Us"); Sentence case for form labels, helper text, and admin upload instructions.
- **Terminology:** Consistently use **"Components"** (not "Items" or "Goods") for manufactured parts, **"Request Quote"** (not "Buy Now" or "Submit"), and **"Upload Product"** in the admin portal.
- **Button & action labels:** Verb-led and outcome-specific ("Browse Components", "Upload Product", "Sign In to Admin", "Send Inquiry").
- **Empty, loading, and error states:** Always state what happened and the next step (e.g., *"No components match this material filter. Clear filters to view all parts."* or *"Upload failed: image must be JPG or PNG under 5 MB."*).
- **Numbers, dates, and units:** Use metric units (`mm`, `kg`, `gauge`) for dimensions, tabular monospace for GSTIN (`33AXNPP6256F1Z7`), ISO standard (`ISO 9001:2015`), and `+91` formatted phone numbers (`+91 95514 41115`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
