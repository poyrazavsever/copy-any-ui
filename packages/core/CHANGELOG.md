# @drapeui/core

## 1.0.1

### Patch Changes

- 5ca57a0: Keep only the npm and MIT badges on the npm pages.

## 1.0.0

### Major Changes

- b42f772: drapeui works beyond shadcn/ui. It now dresses Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap and plain CSS projects too, and finds the kit from your project. `--for` chooses the kit yourself, `--css` the stylesheet, and `--dark` how dark mode switches. In `@drapeui/core`, `renderKitCss`, `KITS` and `detectDarkMode` do the same.
  
  This is 1.0.0: the commands, options and the exports of `@drapeui/core` are stable from here on. Nothing changes for shadcn/ui projects.

### Patch Changes

- 5bd5ec3: Include the base motion token’s delay in staggered entrance animations and keep the delay at zero for reduced motion.
- 25df229: New npm pages: what a run looks like, a table of the supported UI kits, block previews and every command and option.

## 0.1.3

### Patch Changes

- e116c27: Refresh the npm pages for the gallery's 90 designs.
- b7a4e61: Three fixes for hand-written designs. A field border of 3:1 or stronger is kept, and `hairline-strong-dark` sets it in dark mode. Words a design turns down, such as "never bounce", no longer choose its motion. Quiet dark surfaces follow the design's own dark background when the light ones have a clashing colour.
- f89cc4a: Refresh the npm pages for the gallery's 70 designs.

## 0.1.2

### Patch Changes

- 06a44cb: Refresh the npm pages: a new gallery reel, the 50 designs, the motion lab and the docs at drapeui.com.

## 0.1.1

### Patch Changes

- 14061e7: Add a README to `@drapeui/core` with an example of using it from code, and give both packages keywords, a homepage and an issues link so they show up properly on npm.

## 0.1.0

### Minor Changes

- 9a0521f: Read designs from awesome-design-md directly: `drapeui apply awesome/linear.app`. drapeui now fixes harmless DESIGN.md slips before reading a file (a unitless `0` for a length, an unquoted description with a colon in it) and lists them in the report, so 123 of the collection's 134 designs apply as they are.
- 78f57b9: Apply component tokens to shadcn/ui components. Buttons, inputs, cards and badges take the design's height, padding, corners and button type, plus `shadow`, `borderWidth` and `borderColor` (drapeui extensions). Rules target shadcn's `data-slot` attributes, so the user's component files stay untouched. Every button size scales with the design's height, read from the project's own `button.tsx`. `apply` lists the changes in its summary.
- 4ab2f26: Add font mapping: read body, heading and code fonts from a DESIGN.md, use them when they're openly licensed, otherwise pick a close open stand-in from a catalogue of 2,300 Fontsource fonts, and render self-hosted Fontsource or Google Fonts imports plus the Tailwind v4 `--font-*` theme.
- c504b0d: Load a DESIGN.md from a file, an https URL or the gallery, and resolve it with `@google/design.md` into typed tokens and lint findings.
- fe25fd6: Add the motion layer: map a DESIGN.md's `motion` tokens, pick a calm, lively or springy preset from the design's own description when tokens are missing, and render Tailwind v4 transition defaults, `--dui-*` variables, `drape-hover` / `drape-press` / `drape-enter` utilities and a reduced-motion block. Springs are real damped springs sampled into CSS `linear()`.
- 717b682: A design can now choose its own primary, primary text and error colours for the other mode with `primary-dark`, `on-primary-dark` and `error-dark` (or `-light` for dark designs). The ring, the first chart colour and the sidebar follow that primary.
- 2dc656a: Map a DESIGN.md onto shadcn/ui theme variables for light and dark mode, with WCAG AA contrast repair, radius mapping and `globals.css` output. Files whose token block can't be read now fail validation instead of resolving to an empty design.
- 2f82224: Map typography tokens onto Tailwind's text scale. Body text sets `text-base`, a label sets `text-sm`, and each heading token sets the step nearest its size. Bigger steps take the heading's weight, line height and letter spacing, so titles and big numbers share the design's character. `apply` writes it and lists it in the summary.

### Patch Changes

- c165f2d: `borderColor` also takes a theme variable such as `var(--border)`, so outlines follow light and dark mode.
- f5e7302: The design's fonts now win over `next/font`, which sets `--font-sans` with a class on `<html>`. Before, Next.js projects kept their body font and only headings changed.
- d6453fe: Always load the 400, 500 and 600 weights for body and code fonts, which shadcn/ui uses, so browsers don't fake bold text.
