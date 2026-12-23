<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/logo-stacked-dark.svg">
    <img alt="drapeui" src="assets/brand/logo-stacked-light.svg" height="160">
  </picture>
</p>

<h3 align="center">Drape any design over your app. It just fits.</h3>

<p align="center">
  <a href="https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://www.npmjs.com/package/drapeui"><img alt="npm" src="https://img.shields.io/npm/v/drapeui?color=1E6BF0"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1E6BF0"></a>
  <a href="https://github.com/poyrazavsever/drapeui/labels/good%20first%20issue"><img alt="Good first issues" src="https://img.shields.io/github/issues/poyrazavsever/drapeui/good%20first%20issue?label=good%20first%20issues&color=5CDFD5"></a>
</p>

<p align="center">
  <img alt="Previews from the drapeui gallery wiping one into the next: Kern, Cassette, Splitflap, Gouache, Voltage, Joinery, Dispatch and Tally, each with its npx drapeui apply command" src="assets/demo/gallery.gif" width="960">
  <br>
  <sub>Eight of the 90 themes, each one command away. <a href="assets/demo/gallery.mp4">Watch in full quality</a></sub>
</p>

<p align="center">
  <a href="https://drapeui.com/designs"><b>Gallery</b></a> ·
  <a href="https://drapeui.com/motion"><b>Motion lab</b></a> ·
  <a href="https://drapeui.com/docs"><b>Docs</b></a> ·
  <a href="https://www.npmjs.com/package/drapeui"><b>npm</b></a>
</p>

Found a design you love? drapeui reads its `DESIGN.md` and dresses your shadcn/ui app in it: colours for light and dark mode, corner radius, motion and fonts. One command, and your app looks the part.

```sh
npx drapeui apply kern
```

- **90 themes** to start from, each shown live in light and dark at [drapeui.com/designs](https://drapeui.com/designs).
- **Any DESIGN.md** works too: your own file, a link, or one of 130+ from awesome-design-md.
- **110 motion recipes** your coding agent can copy, tuned to the design, with over 250 live demos at [drapeui.com/motion](https://drapeui.com/motion).
- **130 website blocks:** 30 landing pages, 20 heroes and 80 sections, each with a motion of its own. Copy one in with `npx drapeui add law`.
- **Contrast checked** in both modes, and **undo** is one command away.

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

## Add a block

30 landing pages, 20 hero sections and 80 website sections are live at [drapeui.com/designs](https://drapeui.com/designs). Copy one into a Next.js project, pictures included:

```sh
npx drapeui add law          # a whole landing page
npx drapeui add globe faq    # a few sections
npx drapeui add --list       # see every block
```

<table>
  <tr>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/dentist"><img alt="Dentist" src="assets/blocks/dentist.webp"></a><br><sub><b>Dentist</b> · <code>npx drapeui add dentist</code></sub></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/realestate"><img alt="Estate agent" src="assets/blocks/realestate.webp"></a><br><sub><b>Estate agent</b> · <code>npx drapeui add realestate</code></sub></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/devtool"><img alt="Dev tool" src="assets/blocks/devtool.webp"></a><br><sub><b>Dev tool</b> · <code>npx drapeui add devtool</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/bakery"><img alt="Bakery" src="assets/blocks/bakery.webp"></a><br><sub><b>Bakery</b> · <code>npx drapeui add bakery</code></sub></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/law"><img alt="Law office" src="assets/blocks/law.webp"></a><br><sub><b>Law office</b> · <code>npx drapeui add law</code></sub></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/festival"><img alt="Festival" src="assets/blocks/festival.webp"></a><br><sub><b>Festival</b> · <code>npx drapeui add festival</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/florist"><img alt="Florist" src="assets/blocks/florist.webp"></a><br><sub><b>Florist</b> · <code>npx drapeui add florist</code></sub></td>
    <td width="33%"><a href="https://drapeui.com/blocks/heroes/ascii-horizon"><img alt="ASCII horizon" src="assets/blocks/ascii-horizon.webp"></a><br><sub><b>ASCII horizon</b> · <code>npx drapeui add ascii-horizon</code></sub></td>
    <td width="33%"><a href="https://drapeui.com/blocks/sections/globe"><img alt="Dotted globe" src="assets/blocks/globe.webp"></a><br><sub><b>Dotted globe</b> · <code>npx drapeui add globe</code></sub></td>
  </tr>
</table>

The code lands in `components/blocks/<name>/` and is yours to change. The pictures are free for commercial use; [see where each one comes from](https://drapeui.com/docs/image-credits). The shadcn CLI works too: `npx shadcn@latest add https://drapeui.com/r/law.json`.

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

[`designs/`](designs) holds 90 ready-to-use designs, one `DESIGN.md` each. Every one has motion tokens, passes contrast checks and is MIT licensed. Each comes with a live preview of its own at [drapeui.com/designs](https://drapeui.com/designs), built like a real product: a hero, a pricing page, a checkout, a dashboard. A few to start with:

| Design | Look |
| --- | --- |
| [`kern`](https://drapeui.com/designs/kern) | Type-tool hero: fine pixel grid, white grotesk, thin red guide lines, mono readouts |
| [`bezier`](https://drapeui.com/designs/bezier) | Vector-tool 404: white paper, pale grey fills, anchors and handles left showing |
| [`cassette`](https://drapeui.com/designs/cassette) | Warm cream-and-orange music section, a drawn cassette with spinning reels |
| [`chime`](https://drapeui.com/designs/chime) | Calm dev-tool notices: compact white toasts, dot-matrix progress glyphs |
| [`chorus`](https://drapeui.com/designs/chorus) | Customer stories on pale stone: greyscale portraits, one tangerine highlight |
| [`dispatch`](https://drapeui.com/designs/dispatch) | Editorial journal in black and white: heavy condensed caps, tall cover cards |
| [`fernleaf`](https://drapeui.com/designs/fernleaf) | A plain settings window over fern fronds, coral for the app's own touches |
| [`gouache`](https://drapeui.com/designs/gouache) | A painted seaside behind frosted paper: cream, deep sea blue, soft serif |
| [`joinery`](https://drapeui.com/designs/joinery) | Gallery-white furniture store: geometric sans, pale spec sheet, one black button |
| [`parcel`](https://drapeui.com/designs/parcel) | Warm waitlist page: tight grotesk, kraft cardboard boxes, springy |
| [`orbit`](https://drapeui.com/designs/orbit) | White studio hero: restrained grotesk, a spiral of photo thumbnails |
| [`ribbon`](https://drapeui.com/designs/ribbon) | Hushed writing app: warm white, light serif headline, a typewriter |
| [`splitflap`](https://drapeui.com/designs/splitflap) | Departure board at midnight: white dot-matrix characters, one amber row |
| [`strata`](https://drapeui.com/designs/strata) | Infrastructure story wall: square solid-colour cards, letters drawn in thin lines |
| [`tally`](https://drapeui.com/designs/tally) | Invoice in cool paper greys: chunky date block, sharp mono numerals, a red stamp |
| [`voltage`](https://drapeui.com/designs/voltage) | Near-black chart showcase with one electric lime: bars, funnels and radars |
| [`viaduct`](https://drapeui.com/designs/viaduct) | Engraved footer: warm paper, sepia ink, old-style serif, a stone viaduct |

Apply any of them by name, or add your own: see [Add a design](CONTRIBUTING.md).

## The motion lab

[drapeui.com/motion](https://drapeui.com/motion) shows over 250 motion demos in 20 topics, each one opening in place so you can try it:

- **Components:** buttons, cards, accordions, dropdowns and menus, popups and popovers, sliders and carousels, tables
- **Feedback:** loaders, loading and empty states, progress, animated icons
- **Content:** text effects, infographics, backgrounds, cursors
- **Page:** scroll, entrance, hover, page transitions, and the same recipe in calm, lively and springy

Every demo reads your design's motion tokens, respects reduced motion and stays inside its own box on a phone.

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

**Motion recipes.** A second skill, [`skills/drapeui-motion`](skills/drapeui-motion), is a cookbook of 110 effects: objects to turn and take apart, text reveals, counters, magnetic and shimmering buttons, tilting and spotlight cards, scroll reveals, parallax, aurora and grain backgrounds. Your agent copies the component and tunes it to your design, so it feels calm, lively or springy to match. See them live in the [motion lab](https://drapeui.com/motion). It installs with the plugin, or with `npx skills add poyrazavsever/drapeui`.

**Brand first.** [`skills/drapeui-brand`](skills/drapeui-brand) settles the brand with you before any page is designed: brief, references, character, colour, typography, wordmark, pictures and one interactive idea, one step at a time. It asks which image tool you already have (Higgsfield, ChatGPT, fal.ai, Google or your own photos) and spends nothing without your yes. It ends in a `BRAND.md` and a `DESIGN.md` that every later page follows.

**Art direction.** Another skill, [`skills/drapeui-direct`](skills/drapeui-direct), gives your agent an art director's judgement. Ask it to "make this premium", "make it less generic" or "make it feel like Stripe", and it reads your page, turns the request into a direction (which hero, which kind of proof, how features are shown, what moves and what doesn't) with a reason and a real-world reference for each choice, then builds it on your drapeui design. It's a catalogue of section variants, component treatments and reference sites, not a component library.

**[`llms.txt`](llms.txt).** A short, current map of the project for language models.

## Commands

| Command                    | What it does                                                        |
| -------------------------- | ------------------------------------------------------------------- |
| `drapeui apply <design>`   | Apply a gallery design, file or URL                                 |
| `--dry-run`                | Show the change without writing it                                  |
| `--explain`                | Say where every value came from and what was adjusted               |
| `--fonts <loader>`         | `fontsource` (the default), `google` or `none`                      |
| `--no-install`             | Print the font install command instead of running it                |
| `drapeui add <block>`      | Copy a landing page, hero or section into your project              |
| `drapeui undo`             | Restore the stylesheet from before the last apply                   |
| `drapeui lint <design>`    | Check a DESIGN.md                                                   |

drapeui works with shadcn/ui projects on Tailwind CSS v4 and Node.js 22 or newer. Every command and option is explained in the [docs](https://drapeui.com/docs).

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
