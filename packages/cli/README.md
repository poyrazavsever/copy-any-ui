<p align="center">
  <a href="https://drapeui.com"><img alt="drapeui" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/brand/logo-stacked-light.svg" height="140"></a>
</p>

<h3 align="center">Drape any design over your app. It just fits.</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/drapeui"><img alt="npm version" src="https://img.shields.io/npm/v/drapeui?color=1E6BF0"></a>
  <a href="https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/poyrazavsever/drapeui/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/poyrazavsever/drapeui/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1E6BF0"></a>
</p>

<p align="center">
  <a href="https://drapeui.com/designs"><b>Gallery</b></a> ·
  <a href="https://drapeui.com/motion"><b>Motion lab</b></a> ·
  <a href="https://drapeui.com/docs"><b>Docs</b></a> ·
  <a href="https://github.com/poyrazavsever/drapeui"><b>GitHub</b></a>
</p>

<p align="center">
  <a href="https://drapeui.com/designs"><img alt="Previews from the drapeui gallery wiping one into the next: Kern, Cassette, Splitflap, Gouache, Voltage, Joinery, Dispatch and Tally" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/demo/gallery.gif" width="960"></a>
</p>

One command gives your app a new look: colours for light and dark mode, corner radius, motion and fonts. drapeui reads them from a [`DESIGN.md`](https://github.com/google-labs-code/design.md) and writes them into the variables your UI kit already uses. Your components stay as they are.

## Quick start

Run this in your project. There is nothing to install or set up first:

```sh
npx drapeui apply kern
```

```
✓ Draped Kern over src/app.css
  For      daisyUI
  Colours  light and dark · radius 0.25rem · 5 adjusted for contrast
  Motion   calm (the design describes itself as "precise")
  Fonts    Geist · code Geist Mono · self-hosted
  Type     body 15px · headings 500, -0.045em
```

Look before you apply, and step back any time:

```sh
npx drapeui apply kern --dry-run    # show the diff, change nothing
npx drapeui undo                    # put the previous stylesheet back
```

## Pick a design

```sh
npx drapeui apply kern               # one of 90 in the gallery
npx drapeui apply ./DESIGN.md        # your own file
npx drapeui apply awesome/stripe     # one of 130+ from awesome-design-md
npx drapeui apply https://example.com/brand/DESIGN.md
```

See all 90 live, in light and dark, at [drapeui.com/designs](https://drapeui.com/designs). A few to start with:

| Design | Look |
| --- | --- |
| [`kern`](https://drapeui.com/designs/kern) | Type-tool hero: fine pixel grid, white grotesk, thin red guide lines |
| [`cassette`](https://drapeui.com/designs/cassette) | Warm cream and orange, soft serif, a cassette with spinning reels |
| [`dispatch`](https://drapeui.com/designs/dispatch) | Editorial black and white: heavy condensed caps, square corners |
| [`gouache`](https://drapeui.com/designs/gouache) | A painted seaside: cream, deep sea blue, soft serif |
| [`joinery`](https://drapeui.com/designs/joinery) | Gallery-white furniture store: geometric sans, one black button |
| [`splitflap`](https://drapeui.com/designs/splitflap) | Departure board at midnight: dot-matrix letters, one amber row |
| [`voltage`](https://drapeui.com/designs/voltage) | Near-black charts with one electric lime |

## Works with your UI kit

drapeui finds the kit from your project. To choose it yourself, add `--for`:

| Kit | `--for` | Kit | `--for` |
| --- | --- | --- | --- |
| shadcn/ui | `shadcn` | Mantine | `mantine` |
| Tailwind CSS v4 | `tailwind` | MUI | `mui` |
| daisyUI 5 | `daisyui` | Chakra UI 3 | `chakra` |
| HeroUI 3 | `heroui` | Bootstrap 5.3 | `bootstrap` |
| Nuxt UI 4 | `nuxt-ui` | Plain CSS | `css` |
| Radix Themes 3 | `radix-themes` | | |

[Setup and dark mode for each kit](https://drapeui.com/docs/ui-kits)

## Add a whole page or section

Copy any of 130 blocks into a Next.js project, code and pictures included: 30 landing pages, 20 heroes and 80 sections. The code is yours to change.

```sh
npx drapeui add law          # a whole landing page
npx drapeui add globe faq    # a few sections
npx drapeui add --list       # see every block
```

<table>
  <tr>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/dentist"><img alt="Dentist landing page" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/blocks/dentist.webp"></a><br><code>add dentist</code></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/realestate"><img alt="Estate agent landing page" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/blocks/realestate.webp"></a><br><code>add realestate</code></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/devtool"><img alt="Dev tool landing page" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/blocks/devtool.webp"></a><br><code>add devtool</code></td>
  </tr>
  <tr>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/bakery"><img alt="Bakery landing page" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/blocks/bakery.webp"></a><br><code>add bakery</code></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/law"><img alt="Law firm landing page" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/blocks/law.webp"></a><br><code>add law</code></td>
    <td width="33%"><a href="https://drapeui.com/blocks/pages/festival"><img alt="Festival landing page" src="https://raw.githubusercontent.com/poyrazavsever/drapeui/main/assets/blocks/festival.webp"></a><br><code>add festival</code></td>
  </tr>
</table>

## What you get

- **Both modes.** Every colour is set for light and dark. If the design covers only one, drapeui builds the other from its palette.
- **Readable text.** Text pairs meet WCAG AA (4.5:1); focus rings and chart colours reach 3:1. When a pair falls short, drapeui shifts its lightness, keeps the hue and tells you.
- **Motion that matches.** Hovers, presses and entrances follow the design's own timing, or a calm, lively or springy feel. Reduced-motion settings are respected.
- **Fonts, sorted.** Open fonts are self-hosted through npm. Paid ones get a close open stand-in, such as Söhne → Inter.
- **A clean diff.** The theme goes into one marked block in your stylesheet. `--explain` says where every value came from.

## With your coding agent

Teach Claude Code, Codex, Cursor, Gemini CLI or GitHub Copilot to use drapeui. The skills include 110 motion recipes, and your agent tunes them to your design:

```sh
npx skills add poyrazavsever/drapeui
```

Then ask for what you want: "make this app look like Cassette" or "give it a calm editorial feel".

## Commands

| Command | What it does |
| --- | --- |
| `drapeui apply <design>` | Apply a gallery design, a file or a URL |
| `drapeui add <block>` | Copy a landing page, hero or section into your project |
| `drapeui undo` | Put back the stylesheet from before the last apply |
| `drapeui lint <design>` | Check a DESIGN.md; exits with 1 when it can't be applied |

| Option for `apply` | What it does |
| --- | --- |
| `--dry-run` | Show the change without writing it |
| `--explain` | Say where every value came from and what was adjusted |
| `--for <kit>` | Choose the UI kit |
| `--css <file>` | Choose the stylesheet |
| `--dark <how>` | `media` follows the system setting, `class` waits for your app's switch |
| `--fonts <loader>` | `auto` (the default), `fontsource`, `google` or `none` |
| `--no-install` | Print the font install command instead of running it |

Needs Node.js 22 or newer. Tailwind projects need Tailwind CSS v4.

Building your own tool? Everything here is also a library: [`@drapeui/core`](https://www.npmjs.com/package/@drapeui/core).

## Links

[Docs](https://drapeui.com/docs) · [Changelog](https://github.com/poyrazavsever/drapeui/blob/main/packages/cli/CHANGELOG.md) · [Report a bug](https://github.com/poyrazavsever/drapeui/issues) · [Ask a question](https://github.com/poyrazavsever/drapeui/discussions) · [Contribute](https://github.com/poyrazavsever/drapeui/blob/main/CONTRIBUTING.md)

MIT © Poyraz Avsever
