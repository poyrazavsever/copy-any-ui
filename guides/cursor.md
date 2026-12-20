# Cursors

The pointer is the one part of the screen that is the person's own hand. Effects around it can make a site feel alive and responsive, or they can make pointing harder. The line is simple: add to the cursor, never replace it, never slow it down, and step aside on touch screens where there is no cursor at all. This guide covers seven patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-20**. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/cursor).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| A portfolio that feels alive under the pointer | [A ring that follows the pointer](#a-ring-that-follows-the-pointer) | Conditional |
| Say what a click on a big picture does | [The cursor says what a click does](#the-cursor-says-what-a-click-does) | Conditional |
| A small reward for a click | [A spark where you click](#a-spark-where-you-click) | Works |
| Show a lot of pictures playfully | [Pictures trail the pointer](#pictures-trail-the-pointer) | Conditional |
| Before and after, sketch and final | [A lens that shows what's underneath](#a-lens-that-shows-whats-underneath) | Works |
| A button that leans toward the pointer | [Magnetic](../skills/drapeui-motion/recipes/button/magnetic.md), in the [buttons guide](button.md) | — |
| A picture beside a list of names | [Hover preview](../skills/drapeui-motion/recipes/hover/hover-preview.md), in the [hover guide](hover.md) | — |
| — | [A dot that replaces the cursor](#a-dot-that-replaces-the-cursor) | Doesn't work |
| — | [A cursor effect on a phone](#a-cursor-effect-on-a-phone) | Doesn't work |

## Rules that hold for all of them

1. **The system cursor stays.** Effects sit beside it. In every working pattern the link kept its normal pointer cursor; only the anti-pattern set `cursor: none`.
2. **Never between the hand and the target.** Every effect has `pointer-events: none`, so the click lands on what's under it: clicks reached the link in every pattern, in every browser.
3. **Mouse only.** Check `(hover: hover) and (pointer: fine)` and the event's `pointerType`. On an emulated phone the ring never showed, the trail made 0 pictures, and the lens stayed closed after a tap.
4. **Nothing that matters lives only in the effect.** A "View" label repeats what the link says; the lens has a button that shows the whole second layer.
5. **Reduced motion: no trails and no bursts.** The ring sits exactly on the pointer (1px), sparks and pictures don't appear.
6. **Clean up.** Effects that add elements remove them: 20 rapid clicks left 0 sparks, a full sweep left 0 pictures.

## What we measured

On each pattern's lab page (`/lab/cursor/<pattern>`):

- **Lag:** how far the ring or stand-in cursor is from the pointer 50ms and 400ms after a quick move.
- **Over a link:** whether the ring grows or shows its label, and the link's own cursor.
- **Clicks:** whether a click lands on the link under the effect.
- **Clean-up:** sparks and pictures on screen during and after use; sparks actually painted, not only present.
- **Smoothness:** slow frames (over 50ms) while the pointer sweeps back and forth, CPU slowed 4× (Chromium).
- **Reduced motion, touch** (a tap on a 375px emulated phone), and layout shift.

## Around the pointer

### A ring that follows the pointer

**Conditional.** A soft ring trails the pointer and grows over links. It was 36–45px behind 50ms after a quick move and caught up by 400ms, with 0 slow frames. Conditional because it's for sites where the pointer is part of the feel (a portfolio, a studio), not apps where people point at small things fast; a trailing shape there is a distraction.

Use [`CursorFollower`](../skills/drapeui-motion/recipes/cursor/cursor-follower.md).

### The cursor says what a click does

**Conditional.** Over a project picture the ring becomes a pill that says View. It's a hint for big, ambiguous targets (a picture, a video, a carousel you drag), and only works as a hint: the link's own text must say the same, because keyboard and touch users never see the pill.

Use [`CursorFollower`](../skills/drapeui-motion/recipes/cursor/cursor-follower.md) with `data-cursor-label`.

### A spark where you click

**Works.** A small burst of lines from the click point. The button under it still got its click and focus, and the sparks cleaned themselves up. The first build drew nothing: the spark SVG was 0 × 0 and browsers don't paint a zero-size SVG, even with `overflow: visible`. The test now checks that pixels change, not just that the element exists. Keep it for celebrations, not routine clicks.

Use [`ClickSpark`](../skills/drapeui-motion/recipes/cursor/click-spark.md).

### Pictures trail the pointer

**Conditional.** Pictures drop along the pointer's path and fade. A full sweep made exactly 8 (the limit) and none were left after 1.5s. Conditional because it's loud and decorative: a photographer's landing page, never over text people need to read, and the work must be shown properly elsewhere.

Use [`ImageTrail`](../skills/drapeui-motion/recipes/cursor/image-trail.md).

### A lens that shows what's underneath

**Works.** A circle around the pointer shows the finished design under its wireframe. Only a mask moves. The button showed the whole layer from the keyboard (`aria-pressed` toggled) in all three browsers, so the lens is a way to explore and the button is the way to see.

Use [`RevealLens`](../skills/drapeui-motion/recipes/cursor/reveal-lens.md).

## Two ways it goes wrong

### A dot that replaces the cursor

**Doesn't work.** The real cursor is hidden and a dot stands in for it, easing toward the pointer. 50ms after a move the dot was 306–343px away from where the hand actually was, and still 74–94px off after 400ms. People click where they see the dot, so they miss. It ignored reduced motion too (437–465px off).

### A cursor effect on a phone

**Doesn't work.** A follower with no check for touch: on a phone there's no cursor to follow, so the ring jumps to each tap and stays there, a mark stuck on the page. It stayed visible after a tap in Chromium and WebKit.

## The components

| Component | What it does |
| --- | --- |
| [`CursorFollower`](../skills/drapeui-motion/recipes/cursor/cursor-follower.md) | a ring that trails the pointer, grows over links, and can show a label |
| [`ClickSpark`](../skills/drapeui-motion/recipes/cursor/click-spark.md) | a burst of lines from the click |
| [`ImageTrail`](../skills/drapeui-motion/recipes/cursor/image-trail.md) | pictures along the pointer's path |
| [`RevealLens`](../skills/drapeui-motion/recipes/cursor/reveal-lens.md) | a circle that shows a second layer |

## What the tests didn't cover

- **Feel.** Whether a ring "feels" right is about its size, lag and colour against the design; the numbers only say how far behind it is.
- **Pens and touchpads.** A pen hovering over a tablet reports `pointer: fine`; it wasn't tested.
- **Real phones.** Touch was emulated.
- **High-refresh screens.** The ring eases per frame, so on a 120Hz screen it catches up twice as fast; the tests ran at 60Hz.
