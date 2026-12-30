# Contributing to copy-any-ui

Thanks for helping! 🎉 This guide gets you from clone to pull request.

- [Ways to help](#ways-to-help)
- [Setup](#setup)
- [Layout](#layout)
- [Your first pull request](#your-first-pull-request)
- [Commit messages](#commit-messages)
- [What happens next](#what-happens-next)
- [Add a design](#add-a-design)
- [Code of conduct](#code-of-conduct)

## Ways to help

- 💬 **Share an idea or a question** in [Discussions](https://github.com/poyrazavsever/copy-any-ui/discussions).
- 🐛 **Fix a bug or build a feature.** Look for [`good first issue`](https://github.com/poyrazavsever/copy-any-ui/labels/good%20first%20issue) and [`help wanted`](https://github.com/poyrazavsever/copy-any-ui/labels/help%20wanted).
- 🎨 **Add a design to the gallery.** See [Add a design](#add-a-design) below.

Planning something bigger? Open an issue first so we can agree on the approach before you write a lot of code.

## Setup

You need [Rust](https://rustup.rs) 1.90 or newer.

```sh
git clone https://github.com/poyrazavsever/copy-any-ui.git
cd copy-any-ui
cargo test
```

To try your build on a real app, with the designs and blocks from your clone:

```sh
COPY_ANY_UI_HOME=. cargo run -- apply harbor --cwd ../my-app --dry-run
```

## Layout

```
src/        the program and the library
  lint/     reads a DESIGN.md and checks it
  theme/    from a design's tokens to the variables of each UI kit
  fonts/    open stand-ins for fonts, and the type scale
tests/      the program from the outside, and checks for every design and block
designs/    the gallery, one DESIGN.md each
blocks/     landing pages, heroes and sections, with their pictures
screens/    the same for phone apps, in React Native
skills/     what coding agents read
npm/        the npm package: a launcher and the built program
```

## Your first pull request

1. 🍴 **Fork** the repository and clone your fork.
2. 🌿 **Make a branch** named after the change, such as `fix/vue-button-sizes` or `feat/svelte-fonts`.
3. 🛠️ **Make one change.** Two unrelated fixes are two pull requests, and both get merged sooner.
4. 🧪 **Check it** the way CI does, on Linux, macOS and Windows:

   ```sh
   cargo fmt
   cargo clippy --all-targets
   cargo test
   ```

5. 🚀 **Open the pull request** and fill in the template. For a visual change, add a picture from before and after.

Pull requests written with the help of an AI tool are welcome. You are the author: read every line, run it, and be ready to answer questions about it.

## Commit messages

Pull requests are squashed into one commit, and **the title of the pull request becomes its message**. So the commits on your branch can look however you like; only the title counts:

```
✨ feat(blocks): add a night train landing page
🐛 fix(vue): read button sizes from cva files
📝 docs: explain how to add a design
```

It is `emoji type(scope): what changed`. A check reads the title and tells you if something is missing. You can leave the emoji out, we add it when we merge.

| Emoji | Type       | For                                                 |
| ----- | ---------- | --------------------------------------------------- |
| ✨    | `feat`     | Something new people can use, a block or design too |
| 🐛    | `fix`      | Something that was broken and works now             |
| 📝    | `docs`     | README, guides, comments                            |
| 💄    | `style`    | The look of a block or design, without new parts    |
| ⚡️    | `perf`     | The same result, faster or smaller                  |
| ♻️    | `refactor` | Tidier code that does the same                      |
| ✅    | `test`     | Tests only                                          |
| 👷    | `ci`       | GitHub Actions and other automation                 |
| 🔨    | `chore`    | The rest of the housekeeping                        |

Two scopes have an emoji of their own: 🔖 `chore(release)` and ⬆️ `chore(deps)`.

- **The scope is optional.** It names the part you touched, in lower case: `cli`, `lint`, `theme`, `fonts`, `blocks`, `screens`, `designs`, `skill`, `npm`, or a framework or UI kit such as `vue` or `mui`.
- **Say what changes for people**, starting with a verb: "add", "read", "keep". No full stop at the end.
- **A breaking change** gets a `!` before the colon: `feat(cli)!: drop the --old flag`.

## What happens next

- CI runs the checks. If one fails, its log says what to do, and you can push again as often as you need.
- A maintainer reads the change and may ask for something. Comments are about the code, never about you.
- Once it is merged, it ships with the next version on npm, and the release notes credit you by name.

## Add a design

Got a look you love? Share it.

1. **Propose it** with the [design submission form](https://github.com/poyrazavsever/copy-any-ui/issues/new?template=design_submission.yml). This step is optional, but it's the fastest way to get feedback before you write the whole file.
2. **Add** `designs/<name>/DESIGN.md`. The folder name is what people type in `copy-any-ui apply <name>`: lower-case letters, digits and dashes, at most 64 characters.
3. **Try it** on an app of your own: `cargo run -- apply ./designs/<name>/DESIGN.md --cwd ../my-app`.
4. **Refresh the shadcn registry** with `cargo test --test registry -- --ignored`. It writes `registry/` again and removes the files of renamed or deleted designs. Commit the result alongside your design.
5. **Open a pull request** with a screenshot in light and dark mode.

### The DESIGN.md

It follows [the DESIGN.md format](https://github.com/google-labs-code/design.md). The front matter must include:

| Field         | What it's for                                                        |
| ------------- | -------------------------------------------------------------------- |
| `name`        | The design's display name, e.g. `Sea Glass`                          |
| `description` | One or two sentences on how it looks and feels                       |
| `colors`      | At least a background, a text colour and a primary colour            |
| `motion`      | At least one token with a `duration`, so the design moves on purpose |

`typography`, `rounded`, `spacing` and `components` are recommended. After the front matter, write the prose sections in this order: Overview, Colors, Typography, Layout, Shapes, Motion, Components, and Do's and Don'ts. Keep them short and concrete.

### Components

Component tokens change the parts of the app, not only its colours. With shadcn/ui, these reach the matching components:

| Token                          | What it changes                                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `button-primary` (or `button`) | `height` (every button size scales with it), `padding`, `rounded`, `typography` weight and letter spacing |
| `input` (or `text-field`)      | `height`, `padding`, `rounded`                                                                           |
| `card`                         | `padding`, `rounded`                                                                                     |
| `badge` (or `chip`, `tag`)     | `padding`, `rounded`, `height`                                                                           |

Three more properties work although the DESIGN.md format doesn't define them yet. `lint` warns about them, which is fine:

- `shadow`: a CSS box-shadow, e.g. `0 1px 2px rgba(0, 0, 0, 0.06)`, or `none`.
- `borderWidth`: e.g. `2px`, or `0` for no outline.
- `borderColor`: a colour reference, e.g. `"{colors.ink}"`, or a theme variable such as `var(--border)`, which follows light and dark mode.

### What CI checks

- `copy-any-ui lint` finds no errors.
- There's at least one motion token.
- Text reads well in both modes, and in each mode no more than 3 colours need adjusting for it. Chart colours don't count.

### Light and dark

Both modes are built from one palette. To choose the other mode's colours yourself, add them with a suffix: a light design can set `canvas-dark`, `on-dark`, `primary-dark`, `on-primary-dark` and `error-dark`; a dark design the same with `-light`. Anything you leave out is derived.

### Inspired-by designs

A design can follow the look of a product you admire, as long as it:

- **has its own name.** Not the product's name, and nothing that could pass for it.
- **says so in the description**, e.g. "Inspired by Acme's dashboard.", and nowhere else.
- **uses no logos, images or proprietary fonts.** Pick an open font that feels close.
- **is written from your own observation.** Never copy tokens from another collection or from the product's code.

Designs that would confuse people about who made them, or that a product asks us to remove, come out of the gallery.

By adding a design you agree to share it under the [MIT License](LICENSE).

## Add a phone screen

Made a screen for a phone app that others could start from? Put it in the library.

1. **Write it** in an Expo app of your own, in `components/blocks/<name>/`. [`screens/dog-day`](screens/dog-day) shows the shape:

   | File | What it holds |
   | --- | --- |
   | `index.tsx` | The screen as the default export, with its sample names and prices at the top |
   | `theme.ts` | Its colours and fonts |
   | `pictures/` | Its pictures as WebP, loaded with `require("./pictures/name.webp")` |

   It imports only its own files and packages, never `@/…`. Use packages that `npx expo install` knows, and as few as you can.
   An app of several pages has one file per page beside them. Its component takes `start`, the page to open, and the phone's back button goes back through its pages first. [`screens/card-and-cash`](screens/card-and-cash) shows how.
2. **Copy the folder** to `screens/<name>/` and add a `block.json`: `name`, `title`, `about` (one or two sentences), `"kind": "screens"`, `component`, the `dependencies` it imports, every file in `files`, `"pictures": []`, and where each picture comes from in `credits`. For an app, also name its `pages`, the first one first.
3. **List it** with `cargo test --test gallery -- --ignored`, which writes `screens/registry.json`.
4. **Try it** in a new app: `COPY_ANY_UI_HOME=. cargo run -- add <name> --cwd ../my-app`.
5. **Open a pull request** with pictures from a small phone and a large one, and a short recording if it moves.

We look for one strong idea, few things on the screen and a motion that feels good under the finger. A screen also has to:

- fit phones from 320 × 568 to 430 × 932 points, clear of the notch and the home bar
- have touch targets of at least 44 × 44 points and text that is easy to read on its background
- work with a screen reader, and stand still when the phone asks for less motion
- **be yours:** your own design, not a copy of an app you know, with pictures that anyone may use in their own product

## Code of conduct

Everyone here follows the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
