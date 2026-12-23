# Features

How the product works and why it's better. The most common AI tell lives here: a 3×2 grid of identical cards, each with an icon in a circle, a two-word title and a vague sentence. Every variant below avoids it by giving features different weights.

## features/bento

A grid of tiles in different sizes: one or two large tiles that show the product, smaller ones that state a fact or show a detail.

- **Character:** modern, medium density, any temperature. Lively or calm.
- **Fits:** products with one big feature and several smaller ones.
- **Layout:** a 6- or 12-column grid; tiles span 2–4 columns and 1–2 rows. Tile size follows importance, not symmetry. Each tile has one idea and a real visual: a UI crop, a number, a small chart.
- **Motion:** tiles reveal on scroll with a short stagger. On dark designs, a spotlight card for the large tiles.
- **Seen on:** Apple's feature grids, where tiles of different sizes each sell one thing.
- **Avoid when:** every feature really is equally important. Use `features/list-with-visual`.

## features/alternating-rows

Each feature gets a full-width row: text on one side, a large visual on the other, sides alternating.

- **Character:** friendly, storytelling, familiar. Calm or lively.
- **Fits:** 3–5 features that each need explaining.
- **Layout:** text 5/12, visual 7/12. A small eyebrow label, a headline that states the benefit, two lines of body, an optional link.
- **Motion:** the visual rises slightly as it enters; nothing else.
- **Avoid when:** there are more than five features. It becomes a long scroll of sameness.

## features/sticky-story

The text column scrolls through steps while the visual stays pinned and changes with each step.

- **Character:** editorial, premium, high boldness. Calm.
- **Fits:** a workflow or a product with a clear sequence (import → organise → share).
- **Layout:** `position: sticky` visual on one side, 3–5 text steps on the other, each at least one screen tall. The active step is full colour, others muted.
- **Motion:** crossfade between visuals as each step crosses the middle of the screen. Reduced motion: show the visuals inline with each step.
- **Seen on:** Apple's scroll-driven product stories, where the product stays still while the story moves around it.
- **Avoid when:** on mobile; collapse it into `features/alternating-rows`.

## features/list-with-visual

A compact list of features on one side (title + one line each), and one visual that changes as you hover or select a feature.

- **Character:** technical, trustworthy, medium density.
- **Fits:** many small features that share one screen (settings, integrations, API capabilities).
- **Motion:** a sliding highlight on the active item; the visual crossfades.
- **Seen on:** Stripe's product pages, which pair short feature lists with a code sample or UI that updates.

## features/code-first

Each feature is shown as a short code sample next to its result.

- **Character:** developer, technical, dense. Lively.
- **Fits:** APIs, SDKs, CLIs, libraries.
- **Layout:** tabs for languages or frameworks; the code block uses the design's mono face and a theme that matches light and dark mode; the result is a real output or screenshot.
- **Seen on:** developer platforms that show a few lines of code and the result side by side.

## features/comparison

A table: this product against "the old way" or against alternatives, with clear yes/no marks.

- **Character:** confident, trustworthy, dense.
- **Fits:** when visitors already use something else.
- **Rule:** be fair and specific. Name categories ("spreadsheets", "agencies"), not competitors, unless you can back up every cell.
