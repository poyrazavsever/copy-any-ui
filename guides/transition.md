# Page transitions

A page transition answers one question: where did I just go? A good one keeps you oriented. The picture you clicked becomes the next page's picture, the page slides the way the menu reads, the header you'll use again never moves. Then it gets out of the way, quickly, because while it plays the page can't be used. This guide covers nine patterns, each built on the browser's View Transitions API and tested in Chromium, Firefox and WebKit on **2026-12-20**. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/transition).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| A quiet change between any two pages | [The pages crossfade](#the-pages-crossfade) | Works |
| Pages that sit in an order: steps, a menu | [Pages slide the way you're going](#pages-slide-the-way-youre-going) | Works |
| Go from a list to one item without losing it | [The picture grows into the next page](#the-picture-grows-into-the-next-page) | Works |
| A big moment on a showy site | [The next page opens from your click](#the-next-page-opens-from-your-click) | Conditional |
| A page turn with a sense of place | [The next page is uncovered](#the-next-page-is-uncovered) | Conditional |
| Say that a slow page is on its way | [A bar while the next page loads](#a-bar-while-the-next-page-loads) | Works |
| Tabs inside a page | [Tab panels slide from the side you picked](#tab-panels-slide-from-the-side-you-picked) | Works |
| — | [A transition that makes you wait](#a-transition-that-makes-you-wait) | Doesn't work |
| — | [The page changes, focus doesn't follow](#the-page-changes-focus-doesnt-follow) | Doesn't work |

## Rules that hold for all of them

1. **Short: around 300ms.** While a view transition plays, the browser ignores clicks. In the lab, a second click 120ms into a 360ms transition was lost in every pattern, in all three browsers. A transition is a pause you force on everyone; keep it brief.
2. **Focus moves to the new page's heading.** Give the heading `tabIndex={-1}` and focus it after the change. Then keyboard users continue from the new page, and a screen reader announces where they are. Measured: focus landed on the new heading after mouse and keyboard navigation, in all three browsers.
3. **What stays the same, stays still.** Give the header its own `view-transition-name` and only the page area moves.
4. **Reduced motion turns every kind into a short crossfade.** Nothing slides, grows or opens; the change still has a soft edge. It measured 123–159ms across the three browsers.
5. **It's an enhancement.** Where the API is missing, the page simply changes. All three engines in the test supported same-document view transitions; older browsers just skip the animation.
6. **A slow page gets a progress signal, not a longer animation.** Never stretch a transition to cover loading.

## What we measured

On each pattern's lab page (`/lab/transition/<pattern>`), a small four-page site inside a window:

- **Duration:** how long the transition ran, opening a project and going back.
- **What morphs:** which named elements the browser animated on their own (the shared picture and title, the page area, the header).
- **Second click:** a click on the menu 120ms into a transition: does it count?
- **Focus:** where focus is after the change by mouse and by keyboard, and where the next Tab goes.
- **Direction:** forward when going right in the menu, back when going left.
- **Reduced motion:** the kind it switched to and how long it ran.
- **Progress bar:** shown for a 1.2s load, never shown for an 80ms one, gone afterwards.
- **Layout shift** in Chromium, sideways overflow and a tap on a 375px phone.

## Between pages

### The pages crossfade

**Works.** The old page fades into the new one in about 340–400ms; parts that don't change, like the header, look perfectly still because they're the same pixels. The browser's default, with the theme's timing.

Use [`changePage`](../skills/drapeui-motion/recipes/transition/view-transition.md) with `kind: "fade"`.

### Pages slide the way you're going

**Works.** Going right in the menu slides the page in from the right, going back slides it in from the left; the header has its own name and doesn't move. The direction was right both ways in all three browsers, and only the page area and the header were animated as their own groups.

Use [`changePage`](../skills/drapeui-motion/recipes/transition/view-transition.md) with `kind: "forward"` or `"back"`.

### The picture grows into the next page

**Works.** The project's picture and title on the list share a name with the picture and title on the project page, so the browser morphs one into the other: the picture grows into place, and shrinks back when you go back. The test saw both named groups animate in all three browsers. It's the most useful of these: your eye never loses the thing you clicked.

Names must be unique on a page: name only the item that's about to move, or give each item its own name, as the lab does.

Use [`sharedName`](../skills/drapeui-motion/recipes/transition/view-transition.md).

### The next page opens from your click

**Conditional.** The new page grows out of the point you clicked as a circle. It's longer by nature (about 500ms, to cover the farthest corner) and loud, so keep it for a few big moments on a showy site, not for every link in an app.

Use [`changePage`](../skills/drapeui-motion/recipes/transition/view-transition.md) with `kind: "circle"`.

### The next page is uncovered

**Conditional.** The new page is uncovered from left to right, like a sheet pulled across. Same length and same caution as the circle: a portfolio or a story, not an app.

Use [`changePage`](../skills/drapeui-motion/recipes/transition/view-transition.md) with `kind: "wipe"`.

### A bar while the next page loads

**Works.** A thin bar creeps across the top while a slow page loads, then fills and fades. It waits 150ms before showing, so the 80ms page never showed it in any browser, and it was gone after every load. It creeps toward 90% and only fills when the page has arrived.

Use [`RouteProgress`](../skills/drapeui-motion/recipes/transition/route-progress.md).

## Inside a page

### Tab panels slide from the side you picked

**Works.** Pick a tab to the right and the panel comes from the right; to the left, from the left. The underline glides to the new tab. The panel settled in 300ms with no layout shift; the arrow keys moved between tabs; the panel is named by its tab. With reduced motion the panel only fades.

Use [`SlideTabs`](../skills/drapeui-motion/recipes/transition/slide-tabs.md).

## Two ways it goes wrong

### A transition that makes you wait

**Doesn't work.** The same crossfade, 1.4 seconds long. It looks luxurious once; by the third page it's a toll. And for all 1.4 seconds the page ignores clicks: the second click was lost in every browser.

### The page changes, focus doesn't follow

**Doesn't work.** The page changes but focus is dropped onto the body. A screen reader announces nothing, so its user doesn't know the page changed. Where the next Tab goes is up to the browser, and the three disagreed: Chromium went on to the new page's button, Firefox to the page's scroll area, WebKit back up to the menu. Move focus on purpose and it lands on the new heading everywhere.

## The components

| Component | What it does |
| --- | --- |
| [`changePage`](../skills/drapeui-motion/recipes/transition/view-transition.md) | crossfade, slide, circle and wipe between pages |
| [`sharedName`](../skills/drapeui-motion/recipes/transition/view-transition.md) | one element morphs into another across pages |
| [`RouteProgress`](../skills/drapeui-motion/recipes/transition/route-progress.md) | a bar across the top while a slow page loads |
| [`SlideTabs`](../skills/drapeui-motion/recipes/transition/slide-tabs.md) | tab panels that slide from the side you picked |

## What the tests didn't cover

- **Navigations between documents.** The lab changes pages inside one document. Multi-page sites can use the same CSS with `@view-transition { navigation: auto; }`; that wasn't measured here.
- **Real screen readers.** The tests checked where focus lands, not what NVDA, JAWS or VoiceOver say.
- **Slow devices.** View transitions snapshot the page; on a big page on a slow phone the snapshot itself takes time. The lab's pages were small.
- **Browsers without the API.** All three engines tested support it; the fallback (an instant change) was not run in an old browser.
