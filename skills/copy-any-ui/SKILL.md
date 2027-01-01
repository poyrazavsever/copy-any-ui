---
name: copy-any-ui
description: Restyle an app from a DESIGN.md with the copy-any-ui CLI, for shadcn/ui, Tailwind CSS, daisyUI, HeroUI, Nuxt UI, Radix Themes, Mantine, MUI, Chakra UI, Bootstrap, plain CSS, React Native, Expo and NativeWind, covering colours for light and dark mode, radius, motion, fonts, type scale, and component sizes and depth. Use when the user wants to restyle, re-theme or re-skin their app, mentions a DESIGN.md or awesome-design-md, names a copy-any-ui gallery design (harbor, kern, cassette, splitflap or any other in the gallery table below), asks for an app that looks like a known product (Linear, Stripe, Vercel…), or describes a look in words ("make it feel like a printed magazine"). Also use when the user wants a ready-made landing page, hero, website section or phone app screen to start from.
---

# copy-any-ui

copy-any-ui reads a [DESIGN.md](https://github.com/google-labs-code/design.md) and writes a theme into the app's stylesheet. It never touches component files. Everything it writes sits in marked regions of the stylesheet and can be undone.

## Before you start

Check that the project fits:

- It uses one of the kits copy-any-ui knows: `shadcn`, `tailwind`, `daisyui`, `heroui`, `nuxt-ui`, `radix-themes`, `mantine`, `mui`, `chakra`, `bootstrap`, or none of them (`css`). copy-any-ui finds the kit from `components.json` and `package.json`; the report's **For** line names it. If it's wrong, add `--for <kit>`.
- copy-any-ui finds the stylesheet from `components.json` or common paths. If it can't, pass `--css <file>`. For kits without Tailwind that file may be new; import it after the kit's own CSS.
- With shadcn/ui, Tailwind, daisyUI, HeroUI or Nuxt UI, the stylesheet has to be on Tailwind v4. For Tailwind v3 (`@tailwind base`), tell the user. `--for css` still gives them the theme as plain CSS variables.
- MUI needs `cssVariables: true` in `createTheme`. Mantine needs its default `primaryColor`.
- A React Native or Expo app gets a theme file instead of a stylesheet (`react-native`, or `react-native-paper` with Paper's colours); see [React Native](#react-native). An app on NativeWind 4 gets its colours in `global.css` (`nativewind`).
- Node.js 18 or newer for `npx`. It is a small native program, so nothing else gets installed.

## Workflow

1. **Pick the design.**
   - **Gallery name.** If the user named one, use it as is, e.g. `citrus`.
   - **File or URL.** If the user gave a file or a link to a DESIGN.md, use that.
   - **A brand from awesome-design-md.** [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) has 130+ DESIGN.md files inspired by brands (Linear, Stripe, Vercel, Notion, Airbnb, Apple, …). Use `awesome/<folder>`, e.g. `awesome/linear.app` or `awesome/stripe`. Folder names are in that repository's `design-md/` directory. A few of its files have no token block, only prose. For those, write a DESIGN.md from the prose and apply that.
   - **A look in words.** Write a DESIGN.md first; see [references/design-md.md](references/design-md.md). Save it as `DESIGN.md` at the project root. If the user didn't ask for something of their own, mention the closest gallery design as an alternative in one line.
2. **Dry run first, always:**
   ```sh
   npx copy-any-ui apply <design> --dry-run
   ```
   This prints the stylesheet diff and the report, and writes nothing.
3. **Read the report** and tell the user what will change in plain words; see [Reading the report](#reading-the-report). Mention any contrast adjustments. They mean the design's own colours were changed slightly to stay readable.
4. **Apply:**
   ```sh
   npx copy-any-ui apply <design>
   ```
   If the report says "Install the fonts before you build", run the install command it prints.
5. **Check the result.**
   - Run the project's build. It must pass.
   - If you can open a browser, look at the app in light and dark mode. Dark mode follows the kit's own switch: the `.dark` class for shadcn/ui, HeroUI, Nuxt UI, Radix Themes, MUI and Chakra UI, `data-theme` for daisyUI, `data-bs-theme` for Bootstrap, the colour scheme for Mantine. Plain Tailwind, daisyUI and plain CSS also follow the system setting. If you can't, say that the build passed and ask the user to have a look.
   - copy-any-ui keeps backups in `.copy-any-ui/`. In a git repository, add `/.copy-any-ui/` to `.gitignore` if it isn't there yet.
6. **If the user doesn't like it:**
   ```sh
   npx copy-any-ui undo
   ```
   - `undo` restores the stylesheet byte for byte.
   - `npx copy-any-ui undo --list` shows the history.
   - Applying another design on top is fine too: copy-any-ui replaces its own regions.

### React Native

`apply` writes `src/constants/design.ts` (or `constants/design.ts`, `design.js`…). Nothing in the app changes until its screens use it, so that part is yours:

1. Load the fonts once in the root layout: `const [ready] = useFonts(fontFiles)` from `expo-font`, and render nothing until `ready`.
2. In each screen, `const { colors, text, parts, spacing, radius, motion } = useTheme()`. Replace hard-coded colours, sizes and font families with these. `parts.card`, `parts.button`, `parts.buttonText`, `parts.input` and `parts.badge` are complete styles.
3. Never put `fontWeight` next to a loaded font: each weight is a family of its own. Use `fonts.medium`, `fonts.semibold` or `fonts.bold`.
4. Animate with `motion`: `withTiming(1, { duration: motion.base, easing: Easing.bezier(...motion.easeOut) })` or `withSpring(1, motion.spring)`.
5. If the app has a theme file of its own, such as Expo's `constants/theme.ts`, point it at the new values instead of keeping two.
6. `userInterfaceStyle` in `app.json` has to be `automatic` for dark mode.

With NativeWind, add the preset the report names to `tailwind.config.js`, unless the config already maps `var(--background)`.

### Start from a block

When the user wants a whole landing page, a hero, a section or a phone screen rather than a theme:

1. Run `npx copy-any-ui add --list` and pick the closest block. There are 511 blocks for the web and, last in the list, 20 phone screens and 110 phone apps of two to four pages. The code and pictures of each are at `https://github.com/poyrazavsever/copy-any-ui/tree/main/blocks/<name>`, or `screens/<name>` for a phone screen. If two fit, describe both and let the user choose.
2. Run `npx copy-any-ui add <name>`.
   - In a Next.js project the block is ready: the code goes to `components/blocks/<name>/`, the pictures to `public/blocks/<name>/`, and the command prints the import line.
   - In an Expo project the phone screens are ready in the same way, with their pictures beside the code. Render the component as a whole route; it takes care of the safe areas and loads its own fonts. Colours are in its `theme.ts`. An app of several pages takes `start` with the page to open; its `block.json` names the `pages`, each in its own file, so you can also give every page its own route.
   - A website block in a phone app, or a phone screen on a website, comes as a brief like the ones below.
   - In any other project, whatever the framework or language, the source and pictures go to `.copy-any-ui/blocks/<name>/` with an `AGENT.md`. Read that file and follow it: you rebuild the block in the project's own framework. Don't add React or Next.js for it.
3. Make it the user's own. Names, texts, prices and pictures in a block are made up: replace them all. Colours and fonts are CSS variables at the top of the block's CSS module; set them from the user's DESIGN.md or brand when there is one.
4. Keep the composition and the motion. They are what makes the block good; don't add sections or decoration around them.

### Options

| Option | Use it when |
| --- | --- |
| `--for <kit>` | copy-any-ui picked the wrong UI kit, or the project has two. It remembers the choice. |
| `--css <file>` | The stylesheet is somewhere unusual, or there isn't one yet. |
| `--dark media` or `class` | Dark mode should follow the system setting, or wait for the app's own switch. |
| `--fonts google` | The user doesn't want npm font packages. It loads fonts from Google Fonts. |
| `--fonts none` | The project already loads its fonts. |
| `--cwd <dir>` | The app is in a subfolder, e.g. a monorepo's `apps/web`. |
| `--no-install` | You want to install the font packages yourself. copy-any-ui prints the command instead of running it. |
| `--explain` | The user asks why a colour or font was chosen. It lists where every value came from. |

To check a DESIGN.md you wrote before applying it, run `npx copy-any-ui lint ./DESIGN.md`. It exits with 1 when the file can't be applied.

## Reading the report

```
Would apply Terminal to app/globals.css
  For      shadcn/ui
  Colours  light and dark · radius 0.25rem · 4 adjusted for contrast
           light: chart-2, chart-3, chart-4, chart-5
  Motion   lively (the design doesn't describe its pace, so copy-any-ui uses its default)
  Fonts    JetBrains Mono · code JetBrains Mono · self-hosted
  Type     body 14px · headings 700, -0.02em
  Parts    buttons 30px, flat · inputs 30px · cards flat, 1px border, padding 16px
```

- **For.** The UI kit the theme is written for. Type and Parts below only show where they apply: Type with Tailwind, Parts with shadcn/ui and React Native.
- **File.** "fixed N small mistakes" means copy-any-ui corrected harmless slips in the DESIGN.md before reading it, such as `letterSpacing: 0` without a unit. Nothing to do.
- **Colours.**
  - copy-any-ui sets the kit's colour variables for both modes. The report uses copy-any-ui's own role names (`primary`, `muted-foreground`…) for every kit.
  - The "adjusted" line lists the variables whose lightness copy-any-ui shifted to reach WCAG AA (4.5:1 for text; 3:1 for rings and charts).
  - A few chart adjustments are normal. Many text adjustments mean the design's palette fights itself. Say so, and suggest fixing the DESIGN.md.
- **Motion.** One of three presets: calm, lively or springy. copy-any-ui picks it from the design's motion tokens or its own description, and the reason is in brackets.
- **Fonts.**
  - "self-hosted" means Fontsource npm packages; "Google Fonts" means an `@import`; "bundled with the app" means font files in a React Native app.
  - A proprietary font, e.g. Söhne, is replaced by a close open font, which is named in the report.
- **Type.** The body size and the heading weight and tracking, mapped onto Tailwind's `text-*` steps.
- **Parts.**
  - Button, input, card and badge sizes, corners, shadows and borders from the design's `components`.
  - Every button size scales from the design's button height.

## Don't

- **Don't hand-edit the stylesheet between `/* copy-any-ui:start */` and `/* copy-any-ui:end */`, or between the `copy-any-ui:imports` markers.** The next apply replaces them. Change the DESIGN.md and apply again instead.
- **Don't override copy-any-ui's colours with hard-coded Tailwind colours in components** to "fix" the look. Fix the design.
- **Don't skip `--dry-run` on a project you haven't applied to before.**
- **Don't ignore contrast adjustments.** If the user insists on an exact brand colour, explain that copy-any-ui keeps the hue and only changes lightness where text would be hard to read.
- **Don't delete the `.copy-any-ui/` folder.** It holds the backups `undo` needs.

## The gallery

| Name | Look |
| --- | --- |
| `abode` | Mortgage calculator on pale pistachio: off-white card, lavender result block, candy gradient slider, magenta pill |
| `almanac` | Editorial changelog on paper white: serif headlines, sturdy grotesk facts, one signal red |
| `atlas` | Warm grey flight search with a near-black boarding pass, airport codes that roll in, signal orange |
| `basket` | Fresh grocery app on a mint-to-cream wash: deep green pills, drawn produce tiles, cart that fills |
| `beacon` | Light command palette floating over misty olive hills: grey key caps, quiet olive focus |
| `bezier` | Vector-tool 404: white paper, pale grey fills, anchors and handles left showing, one selection blue |
| `billfold` | Dark wallet: warm off-white type, coral button, a fan of coloured cards that springs and tilts |
| `blockprint` | Neobrutalist warm grey paper, thick black outlines, hard shadows, flat colour blocks, serif numbers |
| `brass` | Dark checkout windows in charcoal and pale gold, wide-tracked mono labels, hairline rules |
| `broadsheet` | Newspaper front page: newsprint, huge serif masthead, justified columns, drop cap |
| `cassette` | Warm cream-and-orange music section, drawn cassette with spinning reels, soft serif |
| `chime` | Calm light-grey dev-tool notices: compact white toasts, dot-matrix progress glyphs, blue pills |
| `chorus` | Customer stories on pale stone: greyscale portrait tiles, one tangerine highlight, white quote card |
| `citrus` | Bold black and electric lime, thick outlines, hard offset shadows, pill buttons |
| `courier` | Neo-brutal delivery tracker: sunshine yellow, thick black outlines, hard shadows, tomato red |
| `cue` | Flashcards in a drawn jungle: deep forest green, cream serif headline, white cards that flip |
| `darkroom` | Charcoal photo editor: before/after split with amber handles, film presets, live histogram |
| `dewpoint` | Warm habit-coach hero on oat paper: chunky grotesque, lilac and chocolate stripes, springy |
| `dispatch` | Editorial journal in black and white: heavy condensed caps, square corners, tall cover cards |
| `docket` | Lavender-white week calendar: pastel event blocks with thick colour bars, red now-line |
| `dusk` | Dark deep violet with warm amber buttons and deep shadows |
| `exhale` | Breathing exercise in full flat colour: sage, orange and off-white phases with concentric rings |
| `fernleaf` | Plain desktop settings window over fern fronds: white panel, grey controls, coral touches |
| `fieldbook` | Botanist's survey ledger on parchment: typewriter labels, copperplate script, faded maps |
| `fixture` | Dark slate match centre: big white score, momentum chart, periwinkle and sky blue for each side |
| `folio` | Small-press showcase: condensed italic serif titles, mono labels, painted landscape |
| `frost` | Dark glassmorphism in graphite, frosted panels with light edges, periwinkle accent |
| `gauge` | Pixel-retro instruments: grey modules, dot-matrix numerals, hairline dials, one red pip |
| `gavel` | Gallery-white auction lot: heavy italic title, outlined icons, bold drawn art, black bid pill |
| `gouache` | Painted seaside behind frosted paper: cream and deep sea blue, soft serif, ochre details |
| `guild` | High-contrast black job board: rolling role count, electric blue, sage tags, mono salaries |
| `harbor` | Calm and sea-washed, deep navy ink, a single coral accent |
| `hopper` | Near-white upload card: dashed drop zone, one cobalt action, tinted file-type tiles |
| `isle` | Soft silver phone stage where a black island stretches between live activities, springy |
| `joinery` | Gallery-white furniture store: geometric sans wordmark, pale spec sheet, one black button |
| `kern` | Dark type-tool hero: near-black grid, white grotesk, thin red guide lines, mono readouts |
| `lanyard` | Conference badge on a swinging strap: wide display type, orange, pink and blue colour blooms |
| `larch` | Airy pricing over a drawn landscape: grey two-tone headlines, hairline plan columns |
| `larder` | Retro cookbook: bottle-green doodle panels, sunshine yellow, chunky serif with orange italics |
| `latch` | Near-black sign-in on a dot grid: big white mono code cells, acid green only on success |
| `lattice` | Quiet dark personal page: dim headings, hairline rows, violet activity grid |
| `ledger` | Bright and polished for finance; navy type, violet-blue actions, soft wide shadows. Inspired by Stripe |
| `lineup` | Festival poster hero on cream: giant cropped condensed wordmark, acid lime, hot magenta, black boxes |
| `lodge` | Warm cabin booking in sand and terracotta: soft serif prices, painted cabin, two-month calendar |
| `marginalia` | Dark grained notes-agent hero: bookish serif, one ember word, source nodes wired to text |
| `marquee` | Studio reel in black and cream: giant italic serif headline, one tomato band of names |
| `matinee` | Navy cinema booking: date tiles, drawn poster, blue seat grid under a curved screen line |
| `meadow` | Warm oat paper, sage green actions, gentle shadows |
| `murmur` | FAQ as a chat thread: dark grey question bubbles, answers typing out in deep orange |
| `nightshift` | Focused dark UI for product teams, graphite and soft indigo, compact. Inspired by Linear |
| `notebook` | Quiet and document-first, warm greys, flat. Inspired by Notion |
| `orbit` | White studio hero: restrained grotesk, tiny black pill, spiral of photo thumbnails |
| `paper` | Editorial serif on cream, oxblood accent, square corners, flat |
| `parcel` | Warm off-white waitlist page: tight grotesk, kraft cardboard boxes, springy |
| `parley` | Friendly messenger over a dusk landscape: round pink and cyan bubbles, bouncy typing dots |
| `pocket` | Pastel-lavender app launch: deep plum type, electric violet button, a bouncing phone |
| `podium` | Quiz leaderboard in a flat illustrated landscape: chunky outlined wordmark, cream rows, your row in blue |
| `postmark` | Moody dusk contact page: misty field, cream type with italic serif, a letter that folds and flies |
| `potluck` | Cream page in a sunflower frame: warm serif headline with round mascots, chunky pills |
| `prism` | Crisp palette generator: white chrome and black ink so the colours carry the page, 14px corners |
| `quire` | Three-colour e-reader: greige paper, near-black and signal red, book serif, fanned page stack |
| `relay` | Dark API playground: magenta-to-violet glow panel, teal action, green checks, monospace JSON |
| `remark` | Lilac-grey comment thread: round white cards, violet accent, connector lines, bursting heart |
| `ribbon` | Hushed writing app: warm white, light serif headline, black pills, typewriter |
| `riddle` | Deep teal one-question survey: cream type, coral answers, lettered keyboard options |
| `rolodex` | Paper-white onboarding: literary serif, plain grotesk, one ember line carrying data |
| `roster` | Dark team section: a column of large names, the one you point at lights up with a portrait |
| `rsvp` | White events panel on a motion-blurred backdrop: calendar-tile dates, soft blue pills |
| `scatter` | Photo-print wall in near-black and bone: white-bordered squares on a curved wall |
| `slate` | Neutral business UI, cool greys and a confident blue |
| `sorbet` | Playful pastels, raspberry buttons, big friendly curves |
| `splice` | Charcoal video editor timeline: tiny grey labels, salmon, violet, teal and sage clips, waveform |
| `splitflap` | Departure board at midnight: black, white dot-matrix characters, one amber row |
| `sprout` | Bright savings app: bold geometric sans, leaf-green panel, dot patterns, springy |
| `strata` | Infrastructure story wall: square solid-colour cards, letters drawn in thin lines |
| `sundown` | 80s automotive: warm near-black and sand, burnt orange, wide geometric type, pinstripes |
| `swatch` | Sneaker customizer hero: huge black headline, mono labels, candy sky and coral high-top, green buy |
| `switchboard` | Integrations section: book serif headline over a dotted cobalt and lilac band with two drawn tubes |
| `tally` | Invoice in cool paper greys: chunky white date block, sharp mono numerals, red stamp |
| `terminal` | Crisp dark monospace, phosphor green, dense |
| `terrarium` | Airy aqua-to-mint plant care: orange selected day, drawn plants, a scanner with corner brackets |
| `tidepool` | Dark bento of teal tiles, one big number and a cyan or green chart per tile |
| `trailhead` | Dark roadmap gantt on apricot: violet, magenta and yellow bars, red today line |
| `trellis` | Pastel kanban on mint grey: pink, peach, sky and lavender columns, yellow active pills |
| `tumbler` | Charcoal timer widget on pale grey: blurred number wheel, round humanist digits, green pill |
| `versus` | Dark navy plan comparison: slate surfaces, one mint signal, mono values, sliding highlight |
| `viaduct` | Engraved footer: warm paper, sepia ink, old-style serif, stone viaduct |
| `voltage` | Near-black chart showcase with one electric lime: bars, funnels and radars that draw in |
| `wavelength` | Dark podcast player: lime controls, orange cover, colour-coded queue, cream chapters panel |
| `waypoint` | Travel journal in cream and forest green: soft serif, mono times, hand-drawn coastline map |

Each one is at `https://github.com/poyrazavsever/copy-any-ui/tree/main/designs/<name>`. They make good starting points for a custom DESIGN.md.
