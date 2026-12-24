<p align="center">
  <img alt="copy-any-ui" src="assets/brand/icon-512.png" width="96">
</p>

<h1 align="center">copy-any-ui</h1>

<h3 align="center">Copy any design into your app.</h3>

<p align="center">
  <a href="https://www.npmjs.com/package/copy-any-ui"><img alt="npm" src="https://img.shields.io/npm/v/copy-any-ui?color=1E6BF0"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-1E6BF0"></a>
  <a href="Cargo.toml"><img alt="Written in Rust" src="https://img.shields.io/badge/written%20in-Rust-1E6BF0"></a>
</p>

<p align="center">
  <img alt="Eight heroes from copy-any-ui opening one over the other, each with the command that copies it: furniture, restaurant, dentist, florist, law, coffee, festival and vet" src="assets/demo/blocks.webp" width="880">
</p>

Copy a whole landing page into your project, or dress the app you already have in a design you love. Two commands:

```sh
npx copy-any-ui add law         # a landing page, its code and pictures
npx copy-any-ui apply harbor    # a theme for your UI kit
```

- **201 website blocks:** 30 landing pages, 10 full pricing pages, 20 dashboards and app screens, 9 game screens, 28 heroes and 104 sections, each with a motion of its own.
- **Any framework:** blocks drop straight into Next.js. Everywhere else your coding agent rebuilds them in Vue, Svelte, Astro, plain HTML or whatever your project is written in.
- **90 themes** to start from, or any `DESIGN.md`: your own file, a link, or one of 130+ from awesome-design-md.
- **Your UI kit:** shadcn/ui, Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap or plain CSS, found from your project by itself.
- **Contrast checked** in light and dark mode, and **undo** is one command away.
- **One small program** written in Rust. Nothing is added to your app but the design.

## Install

There is nothing to install with `npx`, `pnpm dlx`, `yarn dlx` or `bunx`. To keep it around:

```sh
npm install --global copy-any-ui
```

Without Node.js, take the program for your system from the [releases](https://github.com/poyrazavsever/copy-any-ui/releases), or build it with Rust:

```sh
cargo install --git https://github.com/poyrazavsever/copy-any-ui
```

## Add a block

Copy a landing page, a pricing page, a dashboard, a hero or a section into your project, pictures included:

```sh
npx copy-any-ui add law          # a whole landing page
npx copy-any-ui add globe faq    # a few sections
npx copy-any-ui add --list       # see every block
```

<table>
  <tr>
    <td width="33%"><a href="blocks/dentist"><img alt="Dentist" src="assets/blocks/dentist.webp"></a><br><sub><b>Dentist</b> · <code>npx copy-any-ui add dentist</code></sub></td>
    <td width="33%"><a href="blocks/realestate"><img alt="Estate agent" src="assets/blocks/realestate.webp"></a><br><sub><b>Estate agent</b> · <code>npx copy-any-ui add realestate</code></sub></td>
    <td width="33%"><a href="blocks/devtool"><img alt="Dev tool" src="assets/blocks/devtool.webp"></a><br><sub><b>Dev tool</b> · <code>npx copy-any-ui add devtool</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/bakery"><img alt="Bakery" src="assets/blocks/bakery.webp"></a><br><sub><b>Bakery</b> · <code>npx copy-any-ui add bakery</code></sub></td>
    <td width="33%"><a href="blocks/law"><img alt="Law office" src="assets/blocks/law.webp"></a><br><sub><b>Law office</b> · <code>npx copy-any-ui add law</code></sub></td>
    <td width="33%"><a href="blocks/festival"><img alt="Festival" src="assets/blocks/festival.webp"></a><br><sub><b>Festival</b> · <code>npx copy-any-ui add festival</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/florist"><img alt="Florist" src="assets/blocks/florist.webp"></a><br><sub><b>Florist</b> · <code>npx copy-any-ui add florist</code></sub></td>
    <td width="33%"><a href="blocks/ascii-horizon"><img alt="ASCII horizon" src="assets/blocks/ascii-horizon.webp"></a><br><sub><b>ASCII horizon</b> · <code>npx copy-any-ui add ascii-horizon</code></sub></td>
    <td width="33%"><a href="blocks/globe"><img alt="Dotted globe" src="assets/blocks/globe.webp"></a><br><sub><b>Dotted globe</b> · <code>npx copy-any-ui add globe</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/dash-house"><img alt="Smart home" src="assets/blocks/dash-house.webp"></a><br><sub><b>Smart home</b> · <code>npx copy-any-ui add dash-house</code></sub></td>
    <td width="33%"><a href="blocks/game-avatar"><img alt="Dress up a fox" src="assets/blocks/game-avatar.webp"></a><br><sub><b>Dress up a fox</b> · <code>npx copy-any-ui add game-avatar</code></sub></td>
    <td width="33%"><a href="blocks/pricing-painted"><img alt="Watercolour pricing" src="assets/blocks/pricing-painted.webp"></a><br><sub><b>Watercolour pricing</b> · <code>npx copy-any-ui add pricing-painted</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/little-crew"><img alt="Clay characters" src="assets/blocks/little-crew.webp"></a><br><sub><b>Clay characters</b> · <code>npx copy-any-ui add little-crew</code></sub></td>
    <td width="33%"><a href="blocks/about-serif"><img alt="About us, editorial" src="assets/blocks/about-serif.webp"></a><br><sub><b>About us, editorial</b> · <code>npx copy-any-ui add about-serif</code></sub></td>
    <td width="33%"><a href="blocks/seat-picker"><img alt="Seat picker" src="assets/blocks/seat-picker.webp"></a><br><sub><b>Seat picker</b> · <code>npx copy-any-ui add seat-picker</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/lost-monster"><img alt="Furry 404" src="assets/blocks/lost-monster.webp"></a><br><sub><b>Furry 404</b> · <code>npx copy-any-ui add lost-monster</code></sub></td>
    <td width="33%"><a href="blocks/dash-island"><img alt="Island walks" src="assets/blocks/dash-island.webp"></a><br><sub><b>Island walks</b> · <code>npx copy-any-ui add dash-island</code></sub></td>
    <td width="33%"><a href="blocks/game-market"><img alt="Market stall" src="assets/blocks/game-market.webp"></a><br><sub><b>Market stall</b> · <code>npx copy-any-ui add game-market</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/footer-hills"><img alt="Wordmark in the grass" src="assets/blocks/footer-hills.webp"></a><br><sub><b>Wordmark in the grass</b> · <code>npx copy-any-ui add footer-hills</code></sub></td>
    <td width="33%"><a href="blocks/dash-breath"><img alt="Breathing" src="assets/blocks/dash-breath.webp"></a><br><sub><b>Breathing</b> · <code>npx copy-any-ui add dash-breath</code></sub></td>
    <td width="33%"><a href="blocks/bento-toys"><img alt="Toys that work" src="assets/blocks/bento-toys.webp"></a><br><sub><b>Toys that work</b> · <code>npx copy-any-ui add bento-toys</code></sub></td>
  </tr>
  <tr>
    <td width="33%"><a href="blocks/synth-deck"><img alt="Beat box" src="assets/blocks/synth-deck.webp"></a><br><sub><b>Beat box</b> · <code>npx copy-any-ui add synth-deck</code></sub></td>
    <td width="33%"><a href="blocks/fibre-optic"><img alt="Fibre optics" src="assets/blocks/fibre-optic.webp"></a><br><sub><b>Fibre optics</b> · <code>npx copy-any-ui add fibre-optic</code></sub></td>
    <td width="33%"><a href="blocks/login-cubes"><img alt="Glass sign in" src="assets/blocks/login-cubes.webp"></a><br><sub><b>Glass sign in</b> · <code>npx copy-any-ui add login-cubes</code></sub></td>
  </tr>
</table>

**In a Next.js project** the block is ready to use. The code lands in `components/blocks/<name>/` and the pictures in `public/blocks/<name>/`. The command installs what the block needs and prints the import line.

**In any other project** your coding agent rebuilds it. The command puts the block's source and pictures in `.copy-any-ui/blocks/<name>/`, next to an `AGENT.md` that explains the job: write it in this project's own framework, keep the layout and the motion, and put your company in it. Then tell Claude Code, Cursor, Codex or any other agent:

```text
Read .copy-any-ui/blocks/law/AGENT.md and follow it.
```

Both ways, the command prints the sentence to give your agent. A `BRAND.md` or `DESIGN.md` with your name, texts, colours and fonts helps it a lot.

Blocks are React components with CSS modules and `next/font`, and they are yours to change. The pictures are free for commercial use; each block's `block.json` says where they come from.

<details>
<summary><b>All 201 blocks</b></summary>

**Landing pages**

[`barber`](blocks/barber) · [`bakery`](blocks/bakery) · [`florist`](blocks/florist) · [`coffee`](blocks/coffee) · [`restaurant`](blocks/restaurant) · [`grocer`](blocks/grocer) · [`tailor`](blocks/tailor) · [`garage`](blocks/garage) · [`plumber`](blocks/plumber) · [`cleaning`](blocks/cleaning) · [`dentist`](blocks/dentist) · [`vet`](blocks/vet) · [`gym`](blocks/gym) · [`spa`](blocks/spa) · [`hotel`](blocks/hotel) · [`realestate`](blocks/realestate) · [`architect`](blocks/architect) · [`travel`](blocks/travel) · [`fintech`](blocks/fintech) · [`saas`](blocks/saas) · [`devtool`](blocks/devtool) · [`ai`](blocks/ai) · [`logistics`](blocks/logistics) · [`fashion`](blocks/fashion) · [`furniture`](blocks/furniture) · [`skincare`](blocks/skincare) · [`festival`](blocks/festival) · [`course`](blocks/course) · [`charity`](blocks/charity) · [`law`](blocks/law)

**Pricing pages**

[`pricing-folders`](blocks/pricing-folders) · [`pricing-violet`](blocks/pricing-violet) · [`pricing-tickets`](blocks/pricing-tickets) · [`pricing-painted`](blocks/pricing-painted) · [`pricing-columns`](blocks/pricing-columns) · [`pricing-ember`](blocks/pricing-ember) · [`pricing-neon`](blocks/pricing-neon) · [`pricing-flight`](blocks/pricing-flight) · [`pricing-forest`](blocks/pricing-forest) · [`pricing-oxblood`](blocks/pricing-oxblood)

**Dashboards and app screens**

[`dash-clinic`](blocks/dash-clinic) · [`dash-house`](blocks/dash-house) · [`dash-invoices`](blocks/dash-invoices) · [`dash-training`](blocks/dash-training) · [`dash-agenda`](blocks/dash-agenda) · [`dash-board`](blocks/dash-board) · [`dash-climate`](blocks/dash-climate) · [`dash-harvest`](blocks/dash-harvest) · [`dash-market`](blocks/dash-market) · [`dash-parcel`](blocks/dash-parcel) · [`dash-trail`](blocks/dash-trail) · [`dash-payday`](blocks/dash-payday) · [`dash-moon`](blocks/dash-moon) · [`weather-dots`](blocks/weather-dots) · [`player-sides`](blocks/player-sides) · [`player-dial`](blocks/player-dial) · [`synth-deck`](blocks/synth-deck) · [`chat-orb`](blocks/chat-orb) · [`dash-island`](blocks/dash-island) · [`dash-breath`](blocks/dash-breath)

**Games**

[`game-path`](blocks/game-path) · [`game-league`](blocks/game-league) · [`game-streak`](blocks/game-streak) · [`game-backpack`](blocks/game-backpack) · [`game-avatar`](blocks/game-avatar) · [`game-blocks`](blocks/game-blocks) · [`game-match`](blocks/game-match) · [`game-market`](blocks/game-market) · [`game-quests`](blocks/game-quests)

**Heroes**

[`creative-word`](blocks/creative-word) · [`studio-strip`](blocks/studio-strip) · [`giant-word`](blocks/giant-word) · [`landscape-app`](blocks/landscape-app) · [`spaced-ring`](blocks/spaced-ring) · [`orbit-portrait`](blocks/orbit-portrait) · [`word-window`](blocks/word-window) · [`serif-cards`](blocks/serif-cards) · [`keycap`](blocks/keycap) · [`bloom-landscape`](blocks/bloom-landscape) · [`brush-script`](blocks/brush-script) · [`sunset-heroes`](blocks/sunset-heroes) · [`profile-letters`](blocks/profile-letters) · [`lab-mark`](blocks/lab-mark) · [`portrait-card`](blocks/portrait-card) · [`curved-gallery`](blocks/curved-gallery) · [`spaces-serif`](blocks/spaces-serif) · [`ascii-horizon`](blocks/ascii-horizon) · [`glow-star`](blocks/glow-star) · [`giant-saas`](blocks/giant-saas) · [`liquid-metal`](blocks/liquid-metal) · [`little-crew`](blocks/little-crew) · [`page-peel`](blocks/page-peel) · [`shape-words`](blocks/shape-words) · [`type-icons`](blocks/type-icons) · [`culture-snake`](blocks/culture-snake) · [`ink-script`](blocks/ink-script) · [`fibre-optic`](blocks/fibre-optic)

**Sections**

[`mega-menu`](blocks/mega-menu) · [`logo-wall`](blocks/logo-wall) · [`bento`](blocks/bento) · [`feature-tabs`](blocks/feature-tabs) · [`steps`](blocks/steps) · [`stats`](blocks/stats) · [`pricing`](blocks/pricing) · [`compare-table`](blocks/compare-table) · [`reviews-wall`](blocks/reviews-wall) · [`big-quote`](blocks/big-quote) · [`faq`](blocks/faq) · [`cta`](blocks/cta) · [`newsletter`](blocks/newsletter) · [`footer`](blocks/footer) · [`contact`](blocks/contact) · [`team`](blocks/team) · [`manifesto`](blocks/manifesto) · [`timeline`](blocks/timeline) · [`services`](blocks/services) · [`work-index`](blocks/work-index) · [`case-study`](blocks/case-study) · [`journal`](blocks/journal) · [`shop-grid`](blocks/shop-grid) · [`product-detail`](blocks/product-detail) · [`gallery`](blocks/gallery) · [`video`](blocks/video) · [`integrations`](blocks/integrations) · [`before-after`](blocks/before-after) · [`location`](blocks/location) · [`schedule`](blocks/schedule) · [`menu`](blocks/menu) · [`booking`](blocks/booking) · [`app-download`](blocks/app-download) · [`careers`](blocks/careers) · [`awards`](blocks/awards) · [`security`](blocks/security) · [`changelog`](blocks/changelog) · [`developer`](blocks/developer) · [`globe`](blocks/globe) · [`ai-prompt`](blocks/ai-prompt) · [`full-menu`](blocks/full-menu) · [`big-footer`](blocks/big-footer) · [`search-overlay`](blocks/search-overlay) · [`not-found`](blocks/not-found) · [`dock-nav`](blocks/dock-nav) · [`sticky-story`](blocks/sticky-story) · [`exploded`](blocks/exploded) · [`dashboard-peek`](blocks/dashboard-peek) · [`workflow`](blocks/workflow) · [`card-stack`](blocks/card-stack) · [`speed-chart`](blocks/speed-chart) · [`chat-reviews`](blocks/chat-reviews) · [`press`](blocks/press) · [`community`](blocks/community) · [`results`](blocks/results) · [`impact`](blocks/impact) · [`price-slider`](blocks/price-slider) · [`single-plan`](blocks/single-plan) · [`loan-calculator`](blocks/loan-calculator) · [`membership-card`](blocks/membership-card) · [`about-split`](blocks/about-split) · [`values`](blocks/values) · [`founder-letter`](blocks/founder-letter) · [`culture`](blocks/culture) · [`horizontal-gallery`](blocks/horizontal-gallery) · [`project-stack`](blocks/project-stack) · [`image-trail`](blocks/image-trail) · [`lookbook`](blocks/lookbook) · [`podcast`](blocks/podcast) · [`magazine`](blocks/magazine) · [`product-carousel`](blocks/product-carousel) · [`hotspots`](blocks/hotspots) · [`configurator`](blocks/configurator) · [`ingredients`](blocks/ingredients) · [`gift-card`](blocks/gift-card) · [`quote-form`](blocks/quote-form) · [`sign-in`](blocks/sign-in) · [`waitlist`](blocks/waitlist) · [`countdown`](blocks/countdown) · [`donate`](blocks/donate) · [`about-giant`](blocks/about-giant) · [`about-serif`](blocks/about-serif) · [`about-studio`](blocks/about-studio) · [`about-lens`](blocks/about-lens) · [`seat-picker`](blocks/seat-picker) · [`contact-ball`](blocks/contact-ball) · [`footer-hills`](blocks/footer-hills) · [`lost-plug`](blocks/lost-plug) · [`team-shapes`](blocks/team-shapes) · [`product-jar`](blocks/product-jar) · [`team-badges`](blocks/team-badges) · [`footer-half`](blocks/footer-half) · [`voices-fan`](blocks/voices-fan) · [`lost-glass`](blocks/lost-glass) · [`bento-toys`](blocks/bento-toys) · [`checkout-giant`](blocks/checkout-giant) · [`contact-giant`](blocks/contact-giant) · [`bento-pastel`](blocks/bento-pastel) · [`login-parade`](blocks/login-parade) · [`onboarding-path`](blocks/onboarding-path) · [`login-cubes`](blocks/login-cubes) · [`about-numbers`](blocks/about-numbers) · [`lost-monster`](blocks/lost-monster) · [`footer-fire`](blocks/footer-fire)

</details>

## Apply a design

Point copy-any-ui at a gallery design, a file or a link:

```sh
npx copy-any-ui apply harbor                                  # from the gallery
npx copy-any-ui apply ./DESIGN.md                             # your own file
npx copy-any-ui apply https://example.com/brand/DESIGN.md     # any public file
npx copy-any-ui apply awesome/linear.app                      # from awesome-design-md
```

copy-any-ui finds your stylesheet and UI kit, writes the theme into one clearly marked block, and installs the fonts it needs. Your components stay as they are. They just start wearing the design.

Not sure yet? Look first, and step back any time:

```sh
npx copy-any-ui apply harbor --dry-run    # show the diff, change nothing
npx copy-any-ui undo                      # restore the previous stylesheet
```

## Your UI kit

copy-any-ui looks at your project and writes the variables your kit already reads. To choose the kit yourself, add `--for`:

```sh
npx copy-any-ui apply harbor --for daisyui
```

| Kit | `--for` | What copy-any-ui sets |
| --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com) | `shadcn` | Its colour variables, radius, and button, input, card and badge sizes |
| [Tailwind CSS v4](https://tailwindcss.com) | `tailwind` | Colour utilities such as `bg-primary` and `text-muted-foreground`, and the radius scale |
| [daisyUI 5](https://daisyui.com) | `daisyui` | The `light` and `dark` themes |
| [HeroUI 3](https://heroui.com) | `heroui` | Its theme variables, form fields included |
| [Nuxt UI 4](https://ui.nuxt.com) | `nuxt-ui` | The `--ui-*` colours and radius |
| [Radix Themes 3](https://www.radix-ui.com) | `radix-themes` | The accent and grey scales, panels and radius |
| [Mantine](https://mantine.dev) | `mantine` | The primary colour, text, surfaces, borders and radius |
| [MUI](https://mui.com) | `mui` | The palette, shape and fonts (needs `cssVariables: true` in your theme) |
| [Chakra UI 3](https://chakra-ui.com) | `chakra` | Semantic colours, radii and fonts |
| [Bootstrap 5.3](https://getbootstrap.com) | `bootstrap` | The `--bs-*` variables and the parts Bootstrap compiles in, such as buttons |
| No kit | `css` | Plain CSS variables, with no Tailwind needed |

Every kit gets the same colours with the same contrast checks, in light and dark mode, plus motion and fonts.

**Dark mode** follows your kit's own switch: the `.dark` class for shadcn/ui, HeroUI, Nuxt UI, Radix Themes, MUI and Chakra UI, `data-theme` for daisyUI, `data-bs-theme` for Bootstrap and the colour scheme for Mantine. Tailwind, daisyUI and plain CSS can also follow the system setting; choose with `--dark media` or `--dark class`.

**Without Tailwind,** the theme can live in a file of its own. Name it with `--css src/theme.css` and import it after the kit's CSS.

## What changes

**Colours, in both modes.** Background, text, primary, muted, border, focus ring, chart and other colours are set for light and dark mode, in your kit's own variables.

- When the design names a colour for a role, copy-any-ui uses it.
- When it doesn't, copy-any-ui derives one from the design's own palette.
- The other mode is built from the design too, using its own dark or light tokens when it has them.

**Contrast you can count on.** Text pairs meet WCAG AA (4.5:1), and focus rings and chart colours reach 3:1. When a pair falls short, copy-any-ui shifts only its lightness, keeping the hue, and tells you what it changed.

**Shape.** The corner radius comes from the design's buttons or `rounded` scale, fitted to your kit's radius steps.

**Motion.** Hovers, presses and entrances move at the design's pace.

- copy-any-ui uses the design's motion tokens when it has them.
- Otherwise it picks a **calm**, **lively** or **springy** feel from how the design describes itself.
- Springs are real damped springs written as CSS `linear()`.
- With Tailwind, the default transition timing is retuned, so the transitions you already have pick it up.
- Three classes, `cui-hover`, `cui-press` and `cui-enter`, add more motion where you want it.
- Reduced-motion settings are respected.

**Fonts.** Openly licensed fonts are used as they are. Proprietary ones get a close open stand-in, such as Söhne → Inter, Circular → DM Sans or Canela → Fraunces, chosen from 2,300 fonts on [Fontsource](https://fontsource.org). Fonts are self-hosted through npm by default, or loaded from Google Fonts if you prefer.

## How a design becomes a theme

These are the names with shadcn/ui, Tailwind and plain CSS. Other kits get the same values under their own names.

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
| `motion.*`                                   | transition defaults, `--cui-*`, `cui-*` utilities   |
| `typography.*.fontFamily`                    | `--font-sans`, `--font-heading`, `--font-mono`   |

copy-any-ui reads the [DESIGN.md format](https://github.com/google-labs-code/design.md) from Google Labs and checks files by the same rules as its reference linter, so any spec-compliant file works.

## Check a design

```sh
npx copy-any-ui lint ./DESIGN.md
```

`lint` lists errors, warnings and contrast problems, and exits with 1 when the file can't be applied. It works well in CI for teams that keep their own `DESIGN.md`.

## Designs from awesome-design-md

copy-any-ui reads [awesome-design-md](https://github.com/VoltAgent/awesome-design-md) directly: 130+ DESIGN.md files inspired by brands like Linear, Stripe, Vercel, Notion and Airbnb. Name the folder after `awesome/`:

```sh
npx copy-any-ui apply awesome/stripe
```

Over 9 in 10 of them apply as they are. copy-any-ui quietly fixes harmless slips, such as `letterSpacing: 0` without a unit, and says what it fixed.

## The gallery

[`designs/`](designs) holds 90 ready-to-use designs, one `DESIGN.md` each. Every one has motion tokens, passes the contrast checks and is MIT licensed.

<details>
<summary><b>All 90 designs</b></summary>

| Design | Look |
| --- | --- |
| [`abode`](designs/abode/DESIGN.md) | Mortgage calculator on pale pistachio: off-white card, lavender result block, candy gradient slider, magenta pill |
| [`almanac`](designs/almanac/DESIGN.md) | Editorial changelog on paper white: serif headlines, sturdy grotesk facts, one signal red |
| [`atlas`](designs/atlas/DESIGN.md) | Warm grey flight search with a near-black boarding pass, airport codes that roll in, signal orange |
| [`basket`](designs/basket/DESIGN.md) | Fresh grocery app on a mint-to-cream wash: deep green pills, drawn produce tiles, cart that fills |
| [`beacon`](designs/beacon/DESIGN.md) | Light command palette floating over misty olive hills: grey key caps, quiet olive focus |
| [`bezier`](designs/bezier/DESIGN.md) | Vector-tool 404: white paper, pale grey fills, anchors and handles left showing, one selection blue |
| [`billfold`](designs/billfold/DESIGN.md) | Dark wallet: warm off-white type, coral button, a fan of coloured cards that springs and tilts |
| [`blockprint`](designs/blockprint/DESIGN.md) | Neobrutalist warm grey paper, thick black outlines, hard shadows, flat colour blocks, serif numbers |
| [`brass`](designs/brass/DESIGN.md) | Dark checkout windows in charcoal and pale gold, wide-tracked mono labels, hairline rules |
| [`broadsheet`](designs/broadsheet/DESIGN.md) | Newspaper front page: newsprint, huge serif masthead, justified columns, drop cap |
| [`cassette`](designs/cassette/DESIGN.md) | Warm cream-and-orange music section, drawn cassette with spinning reels, soft serif |
| [`chime`](designs/chime/DESIGN.md) | Calm light-grey dev-tool notices: compact white toasts, dot-matrix progress glyphs, blue pills |
| [`chorus`](designs/chorus/DESIGN.md) | Customer stories on pale stone: greyscale portrait tiles, one tangerine highlight, white quote card |
| [`citrus`](designs/citrus/DESIGN.md) | Bold black and electric lime, thick outlines, hard offset shadows, pill buttons |
| [`courier`](designs/courier/DESIGN.md) | Neo-brutal delivery tracker: sunshine yellow, thick black outlines, hard shadows, tomato red |
| [`cue`](designs/cue/DESIGN.md) | Flashcards in a drawn jungle: deep forest green, cream serif headline, white cards that flip |
| [`darkroom`](designs/darkroom/DESIGN.md) | Charcoal photo editor: before/after split with amber handles, film presets, live histogram |
| [`dewpoint`](designs/dewpoint/DESIGN.md) | Warm habit-coach hero on oat paper: chunky grotesque, lilac and chocolate stripes, springy |
| [`dispatch`](designs/dispatch/DESIGN.md) | Editorial journal in black and white: heavy condensed caps, square corners, tall cover cards |
| [`docket`](designs/docket/DESIGN.md) | Lavender-white week calendar: pastel event blocks with thick colour bars, red now-line |
| [`dusk`](designs/dusk/DESIGN.md) | Dark deep violet with warm amber buttons and deep shadows |
| [`exhale`](designs/exhale/DESIGN.md) | Breathing exercise in full flat colour: sage, orange and off-white phases with concentric rings |
| [`fernleaf`](designs/fernleaf/DESIGN.md) | Plain desktop settings window over fern fronds: white panel, grey controls, coral touches |
| [`fieldbook`](designs/fieldbook/DESIGN.md) | Botanist's survey ledger on parchment: typewriter labels, copperplate script, faded maps |
| [`fixture`](designs/fixture/DESIGN.md) | Dark slate match centre: big white score, momentum chart, periwinkle and sky blue for each side |
| [`folio`](designs/folio/DESIGN.md) | Small-press showcase: condensed italic serif titles, mono labels, painted landscape |
| [`frost`](designs/frost/DESIGN.md) | Dark glassmorphism in graphite, frosted panels with light edges, periwinkle accent |
| [`gauge`](designs/gauge/DESIGN.md) | Pixel-retro instruments: grey modules, dot-matrix numerals, hairline dials, one red pip |
| [`gavel`](designs/gavel/DESIGN.md) | Gallery-white auction lot: heavy italic title, outlined icons, bold drawn art, black bid pill |
| [`gouache`](designs/gouache/DESIGN.md) | Painted seaside behind frosted paper: cream and deep sea blue, soft serif, ochre details |
| [`guild`](designs/guild/DESIGN.md) | High-contrast black job board: rolling role count, electric blue, sage tags, mono salaries |
| [`harbor`](designs/harbor/DESIGN.md) | Calm and sea-washed, deep navy ink, a single coral accent |
| [`hopper`](designs/hopper/DESIGN.md) | Near-white upload card: dashed drop zone, one cobalt action, tinted file-type tiles |
| [`isle`](designs/isle/DESIGN.md) | Soft silver phone stage where a black island stretches between live activities, springy |
| [`joinery`](designs/joinery/DESIGN.md) | Gallery-white furniture store: geometric sans wordmark, pale spec sheet, one black button |
| [`kern`](designs/kern/DESIGN.md) | Dark type-tool hero: near-black grid, white grotesk, thin red guide lines, mono readouts |
| [`lanyard`](designs/lanyard/DESIGN.md) | Conference badge on a swinging strap: wide display type, orange, pink and blue colour blooms |
| [`larch`](designs/larch/DESIGN.md) | Airy pricing over a drawn landscape: grey two-tone headlines, hairline plan columns |
| [`larder`](designs/larder/DESIGN.md) | Retro cookbook: bottle-green doodle panels, sunshine yellow, chunky serif with orange italics |
| [`latch`](designs/latch/DESIGN.md) | Near-black sign-in on a dot grid: big white mono code cells, acid green only on success |
| [`lattice`](designs/lattice/DESIGN.md) | Quiet dark personal page: dim headings, hairline rows, violet activity grid |
| [`ledger`](designs/ledger/DESIGN.md) | Bright and polished for finance; navy type, violet-blue actions, soft wide shadows. Inspired by Stripe |
| [`lineup`](designs/lineup/DESIGN.md) | Festival poster hero on cream: giant cropped condensed wordmark, acid lime, hot magenta, black boxes |
| [`lodge`](designs/lodge/DESIGN.md) | Warm cabin booking in sand and terracotta: soft serif prices, painted cabin, two-month calendar |
| [`marginalia`](designs/marginalia/DESIGN.md) | Dark grained notes-agent hero: bookish serif, one ember word, source nodes wired to text |
| [`marquee`](designs/marquee/DESIGN.md) | Studio reel in black and cream: giant italic serif headline, one tomato band of names |
| [`matinee`](designs/matinee/DESIGN.md) | Navy cinema booking: date tiles, drawn poster, blue seat grid under a curved screen line |
| [`meadow`](designs/meadow/DESIGN.md) | Warm oat paper, sage green actions, gentle shadows |
| [`murmur`](designs/murmur/DESIGN.md) | FAQ as a chat thread: dark grey question bubbles, answers typing out in deep orange |
| [`nightshift`](designs/nightshift/DESIGN.md) | Focused dark UI for product teams, graphite and soft indigo, compact. Inspired by Linear |
| [`notebook`](designs/notebook/DESIGN.md) | Quiet and document-first, warm greys, flat. Inspired by Notion |
| [`orbit`](designs/orbit/DESIGN.md) | White studio hero: restrained grotesk, tiny black pill, spiral of photo thumbnails |
| [`paper`](designs/paper/DESIGN.md) | Editorial serif on cream, oxblood accent, square corners, flat |
| [`parcel`](designs/parcel/DESIGN.md) | Warm off-white waitlist page: tight grotesk, kraft cardboard boxes, springy |
| [`parley`](designs/parley/DESIGN.md) | Friendly messenger over a dusk landscape: round pink and cyan bubbles, bouncy typing dots |
| [`pocket`](designs/pocket/DESIGN.md) | Pastel-lavender app launch: deep plum type, electric violet button, a bouncing phone |
| [`podium`](designs/podium/DESIGN.md) | Quiz leaderboard in a flat illustrated landscape: chunky outlined wordmark, cream rows, your row in blue |
| [`postmark`](designs/postmark/DESIGN.md) | Moody dusk contact page: misty field, cream type with italic serif, a letter that folds and flies |
| [`potluck`](designs/potluck/DESIGN.md) | Cream page in a sunflower frame: warm serif headline with round mascots, chunky pills |
| [`prism`](designs/prism/DESIGN.md) | Crisp palette generator: white chrome and black ink so the colours carry the page, 14px corners |
| [`quire`](designs/quire/DESIGN.md) | Three-colour e-reader: greige paper, near-black and signal red, book serif, fanned page stack |
| [`relay`](designs/relay/DESIGN.md) | Dark API playground: magenta-to-violet glow panel, teal action, green checks, monospace JSON |
| [`remark`](designs/remark/DESIGN.md) | Lilac-grey comment thread: round white cards, violet accent, connector lines, bursting heart |
| [`ribbon`](designs/ribbon/DESIGN.md) | Hushed writing app: warm white, light serif headline, black pills, typewriter |
| [`riddle`](designs/riddle/DESIGN.md) | Deep teal one-question survey: cream type, coral answers, lettered keyboard options |
| [`rolodex`](designs/rolodex/DESIGN.md) | Paper-white onboarding: literary serif, plain grotesk, one ember line carrying data |
| [`roster`](designs/roster/DESIGN.md) | Dark team section: a column of large names, the one you point at lights up with a portrait |
| [`rsvp`](designs/rsvp/DESIGN.md) | White events panel on a motion-blurred backdrop: calendar-tile dates, soft blue pills |
| [`scatter`](designs/scatter/DESIGN.md) | Photo-print wall in near-black and bone: white-bordered squares on a curved wall |
| [`slate`](designs/slate/DESIGN.md) | Neutral business UI, cool greys and a confident blue |
| [`sorbet`](designs/sorbet/DESIGN.md) | Playful pastels, raspberry buttons, big friendly curves |
| [`splice`](designs/splice/DESIGN.md) | Charcoal video editor timeline: tiny grey labels, salmon, violet, teal and sage clips, waveform |
| [`splitflap`](designs/splitflap/DESIGN.md) | Departure board at midnight: black, white dot-matrix characters, one amber row |
| [`sprout`](designs/sprout/DESIGN.md) | Bright savings app: bold geometric sans, leaf-green panel, dot patterns, springy |
| [`strata`](designs/strata/DESIGN.md) | Infrastructure story wall: square solid-colour cards, letters drawn in thin lines |
| [`sundown`](designs/sundown/DESIGN.md) | 80s automotive: warm near-black and sand, burnt orange, wide geometric type, pinstripes |
| [`swatch`](designs/swatch/DESIGN.md) | Sneaker customizer hero: huge black headline, mono labels, candy sky and coral high-top, green buy |
| [`switchboard`](designs/switchboard/DESIGN.md) | Integrations section: book serif headline over a dotted cobalt and lilac band with two drawn tubes |
| [`tally`](designs/tally/DESIGN.md) | Invoice in cool paper greys: chunky white date block, sharp mono numerals, red stamp |
| [`terminal`](designs/terminal/DESIGN.md) | Crisp dark monospace, phosphor green, dense |
| [`terrarium`](designs/terrarium/DESIGN.md) | Airy aqua-to-mint plant care: orange selected day, drawn plants, a scanner with corner brackets |
| [`tidepool`](designs/tidepool/DESIGN.md) | Dark bento of teal tiles, one big number and a cyan or green chart per tile |
| [`trailhead`](designs/trailhead/DESIGN.md) | Dark roadmap gantt on apricot: violet, magenta and yellow bars, red today line |
| [`trellis`](designs/trellis/DESIGN.md) | Pastel kanban on mint grey: pink, peach, sky and lavender columns, yellow active pills |
| [`tumbler`](designs/tumbler/DESIGN.md) | Charcoal timer widget on pale grey: blurred number wheel, round humanist digits, green pill |
| [`versus`](designs/versus/DESIGN.md) | Dark navy plan comparison: slate surfaces, one mint signal, mono values, sliding highlight |
| [`viaduct`](designs/viaduct/DESIGN.md) | Engraved footer: warm paper, sepia ink, old-style serif, stone viaduct |
| [`voltage`](designs/voltage/DESIGN.md) | Near-black chart showcase with one electric lime: bars, funnels and radars that draw in |
| [`wavelength`](designs/wavelength/DESIGN.md) | Dark podcast player: lime controls, orange cover, colour-coded queue, cream chapters panel |
| [`waypoint`](designs/waypoint/DESIGN.md) | Travel journal in cream and forest green: soft serif, mono times, hand-drawn coastline map |

</details>

Apply any of them by name, or add your own: see [Add a design](CONTRIBUTING.md#add-a-design).

## With your coding agent

The copy-any-ui [Agent Skill](skills/copy-any-ui) teaches your agent when to reach for copy-any-ui, to start with a dry run, how to read the report, and how to write a DESIGN.md from a description. Ask it to "make this app look like Citrus" or "give it a calm editorial feel", and it knows what to do.

**Claude Code**

```
/plugin install copy-any-ui --marketplace poyrazavsever/copy-any-ui
```

On older versions, add the marketplace first: `/plugin marketplace add poyrazavsever/copy-any-ui`, then `/plugin install copy-any-ui@copy-any-ui`.

**Other agents** (Codex, Cursor, Gemini CLI, GitHub Copilot and anything that reads [Agent Skills](https://agentskills.io))

```sh
npx skills add poyrazavsever/copy-any-ui
```

Or copy [`skills/copy-any-ui`](skills/copy-any-ui) into your project's `.agents/skills/` (or `.claude/skills/`) folder.

**Motion recipes.** A second skill, [`skills/copy-any-ui-motion`](skills/copy-any-ui-motion), is a cookbook of 110 effects: objects to turn and take apart, text reveals, counters, magnetic and shimmering buttons, tilting and spotlight cards, scroll reveals, parallax, aurora and grain backgrounds. Your agent copies the component and tunes it to your design, so it feels calm, lively or springy to match. It installs with the plugin, or with `npx skills add poyrazavsever/copy-any-ui`.

**Brand first.** [`skills/copy-any-ui-brand`](skills/copy-any-ui-brand) settles the brand with you before any page is designed: brief, references, character, colour, typography, wordmark, pictures and one interactive idea, one step at a time. It asks which image tool you already have (Higgsfield, ChatGPT, fal.ai, Google or your own photos) and spends nothing without your yes. It ends in a `BRAND.md` and a `DESIGN.md` that every later page follows.

**Art direction.** Another skill, [`skills/copy-any-ui-direct`](skills/copy-any-ui-direct), gives your agent an art director's judgement. Ask it to "make this premium", "make it less generic" or "make it feel like Stripe", and it reads your page, turns the request into a direction (which hero, which kind of proof, how features are shown, what moves and what doesn't) with a reason and a real-world reference for each choice, then builds it on your copy-any-ui design. It's a catalogue of section variants, component treatments and reference sites, not a component library.

## Commands

| Command                    | What it does                                                        |
| -------------------------- | ------------------------------------------------------------------- |
| `copy-any-ui apply <design>`   | Apply a gallery design, file or URL                                 |
| `--for <kit>`              | The UI kit, when copy-any-ui should not work it out itself              |
| `--css <file>`             | The stylesheet to write to, for the same reason                     |
| `--dark <how>`             | `media` follows the system setting, `class` waits for your switch   |
| `--dry-run`                | Show the change without writing it                                  |
| `--explain`                | Say where every value came from and what was adjusted               |
| `--fonts <loader>`         | `fontsource` (the default), `google` or `none`                      |
| `--no-install`             | Print the font install command instead of running it                |
| `copy-any-ui add <block>`      | Copy a landing page, hero or section into your project              |
| `copy-any-ui add --list`       | Show every block                                                    |
| `--force`                  | Let `add` replace a block that is already there                     |
| `copy-any-ui undo`             | Restore the stylesheet from before the last apply                   |
| `copy-any-ui undo --list`      | Show what has been changed                                          |
| `--cwd <dir>`              | The project folder, when it isn't the current one                   |
| `copy-any-ui lint <design>`    | Check a DESIGN.md                                                   |

Tailwind projects need Tailwind CSS v4. Backups for `undo` are kept in `.copy-any-ui/`; add it to your `.gitignore`.

**Coming from drapeui?** This is the same project under a new name, rewritten in Rust. Run `npx copy-any-ui apply <design>` once: it replaces the theme drapeui wrote, and `undo` still knows your old backups. If you used the motion classes yourself, `drape-hover` is now `cui-hover`, and `--dui-*` is `--cui-*`.

## Use the library

Everything the program does is also a Rust crate:

```toml
[dependencies]
copy-any-ui = { git = "https://github.com/poyrazavsever/copy-any-ui" }
```

```rust
use copy_any_ui::{DarkMode, KitId, map_theme, render_kit_css, resolve_design};

let source = std::fs::read_to_string("DESIGN.md")?;
let theme = map_theme(&resolve_design(&source, None).system);
let css = render_kit_css(&theme, KitId::Daisyui, &DarkMode::default()).css;
```

## Contributing

We'd love your help, and you don't have to write code to give it. Add a design to the gallery, or say hi in [Discussions](https://github.com/poyrazavsever/copy-any-ui/discussions). The [contributing guide](CONTRIBUTING.md) gets you from clone to pull request.

## License

[MIT](LICENSE) © Poyraz Avsever
