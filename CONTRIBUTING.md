# Contributing to drapeui

Thanks for helping! This guide gets you from clone to pull request.

## Ways to help

- **Share an idea or a question** in [Discussions](https://github.com/poyrazavsever/drapeui/discussions).
- **Fix a bug or build a feature.** Look for [`good first issue`](https://github.com/poyrazavsever/drapeui/labels/good%20first%20issue) and [`help wanted`](https://github.com/poyrazavsever/drapeui/labels/help%20wanted).
- **Add a design to the gallery.** See [Add a design](#add-a-design) below.
- **See what's planned.** Everything before the first release is in [the v0.1 roadmap](https://github.com/poyrazavsever/drapeui/issues/36).

Planning something bigger? Open an issue first so we can agree on the approach before you write a lot of code.

## Setup

You need [Node.js](https://nodejs.org) 22 or newer and [pnpm](https://pnpm.io) 10.

```sh
git clone https://github.com/poyrazavsever/drapeui.git
cd drapeui
pnpm install
```

## Everyday commands

| Command          | What it does                             |
| ---------------- | ---------------------------------------- |
| `pnpm build`     | Build every package                      |
| `pnpm test`      | Run the tests                            |
| `pnpm typecheck` | Check types                              |
| `pnpm check`     | Lint and format check (Biome)            |
| `pnpm format`    | Fix formatting                           |
| `pnpm changeset` | Describe a change to a published package |

## Layout

```
packages/   libraries and the CLI
apps/       the showcase app designs are tried on, and the drapeui.com site
designs/    community design gallery
assets/     brand files
```

## Pull requests

- One change per pull request.
- Run `pnpm check`, `pnpm typecheck` and `pnpm test` before you push. CI runs them too.
- If your change affects a published package, add a changeset with `pnpm changeset`.
- Fill in the pull request template: what changed, why, and how you checked it.

## Add a design

Designs live in [`designs/`](designs), one folder each, and anyone can add one.

1. Propose it with the [design submission form](https://github.com/poyrazavsever/drapeui/issues/new?template=design_submission.yml) if you'd like feedback first.
2. Add `designs/<name>/DESIGN.md`, following [the gallery rules](designs/README.md#add-a-design).
3. Try it on the showcase app: `pnpm --filter @drapeui/showcase try-designs <name>` builds it with your design and saves light and dark screenshots in `apps/showcase/screenshots/`.
4. Open a pull request. No changeset is needed for designs.

## Code of conduct

Everyone here follows the [Code of Conduct](https://github.com/poyrazavsever/.github/blob/main/CODE_OF_CONDUCT.md).
