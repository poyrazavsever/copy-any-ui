# Navigation

The header sets the tone before anything else loads. Keep it short: logo, up to five links, one action.

## nav/plain-bar

Logo left, links centre or right, primary button right. A hairline border or none. Static at the top.

- **Character:** any. The safe default.
- **Fits:** most pages, especially dense or trustworthy designs.
- **Motion:** none beyond link hover colour.

## nav/floating-pill

The header floats a little below the top edge as a rounded pill with a translucent background and backdrop blur, and stays on screen while scrolling.

- **Character:** modern, lively, medium boldness.
- **Fits:** SaaS and product pages on light or dark designs with generous radius.
- **Motion:** on scroll it shrinks slightly and its background becomes more opaque, over the design's base duration.
- **Seen on:** many modern product sites, Vercel and Linear among them, use a sticky, blurred header.
- **Avoid when:** the design's radius is small or sharp (ledger, terminal). Use `nav/plain-bar`.

## nav/mega-menu

Product links open a large panel with grouped items, each with an icon, a title and one line of description.

- **Character:** trustworthy, dense, enterprise.
- **Fits:** products with many parts (payments, platforms, suites).
- **Motion:** the panel fades and moves 4–8px; the highlight slides between items.
- **Seen on:** Stripe's product menu, a well-known example of a grouped, animated mega menu.
- **Avoid when:** there are fewer than eight destinations.

## nav/minimal-mark

Just the logo and one link or button. Sometimes the menu sits behind a single "Menu" button.

- **Character:** editorial, studio, portfolio. Quiet and bold.
- **Fits:** portfolios, agencies, launches with one goal.
- **Motion:** the menu opens as a full-screen panel with a staggered list.

## Navigation and motion

- The header never animates on load. People need it immediately.
- A sliding underline or pill under the active link is a good small signature for lively designs.
- On mobile, the menu button is at least 44px, and the open menu traps focus and closes with Escape.
