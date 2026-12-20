<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-stacked-dark.svg">
    <img alt="drapeui" src="assets/brand/logo-stacked-light.svg" height="160">
  </picture>
</p>

<h3 align="center">Drape any design over your app. It just fits.</h3>

<p align="center">
  <a href="https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1E6BF0"></a>
  <a href="https://github.com/poyrazavsever/drapeui/labels/good%20first%20issue"><img alt="Good first issues" src="https://img.shields.io/github/issues/poyrazavsever/drapeui/good%20first%20issue?label=good%20first%20issues&color=5CDFD5"></a>
</p>

<p align="center">
  <img alt="A stock shadcn/ui landing page on the left, the same page after npx drapeui apply citrus on the right, then wiping through Dusk, Paper, Terminal, Sorbet and Nightshift" src="assets/demo/before-after.gif" width="960">
  <br>
  <sub>Same app, same components, one command each. <a href="assets/demo/before-after.mp4">Watch in full quality</a></sub>
</p>

Found a design you love? drapeui reads its `DESIGN.md` and dresses your shadcn/ui app in it: colours for light and dark mode, corner radius, motion and fonts. One command, and your app looks the part.

```sh
npx drapeui apply harbor
```

> [!NOTE]
> drapeui is heading for its first release, and the `drapeui` package isn't on npm yet. Until it is, run the CLI from a clone: `pnpm install && pnpm build`, then `node packages/cli/dist/cli.mjs apply harbor`. Follow [the v0.1 roadmap](https://github.com/poyrazavsever/drapeui/issues/36) to see what's left, or pick something up.

## Apply a design

Point drapeui at a gallery design, a file or a link:

```sh
npx drapeui apply harbor                                  # from the gallery
npx drapeui apply ./DESIGN.md                             # your own file
npx drapeui apply https://example.com/brand/DESIGN.md     # any public file
npx drapeui apply awesome/linear.app                      # from awesome-design-md
```

drapeui finds your stylesheet through `components.json`, writes the theme into one clearly marked block, and installs the fonts it needs. Your components stay as they are. They just start wearing the design.

Not sure yet? Look first, and step back any time:

```sh
npx drapeui apply harbor --dry-run    # show the diff, change nothing
npx drapeui undo                      # restore the previous stylesheet
```

## What changes

**Colours, in both modes.** Every shadcn/ui colour variable (`--background`, `--primary`, `--muted-foreground`, `--border`, `--ring`, the chart and sidebar colours…) is set for light and dark mode.

- When the design names a colour for a role, drapeui uses it.
- When it doesn't, drapeui derives one from the design's own palette.
- The other mode is built from the design too, using its own dark or light tokens when it has them.

**Contrast you can count on.** Text pairs meet WCAG AA (4.5:1), and focus rings and chart colours reach 3:1. When a pair falls short, drapeui shifts only its lightness, keeping the hue, and tells you what it changed.

**Shape.** The corner radius comes from the design's buttons or `rounded` scale, fitted to shadcn's radius steps.

**Motion.** Hovers, presses and entrances move at the design's pace.

- drapeui uses the design's motion tokens when it has them.
- Otherwise it picks a **calm**, **lively** or **springy** feel from how the design describes itself.
- Springs are real damped springs written as CSS `linear()`.
- Tailwind's default transition timing is retuned, so the transitions you already have pick it up.
- Three utilities, `drape-hover`, `drape-press` and `drape-enter`, add more motion where you want it.
- Reduced-motion settings are respected.

**Fonts.** Openly licensed fonts are used as they are. Proprietary ones get a close open stand-in, such as Söhne → Inter, Circular → DM Sans or Canela → Fraunces, chosen from 2,300 fonts on [Fontsource](https://fontsource.org). Fonts are self-hosted through npm by default, or loaded from Google Fonts if you prefer.

## How a design becomes a theme

| In your DESIGN.md                            | In your app                                      |
| -------------------------------------------- | ------------------------------------------------ |
| `canvas`, `background`                       | `--background`                                   |
| `ink`, `foreground`, `text`                  | `--foreground`, `--card-foreground`, …           |
| `primary`, `on-primary`                      | `--primary`, `--primary-foreground`              |
| `surface-soft`, `canvas-soft`                | `--secondary`, `--muted`, `--accent`             |
| `ink-muted`, `muted`                         | `--muted-foreground`                             |
| `hairline`, `border`                         | `--border`, `--input`                            |
| `error`, `danger`                            | `--destructive`                                  |
| `rounded.md`, `button-primary.rounded`       | `--radius`                                       |
| `motion.*`                                   | transition defaults, `--dui-*`, `drape-*` utilities |
| `typography.*.fontFamily`                    | `--font-sans`, `--font-heading`, `--font-mono`   |

drapeui reads the [DESIGN.md format](https://github.com/google-labs-code/design.md) from Google Labs and validates files with its reference linter, so any spec-compliant file works.

## Check a design

```sh
npx drapeui lint ./DESIGN.md
```

`lint` lists errors, warnings and contrast problems, and exits with 1 when the file can't be applied. It works well in CI for teams that keep their own `DESIGN.md`.

## Designs from awesome-design-md

drapeui reads [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) directly: 130+ DESIGN.md files inspired by brands like Linear, Stripe, Vercel, Notion and Airbnb. Name the folder after `awesome/`:

```sh
npx drapeui apply awesome/stripe
```

Over 9 in 10 of them apply as they are. drapeui quietly fixes harmless slips, such as `letterSpacing: 0` without a unit, and says what it fixed.

## The gallery

[`designs/`](designs) holds ready-to-use designs, one `DESIGN.md` each. Every one has motion tokens, passes contrast checks and is MIT licensed. Apply any of them by name, or add your own: see [Add a design](CONTRIBUTING.md).

## With your coding agent

The drapeui [Agent Skill](skills/drapeui) teaches your agent when to reach for drapeui, to start with a dry run, how to read the report, and how to write a DESIGN.md from a description. Ask it to "make this app look like Citrus" or "give it a calm editorial feel", and it knows what to do.

**Claude Code**

```
/plugin install drapeui --marketplace poyrazavsever/drapeui
```

On older versions, add the marketplace first: `/plugin marketplace add poyrazavsever/drapeui`, then `/plugin install drapeui@drapeui`.

**Other agents** (Codex, Cursor, Gemini CLI, GitHub Copilot and anything that reads [Agent Skills](https://agentskills.io))

```sh
npx skills add poyrazavsever/drapeui
```

Or copy [`skills/drapeui`](skills/drapeui) into your project's `.agents/skills/` (or `.claude/skills/`) folder.

**Motion guides.** [`guides/`](guides) explains which motion patterns work, when, and what each costs, with every pattern tested in Chromium, Firefox and WebKit. So far: [scroll](guides/scroll.md), [entrance](guides/entrance.md) and [hover](guides/hover.md).

**Motion recipes.** A second skill, [`skills/drapeui-motion`](skills/drapeui-motion), is a cookbook of 105 effects: text reveals, counters, magnetic and shimmering buttons, tilting and spotlight cards, scroll reveals, parallax, aurora and grain backgrounds. Your agent copies the component and tunes it to your design, so it feels calm, lively or springy to match. See them live on the showcase app's `/motion` page. It installs with the plugin, or with `npx skills add poyrazavsever/drapeui`.

**Art direction.** A third skill, [`skills/drapeui-direct`](skills/drapeui-direct), gives your agent an art director's judgement. Ask it to "make this premium", "make it less generic" or "make it feel like Stripe", and it reads your page, turns the request into a direction (which hero, which kind of proof, how features are shown, what moves and what doesn't) with a reason and a real-world reference for each choice, then builds it on your drapeui design. It's a catalogue of section variants, component treatments and reference sites, not a component library.

**[`llms.txt`](llms.txt).** A short, current map of the project for language models.

## Commands

| Command                    | What it does                                                        |
| -------------------------- | ------------------------------------------------------------------- |
| `drapeui apply <design>`   | Apply a gallery design, file or URL                                 |
| `--dry-run`                | Show the change without writing it                                  |
| `--explain`                | Say where every value came from and what was adjusted               |
| `--fonts <loader>`         | `fontsource` (the default), `google` or `none`                      |
| `--no-install`             | Print the font install command instead of running it                |
| `drapeui undo`             | Restore the stylesheet from before the last apply                   |
| `drapeui lint <design>`    | Check a DESIGN.md                                                   |

drapeui works with shadcn/ui projects on Tailwind CSS v4 and Node.js 22 or newer.

## Use the library

Everything the CLI does is available from [`@drapeui/core`](packages/core):

```ts
import { loadDesign, mapFonts, mapMotion, mapToShadcn, renderShadcnCss, resolveDesign } from "@drapeui/core";

const { content } = await loadDesign("harbor");
const design = resolveDesign(content);
const css = renderShadcnCss(mapToShadcn(design.system));
```

## Contributing

We'd love your help, and you don't have to write code to give it. Pick a [`good first issue`](https://github.com/poyrazavsever/drapeui/labels/good%20first%20issue), add a design to the gallery, or say hi in [Discussions](https://github.com/poyrazavsever/drapeui/discussions). The [contributing guide](CONTRIBUTING.md) gets you from clone to pull request.

## License

[MIT](LICENSE) © drapeui contributors
