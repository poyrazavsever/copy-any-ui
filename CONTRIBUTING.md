# Contributing to copy-any-ui

Thanks for helping! This guide gets you from clone to pull request.

## Ways to help

- **Share an idea or a question** in [Discussions](https://github.com/poyrazavsever/copy-any-ui/discussions).
- **Fix a bug or build a feature.** Look for [`good first issue`](https://github.com/poyrazavsever/copy-any-ui/labels/good%20first%20issue) and [`help wanted`](https://github.com/poyrazavsever/copy-any-ui/labels/help%20wanted).
- **Add a design to the gallery.** See [Add a design](#add-a-design) below.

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
skills/     what coding agents read
npm/        the npm package: a launcher and the built program
```

## Pull requests

- One change per pull request.
- Run `cargo fmt`, `cargo clippy --all-targets` and `cargo test` before you push. CI runs them on Linux, macOS and Windows.
- Fill in the pull request template: what changed, why, and how you checked it.

## Add a design

Got a look you love? Share it.

1. **Propose it** with the [design submission form](https://github.com/poyrazavsever/copy-any-ui/issues/new?template=design_submission.yml). This step is optional, but it's the fastest way to get feedback before you write the whole file.
2. **Add** `designs/<name>/DESIGN.md`. The folder name is what people type in `copy-any-ui apply <name>`: lower-case letters, digits and dashes, at most 64 characters.
3. **Try it** on an app of your own: `cargo run -- apply ./designs/<name>/DESIGN.md --cwd ../my-app`.
4. **Open a pull request** with a screenshot in light and dark mode.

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

## Code of conduct

Everyone here follows the [Code of Conduct](.github/CODE_OF_CONDUCT.md).
