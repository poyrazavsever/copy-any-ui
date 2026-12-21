# @drapeui/core

The engine behind [`drapeui`](https://www.npmjs.com/package/drapeui). It loads a `DESIGN.md`, checks it with [`@google/design.md`](https://www.npmjs.com/package/@google/design.md), and maps it to a working shadcn/ui + Tailwind v4 theme: colours for light and dark mode (repaired to meet WCAG contrast), corner radius, motion, fonts, a type scale and component sizes.

Most people want the CLI instead. It applies any of the 70 designs at [drapeui.com/designs](https://drapeui.com/designs):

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

ESM only, Node 22 or newer. See the [project README](https://github.com/poyrazavsever/drapeui#readme) for how each token is mapped.

MIT © drapeui contributors
