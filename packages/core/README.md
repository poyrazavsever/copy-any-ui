# @drapeui/core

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

ESM only, Node 22 or newer. See the [project README](https://github.com/poyrazavsever/drapeui#readme) for how each token is mapped.

MIT © Poyraz Avsever
