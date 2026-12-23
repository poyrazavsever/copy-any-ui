# Design gallery

Ready-to-use designs, one folder each. Apply any of them by folder name:

```sh
npx drapeui apply <name>
```

Every design has motion tokens, passes the contrast checks and is MIT licensed.

## Add a design

Got a look you love? Share it.

1. **Propose it** with the [design submission form](https://github.com/poyrazavsever/drapeui/issues/new?template=design_submission.yml). This step is optional, but it's the fastest way to get feedback before you write the whole file.
2. **Add a folder** `designs/<name>/` with a `DESIGN.md`. A `preview.png` of an app wearing the design is welcome too.
3. **Try it** on [the showcase app](../apps/showcase): `pnpm --filter @drapeui/showcase try-designs <name>` builds it with your design and saves light and dark screenshots. Or apply it to your own app with `npx drapeui apply ./designs/<name>/DESIGN.md`.
4. **Open a pull request.** CI checks the design (see below).

### The folder

```
designs/
  sea-glass/
    DESIGN.md      required
    preview.png    optional, 1600 × 1000 or close
```

The folder name is what people type in `drapeui apply <name>`. It must be lower-case kebab case: letters, digits and dashes, starting with a letter or digit, at most 64 characters.

### The DESIGN.md

It follows [the DESIGN.md format](https://github.com/google-labs-code/design.md). The front matter must include:

| Field         | What it's for                                                         |
| ------------- | --------------------------------------------------------------------- |
| `name`        | The design's display name, e.g. `Sea Glass`                           |
| `description` | One or two sentences on how it looks and feels                        |
| `colors`      | At least a background, a text colour and a primary colour             |
| `motion`      | At least one token with a `duration`, so the design moves on purpose  |

`typography`, `rounded`, `spacing` and `components` are recommended. After the front matter, write the prose sections in this order: Overview, Colors, Typography, Layout, Shapes, Motion, Components, and Do's and Don'ts. Keep them short and concrete.

### Components

Component tokens change the parts of the app, not only its colours. with shadcn/ui, drapeui applies these to the matching components:

| Token                                   | What it changes                                                      |
| --------------------------------------- | -------------------------------------------------------------------- |
| `button-primary` (or `button`)          | `height` (every button size scales with it), `padding`, `rounded`, `typography` weight and letter spacing |
| `input` (or `text-field`)               | `height`, `padding`, `rounded`                                       |
| `card`                                  | `padding`, `rounded`                                                 |
| `badge` (or `chip`, `tag`)              | `padding`, `rounded`, `height`                                       |

drapeui also reads three properties the DESIGN.md format doesn't define yet. The official linter warns about them, which is fine:

- `shadow`: a CSS box-shadow, e.g. `0 1px 2px rgba(0, 0, 0, 0.06), 0 8px 24px rgba(0, 0, 0, 0.08)`, or `none`.
- `borderWidth`: e.g. `2px`, or `0` for no outline.
- `borderColor`: a colour reference, e.g. `"{colors.ink}"`, or a theme variable such as `var(--border)` or `var(--foreground)`, which follows light and dark mode.

On buttons, depth goes on solid and outlined buttons only; ghost and link buttons stay flat.

### What CI checks

- The file is valid: `npx -p @google/design.md designmd lint designs/<name>/DESIGN.md` shows no errors.
- The folder name follows the rules above.
- There's at least one motion token.
- The showcase app builds with the design applied.
- The colours work: in each mode, drapeui adjusts no more than 3 colours to make text readable. Chart colours don't count.

### Light and dark

drapeui builds both modes from one palette. To choose the other mode's colours yourself, add them with a suffix: a light design can set `canvas-dark`, `on-dark`, `primary-dark`, `on-primary-dark` and `error-dark`; a dark design the same with `-light`. Anything you leave out is derived.

### Inspired-by designs

A design can follow the look of a product you admire, as long as it:

- **has its own name.** Not the product's name, and nothing that could pass for it.
- **says so in the description**, e.g. "Inspired by Acme's dashboard.", and nowhere else.
- **uses no logos, images or proprietary fonts.** Pick an open font that feels close.
- **is written from your own observation.** Never copy tokens from another collection or from the product's code.

Designs that would confuse people about who made them, or that a product asks us to remove, come out of the gallery.

### License

By adding a design you agree to share it under the [MIT License](../LICENSE).
