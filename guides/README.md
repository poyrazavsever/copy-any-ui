# Guides

Field guides to the motion and interaction patterns the web has settled on: what each one is for, when it works, when it doesn't, what it costs, and how to build it well. They're written for people and for coding agents. An agent reads a guide to choose and combine patterns; the [`drapeui-motion`](../skills/drapeui-motion) recipes hold the code.

Every pattern in a guide was **built and tested**, not just described. Each carries a verdict with the date of the test:

- **Works:** use it where the guide says it fits.
- **Conditional:** works only under the conditions listed.
- **Doesn't work:** kept in the guide so nobody has to find out again. The reason is written down.

## Guides

| Guide | Patterns |
| --- | --- |
| [Scroll](scroll.md) | reveals, parallax, progress, sticky stories, horizontal sections, masks, text highlight, side-ins, mascots, headers, colour by section, stacking cards, drawn lines, rows, scale, numbers, snap, back to top |
| [Entrance](entrance.md) | hero sequences, fades, blur, scale, lines from behind an edge, word and letter splits, curtain wipes, navigation, logo drawing, badges, cards, `@starting-style`, and two ways it goes wrong |
| [Hover](hover.md) | link underlines, letters that roll, picture zoom and colour, captions, a pill that follows, dimming the others, row actions, a picture that follows the pointer, drawn borders, and three ways it goes wrong |
| [Buttons](button.md) | press feedback, tilt, chunky keys, ripples, arrows and fills, sheen and glow, working states with spinners, dots, counts and rings, copy, hold to confirm, confirm in place, undo, icon buttons, likes, +1, scratch cards, glass and soft looks, and three ways it goes wrong |
| [Text](text.md) | word and letter entrances, a word that changes, light and colour passes, typing, search hints, decoding, counting, rolling prices and live totals, streamed AI answers, morphing labels, hand-drawn marks, variable-font waves, big outlined links, marquees, read more, and three ways it goes wrong |
| [Cards](card.md) | tilt, a following light, picture zoom, flip, a running border light, skeletons, a card that opens into a larger view, a swipe deck, a fanning pile, cards you choose, dismissed cards that close the gap, widening panels, and a card that opens more on hover |
| [Backgrounds](background.md) | drifting colour, a colour mesh, grain, fading grids, dots that light up around the pointer, light along lines, drifting particles, waves, a perspective floor, and two ways it goes wrong |
| [Page transitions](transition.md) | crossfades, pages that slide the way you go, a picture that grows into the next page, a circle from the click, a wipe, a loading bar, sliding tab panels, and two ways it goes wrong |
| [Cursors](cursor.md) | a ring that follows the pointer, cursor labels, click sparks, a picture trail, a reveal lens, and two ways it goes wrong |
| [Loading and state](loading.md) | spinners that wait, skeletons, progress, state changes, optimistic updates, toasts, field errors, and two ways it goes wrong |
| [Motion styles](styles.md) | the three characters drapeui writes, calm, lively and springy, side by side with their numbers, and two ways it goes wrong |

That completes the first series. New topics are added one at a time, each built and tested the same way.

## How patterns are tested

Each pattern runs on its own page of the [showcase app](../apps/showcase) (`/lab/<topic>/<pattern>`), and a Playwright script measures it in **Chromium, Firefox and WebKit**:

| Check | How | Passes when |
| --- | --- | --- |
| It moves | samples the element's opacity, transform, clip-path and colour while wheel-scrolling | the look changes with scroll |
| Layout stability | `layout-shift` entries during the scroll (Chromium) | CLS stays at 0 |
| Smoothness | frame times during the scroll with the CPU slowed 4× (Chromium) | few frames over 34ms, no long tasks from the pattern |
| Readable at rest | the element centred on screen, after things settle | fully opaque, not clipped |
| Reduced motion | `prefers-reduced-motion: reduce` | nothing changes with scroll except what carries information, and content is readable |
| Phone | 375 × 812 viewport | no sideways overflow, content readable |
| No JavaScript | the page's scripts blocked (Chromium) | content is still visible |
| Motion character | calm, lively and springy token values (Chromium) | time-based patterns settle quickly in each |

Run it yourself:

```sh
pnpm --filter @drapeui/showcase build
pnpm --filter @drapeui/showcase test-scroll            # every pattern, every browser
pnpm --filter @drapeui/showcase test-scroll mask        # one pattern
pnpm --filter @drapeui/showcase test-entrance          # entrances: LCP, flashes, late or no JavaScript
pnpm --filter @drapeui/showcase test-hover             # hovers: keyboard parity, touch, stuck taps, layout shift
pnpm --filter @drapeui/showcase test-button            # buttons: press speed, Space, width, double press, hold, announcements
pnpm --filter @drapeui/showcase test-card              # cards: neighbours, keyboard, touch, dialogs, swipe, dismissal
pnpm --filter @drapeui/showcase test-text              # text: time to readable, what screen readers get, layout, pause
pnpm --filter @drapeui/showcase test-background        # backgrounds: text contrast over motion, reduced motion, off-screen work
pnpm --filter @drapeui/showcase test-transition        # page transitions: duration, morphs, lost clicks, focus, direction, loading bar
pnpm --filter @drapeui/showcase test-cursor            # cursors: lag, clicks through, touch, clean-up, reduced motion
pnpm --filter @drapeui/showcase test-loading           # loading and state: spinner time, steadiness, jumps, toasts, errors
pnpm --filter @drapeui/showcase test-styles            # motion styles: overshoot, timing, reduced motion
```

Automated checks can't judge feel. Every guide is also looked at by a person in all three motion characters before its verdicts are written.

Every lab page is listed at `/lab`, and `/lab/review` steps through all of them in one frame, with a way to mark the ones that look wrong.
