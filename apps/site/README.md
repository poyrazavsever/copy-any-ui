# drapeui.com

The website: a landing page with a live design switcher, the design gallery and a getting-started page. Next.js, shadcn/ui and Tailwind v4, like the apps drapeui is for.

```sh
pnpm --filter @drapeui/core build
pnpm --filter @drapeui/site dev      # http://localhost:3100
```

## How every design is live on one page

`scripts/build-designs.mjs` runs before `dev` and `build`. It reads every `designs/<name>/DESIGN.md` with `@drapeui/core`, the same code `drapeui apply` runs, and writes:

- `app/designs.generated.css`: each design's colours, radius, fonts, motion, type scale and component rules, scoped to `[data-design="<name>"]` instead of `:root`. Add `.dark` (or `.light`) next to it to pick the mode.
- `lib/designs.generated.json`: names, descriptions, fonts, motion and colours for the pages.

Both files are generated, so they aren't committed. A new folder in `designs/` shows up on the site on the next build, with no other change. Its fonts need their Fontsource package in `package.json`; the generator's `@import` lines name them.

## Deploying

Any host that runs Next.js 16 works. On Vercel, set the project's root directory to `apps/site`; the install and build commands are detected from the pnpm workspace.
