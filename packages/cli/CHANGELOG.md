# drapeui

## 1.0.1

### Patch Changes

- 5ca57a0: Keep only the npm and MIT badges on the npm pages.
- Updated dependencies [5ca57a0]
  - @drapeui/core@1.0.1

## 1.0.0

### Major Changes

- b42f772: drapeui works beyond shadcn/ui. It now dresses Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap and plain CSS projects too, and finds the kit from your project. `--for` chooses the kit yourself, `--css` the stylesheet, and `--dark` how dark mode switches. In `@drapeui/core`, `renderKitCss`, `KITS` and `detectDarkMode` do the same.
  
  This is 1.0.0: the commands, options and the exports of `@drapeui/core` are stable from here on. Nothing changes for shadcn/ui projects.

### Minor Changes

- 8c4cfdb: Add `drapeui add <block>`: copy a landing page, hero or section from drapeui.com into your project, code and pictures included. `drapeui add --list` shows every block.

### Patch Changes

- 25df229: New npm pages: what a run looks like, a table of the supported UI kits, block previews and every command and option.
- Updated dependencies [b42f772]
- Updated dependencies [5bd5ec3]
- Updated dependencies [25df229]
  - @drapeui/core@1.0.0

## 0.1.3

### Patch Changes

- e116c27: Refresh the npm pages for the gallery's 90 designs.
- b7a4e61: Three fixes for hand-written designs. A field border of 3:1 or stronger is kept, and `hairline-strong-dark` sets it in dark mode. Words a design turns down, such as "never bounce", no longer choose its motion. Quiet dark surfaces follow the design's own dark background when the light ones have a clashing colour.
- f89cc4a: Refresh the npm pages for the gallery's 70 designs.
- Updated dependencies [e116c27]
- Updated dependencies [b7a4e61]
- Updated dependencies [f89cc4a]
  - @drapeui/core@0.1.3

## 0.1.2

### Patch Changes

- 06a44cb: Refresh the npm pages: a new gallery reel, the 50 designs, the motion lab and the docs at drapeui.com.
- Updated dependencies [06a44cb]
  - @drapeui/core@0.1.2

## 0.1.1

### Patch Changes

- 14061e7: Add a README to `@drapeui/core` with an example of using it from code, and give both packages keywords, a homepage and an issues link so they show up properly on npm.
- Updated dependencies [14061e7]
  - @drapeui/core@0.1.1

## 0.1.0

### Minor Changes

- d6453fe: Add the `drapeui` CLI with `apply`: load a design, check it, find the project's Tailwind v4 stylesheet through `components.json`, and write the theme, motion and fonts into a marked region that replaces shadcn's theme values and is replaced again on the next run.
- 56bfbfa: `apply --dry-run` prints the same report as a real apply, so you (or your agent) can see contrast adjustments, fonts and parts before anything is written. The report now names the colours that were adjusted for contrast.
- 093a5c8: Add `drapeui apply --dry-run`, which prints a coloured diff of what would change and writes nothing, and `drapeui undo`, which restores the stylesheet from the backup `apply` now takes in `.drapeui/` before every change. `drapeui undo --list` shows the history, and the first `apply` offers to add `.drapeui/` to `.gitignore`.
- a9f1080: Add `drapeui lint`, `apply --explain` and font installs. `lint` lists a DESIGN.md's errors, warnings and notes and exits with 1 when it can't be applied. `--explain` says where every colour, radius, motion value and font came from. `apply` now installs the font packages with the project's own package manager (pnpm, yarn, bun or npm); `--no-install` prints the command instead.
- 9a0521f: Read designs from awesome-design-md directly: `drapeui apply awesome/linear.app`. drapeui now fixes harmless DESIGN.md slips before reading a file (a unitless `0` for a length, an unquoted description with a colon in it) and lists them in the report, so 123 of the collection's 134 designs apply as they are.
- 78f57b9: Apply component tokens to shadcn/ui components. Buttons, inputs, cards and badges take the design's height, padding, corners and button type, plus `shadow`, `borderWidth` and `borderColor` (drapeui extensions). Rules target shadcn's `data-slot` attributes, so the user's component files stay untouched. Every button size scales with the design's height, read from the project's own `button.tsx`. `apply` lists the changes in its summary.
- 2f82224: Map typography tokens onto Tailwind's text scale. Body text sets `text-base`, a label sets `text-sm`, and each heading token sets the step nearest its size. Bigger steps take the heading's weight, line height and letter spacing, so titles and big numbers share the design's character. `apply` writes it and lists it in the summary.

### Patch Changes

- Updated dependencies [9a0521f]
- Updated dependencies [c165f2d]
- Updated dependencies [78f57b9]
- Updated dependencies [f5e7302]
- Updated dependencies [4ab2f26]
- Updated dependencies [c504b0d]
- Updated dependencies [fe25fd6]
- Updated dependencies [717b682]
- Updated dependencies [2dc656a]
- Updated dependencies [2f82224]
- Updated dependencies [d6453fe]
  - @drapeui/core@0.1.0
