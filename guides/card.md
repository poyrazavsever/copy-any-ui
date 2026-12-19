# Cards

A card is a promise: this box is one thing, and touching it does one thing. Good card motion keeps that promise visible. It answers the pointer without moving the cards around it, opens into more without losing your place, and sorts, chooses or dismisses without anything jumping. This guide covers fourteen card patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-20**, then looked at by a person. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/card).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Make a pricing or feature card feel physical | [Tilts toward the pointer](#tilts-toward-the-pointer) | Conditional |
| Make a row of feature cards feel alive | [A light that follows the pointer](#a-light-that-follows-the-pointer) | Works |
| Show which project card the pointer is on | [The picture zooms, the card stays](#the-picture-zooms-the-card-stays) | Works |
| Show a short back side: a bio, a definition | [Turns over](#turns-over) | Works |
| Mark one featured plan | [A light runs around the border](#a-light-runs-around-the-border) | Conditional |
| Hold the place while cards load | [Skeletons the size of the cards](#skeletons-the-size-of-the-cards) | Works |
| Look at one item closely without leaving the page | [Opens into a larger view](#opens-into-a-larger-view) | Works |
| Sort a few items quickly | [A deck you sort by swiping](#a-deck-you-sort-by-swiping) | Works |
| Hint that a stack holds several examples | [A pile that fans out](#a-pile-that-fans-out) | Works |
| Choose one plan or option | [Cards you choose one of](#cards-you-choose-one-of) | Works |
| Let people clear notifications | [Dismissed cards close the gap](#dismissed-cards-close-the-gap) | Works |
| Open a few big picture panels | [Panels that widen in a row](#panels-that-widen-in-a-row) | Conditional |
| Show a summary on hover | [Opens a little more on hover](#opens-a-little-more-on-hover) | Conditional |

## Rules that hold for all of them

1. **A card's motion never moves or covers its neighbours.** Lift, tilt, zoom and light stay inside the card's own box: the neighbours moved 0px in every browser. Where a card must change size (opening more, a row of panels), it changes smoothly, never in one jump.
2. **A clickable card is a link or a button, not a box with a click handler.** Put the link on the title and stretch it over the card with `::after` (the [lift](../skills/drapeui-motion/recipes/card/lift.md) recipe shows how): one tab stop, a short name for screen readers, and inner links keep their own click.
3. **Hover effects live in `@media (hover: hover)`, and keyboard focus gets the same treatment.** Use `:has(:focus-visible)`, not `:focus-within`: a tap on a phone focuses a link, and `:focus-within` left the fan open after a tap.
4. **Anything that opens moves focus in, and gives it back.** The larger view takes focus and returns it to the card; a dismissed card hands focus to the next one; an emptied deck focuses Start over.
5. **Pointer gestures have buttons too.** Swiping has Skip and Keep and the arrow keys; nothing is only a gesture.
6. **Reduced motion keeps the change, drops the travel.** Cards don't move or grow; shadows, colours and checks still change, and dialogs fade.

## What we measured

On each pattern's lab page (`/lab/card/<pattern>`):

- **Answers and returns:** whether the card changes under the pointer, how long it takes to settle, and whether it comes back exactly.
- **Neighbours:** how far the other cards move, and how much the active card covers them, while it's active.
- **Keyboard:** whether Tab reaches it and focus shows the same as hover.
- **Touch:** sideways overflow on a 375px phone, and whether a tap leaves a hover effect stuck.
- **Smoothness:** slow frames (over 50ms) while the pointer sweeps across, with the CPU slowed 4× (Chromium).
- **Layout shift** in Chromium.
- **Pattern checks:** the dialog's focus, Escape, backdrop and name; the swipe threshold, buttons, arrow keys and announcements; the radio group's name and arrow keys; where focus goes after a dismissal and how smoothly the list closes.

## The components

| Component | What it does |
| --- | --- |
| [`Tilt`](../skills/drapeui-motion/recipes/card/tilt.md) | tilts toward the pointer, with glare |
| [`Spotlight`](../skills/drapeui-motion/recipes/card/spotlight.md) | a light that follows the pointer |
| [`HoverZoom`](../skills/drapeui-motion/recipes/hover/hover-zoom.md) | the picture zooms inside the card |
| [`Flip`](../skills/drapeui-motion/recipes/card/flip.md) | turns over to show its back |
| [`GlowBorder`](../skills/drapeui-motion/recipes/button/glow-border.md) | a light runs around the border |
| [`Shimmer`](../skills/drapeui-motion/recipes/button/shimmer.md) | the skeleton shapes |
| [`ExpandCard`](../skills/drapeui-motion/recipes/card/expand-card.md) | opens into a larger view |
| [`SwipeDeck`](../skills/drapeui-motion/recipes/card/swipe-deck.md) | a deck sorted by swiping |
| [`FanCards`](../skills/drapeui-motion/recipes/card/fan-cards.md) | a pile that fans out |
| [`SelectCards`](../skills/drapeui-motion/recipes/card/select-cards.md) | cards you choose one of |
| [`DismissList`](../skills/drapeui-motion/recipes/card/dismiss-list.md) | dismissed cards close the gap |
| [`ExpandRow`](../skills/drapeui-motion/recipes/card/expand-row.md) | panels that widen in a row |

## Cards that answer the pointer

### Tilts toward the pointer

**Conditional.** The card leans toward the pointer with a soft glare and settles flat when it leaves. It answered in 125–152ms in all three browsers, with 1 slow frame in 32 under a 4× slower CPU. Conditional because it exists only for a mouse: there's no keyboard or touch equivalent, so use it on cards that are decoration, never as the only sign a card is clickable.

Use [`Tilt`](../skills/drapeui-motion/recipes/card/tilt.md).

### A light that follows the pointer

**Works.** A soft light follows the pointer across a row of cards, and the edge glows where it's closest. Only paint changes: 0 slow frames, neighbours untouched. Like tilt it's a mouse-only touch, so keep it on cards that don't need it to be understood.

Use [`Spotlight`](../skills/drapeui-motion/recipes/card/spotlight.md).

### The picture zooms, the card stays

**Works.** Only the picture inside the card pushes in, clipped by the card.

- Neighbours moved 0px; the zoom settles in about 0.6s, slow enough to feel calm.
- The first test found that keyboard focus on the card's link didn't zoom the picture, because the link wasn't around it. `HoverZoom` now also answers focus on any link in its card; focus matched hover in Chromium and Firefox.

Use [`HoverZoom`](../skills/drapeui-motion/recipes/hover/hover-zoom.md).

### Turns over

**Works.** Click, Enter or Space turns the card over; again turns it back. Enter and Space both worked in all three browsers, and only the face that shows is read out.

Use [`Flip`](../skills/drapeui-motion/recipes/card/flip.md).

### A light runs around the border

**Conditional.** A light circles the featured plan's border. It moves forever, so: one per page, and it stops with reduced motion, which it did in all three browsers.

Use [`GlowBorder`](../skills/drapeui-motion/recipes/button/glow-border.md).

## Loading

### Skeletons the size of the cards

**Works.** Grey shapes stand in while cards load, the same size as the cards. When the words arrived, the cards' heights didn't change in any browser, and the layout shift was 0. The list says `aria-busy` while it loads. A skeleton of a different size is worse than none: it moves everything when the content lands.

Use [`Shimmer`](../skills/drapeui-motion/recipes/button/shimmer.md) for the shapes.

## Cards that open

### Opens into a larger view

**Works.** The card grows out of its place into a larger view over a dimmed page, and shrinks back into it.

- **The founder's catch:** the first version scaled an empty panel and faded the words in later, so while it grew and shrank, the card went completely white. Now the panel is never scaled: it slides from the card's spot while a clip opens from the card's size to its own. A copy of the card on top fades as it opens, so the card turns into the panel.
- It's a modal dialog named by the project. Focus moved in, and Escape, the backdrop and Close all closed it, in all three browsers.
- **The test's catch:** focus didn't come back to the card. The card is hidden while the panel is open, and a hidden element can't take focus. It's now shown first, then focused.
- Settles in about 0.35s; with reduced motion it fades in about 0.16–0.19s.

Use [`ExpandCard`](../skills/drapeui-motion/recipes/card/expand-card.md).

### Opens a little more on hover

**Conditional.** Rest on a card, or Tab to it, and it opens smoothly to show a short summary; the section below glides down with it.

- The first version showed the summary with `display`, and the founder saw the row jump open. Animating `grid-template-rows` from `0fr` to `1fr` makes it grow in about 0.23s.
- Conditional because the page below still moves, 44px here: Chromium counted a layout shift of 0.0034 (small, but not zero). Put it where nothing important sits under the cards.

The lab page shows the CSS; the same technique closes the gap in [`DismissList`](../skills/drapeui-motion/recipes/card/dismiss-list.md).

### Panels that widen in a row

**Conditional.** The panel under the pointer or focus widens to four times the others and shows its words; on phones they stack.

- **The founder's catch:** the titles sat at different heights. Each panel's words hung from the bottom, and descriptions of different lengths lifted their titles differently. The words now hang from a fixed line, and the descriptions keep one width in every panel.
- Conditional because widening one panel moves the others. Chromium counted 0.09–0.11 of layout shift, at the edge of what counts as good. No slow frames.

Use [`ExpandRow`](../skills/drapeui-motion/recipes/card/expand-row.md).

## Sorting, choosing, dismissing

### A deck you sort by swiping

**Works.** The cards behind peek out above the top one. Drag it sideways and it tilts and stamps Keep or Skip, while the next card moves forward into its place. Past a third of the width it flies off; short of that it springs back.

- **The founder's catch:** the first deck showed nothing behind the top card, and nothing moved forward. The stack now peeks out, and dragging pulls the next card forward step by step.
- **The test's catch:** in WebKit a quick 40px drag counted as a flick and threw the card. A flick now has to travel at least 80px. In all three browsers a short drag sprang back and a long one decided.
- The buttons and the arrow keys decided too; each decision was announced ("Skip: Ledger"), and when the deck emptied, focus moved to Start over.

Use [`SwipeDeck`](../skills/drapeui-motion/recipes/card/swipe-deck.md).

### A pile that fans out

**Works.** The pile fans out like a hand on hover or keyboard focus.

- Two fixes from the test. A tap on a phone left it fanned (`:focus-within`), so it now fans on `:has(:focus-visible)`. And in WebKit the half-fanned pile ran off a phone screen, so it fans less there.
- No slow frames.

Use [`FanCards`](../skills/drapeui-motion/recipes/card/fan-cards.md).

### Cards you choose one of

**Works.** The chosen card takes the theme colour and a check springs into its corner. They're real radio buttons: screen readers heard `group "Plan"` and each option as a radio, and the arrow keys moved the choice, in all three browsers.

Use [`SelectCards`](../skills/drapeui-motion/recipes/card/select-cards.md).

### Dismissed cards close the gap

**Works.** A dismissed notification slides aside and fades, then the list closes over 9–10 steps of height instead of jumping.

- Focus moved to the next card's dismiss button, and a live region said "Dismissed New comment", in all three browsers.
- Layout shift was 0, because the change follows a click.
- With reduced motion the card was gone within 150ms.

Use [`DismissList`](../skills/drapeui-motion/recipes/card/dismiss-list.md).

## What the tests didn't cover

- **Real screen readers.** The tests read the accessibility tree; VoiceOver, NVDA and JAWS were not run.
- **Real phones and real fingers.** Touch was emulated, and swipes were mouse drags.
- **WebKit and Tab.** WebKit, like Safari, doesn't Tab to links by default, so the keyboard checks on link cards didn't run there.
- **Long lists.** The lists had three or four cards; a grid of a hundred cards with these effects was not measured.
