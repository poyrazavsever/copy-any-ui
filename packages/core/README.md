# @drapeui/core

[![npm version](https://img.shields.io/npm/v/@drapeui/core?color=1E6BF0)](https://www.npmjs.com/package/@drapeui/core) [![CI](https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml/badge.svg)](https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml) [![MIT license](https://img.shields.io/badge/license-MIT-1E6BF0)](https://github.com/poyrazavsever/drapeui/blob/main/LICENSE)

The engine behind [`drapeui`](https://www.npmjs.com/package/drapeui). It loads a `DESIGN.md`, checks it with [`@google/design.md`](https://www.npmjs.com/package/@google/design.md), and maps it to a working theme for shadcn/ui, Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap or plain CSS: colours for light and dark mode (repaired to meet WCAG contrast), corner radius, motion, fonts, a type scale and component sizes.

Most people want the CLI instead. It applies any of the 90 designs at [drapeui.com/designs](https://drapeui.com/designs):

```sh
npx drapeui apply harbor
```

Use this package when you want the theme in your own tool, build step or agent.

```sh
npm install @drapeui/core
```

```ts
import {
  loadDesign,
  mapMotion,
  mapToShadcn,
  renderMotionCss,
  renderShadcnCss,
  resolveDesign,
} from "@drapeui/core";

// A gallery name, a path to a DESIGN.md, or an https URL.
const { content } = await loadDesign("harbor");
const design = resolveDesign(content);

if (!design.valid) {
  for (const finding of design.findings) console.warn(finding.message);
}

const css = [renderShadcnCss(mapToShadcn(design.system)), renderMotionCss(mapMotion(design))].join("\n\n");
```

For another UI kit, use `renderKitCss` in place of `renderShadcnCss`. `KITS` lists them all:

```ts
import { detectDarkMode, KITS, renderKitCss } from "@drapeui/core";

const kit = "daisyui";
const theme = renderKitCss(mapToShadcn(design.system), kit, detectDarkMode(kit, yourStylesheet));
const motion = renderMotionCss(mapMotion(design), { tailwind: KITS[kit].tailwind });
```

## What's inside

| Export | What it does |
| --- | --- |
| `loadDesign` | Load a DESIGN.md from the gallery, a file or a URL |
| `resolveDesign` | Check it and resolve its tokens |
| `mapToShadcn` | Work out the colours, radius and sizes for both modes |
| `mapMotion`, `mapFonts` | Work out the motion and the fonts |
| `renderKitCss`, `renderShadcnCss`, `renderMotionCss` | Write the CSS |
| `KITS`, `detectDarkMode` | The supported kits, and how a project switches to dark |

ESM only, Node 22 or newer. The [library docs](https://drapeui.com/docs/library) go further, and see the [project README](https://github.com/poyrazavsever/drapeui#readme) for how each token is mapped.

MIT © Poyraz Avsever
