# Motion styles

Every other guide is about *what* moves. This one is about *how*: the character of the motion. drapeui writes three characters, **calm**, **lively** and **springy**, as motion tokens (`--dui-duration-*`, `--dui-ease-*`, `--dui-enter-distance`, `--dui-stagger`, `--dui-press-scale`, `--dui-hover-lift`), and every recipe reads them. One design gets one character, chosen from how the design describes itself, and the whole product then moves like one thing. This guide shows the three side by side on the same small screen, with two ways it goes wrong. Each was built and tested in Chromium, Firefox and WebKit on **2026-12-20**. The test method is in the [guides README](README.md#how-patterns-are-tested); the values come from [`packages/core/src/motion.ts`](../packages/core/src/motion.ts).

## Pick a character

| Your product is… | Use | What it feels like |
| --- | --- | --- |
| Serious, editorial, financial, enterprise, luxury | [Calm](#calm) | things arrive and stop; nothing bounces |
| Most products: tools, dashboards, SaaS, shops | [Lively](#lively) | quick and crisp, a hair of spring |
| Playful, friendly, for kids, games, consumer apps | [Springy](#springy) | things travel further and swing past before they settle |
| — | [Slow and far](#slow-and-far) | Doesn't work |
| — | [Three characters on one screen](#three-characters-on-one-screen) | Doesn't work |

## Rules that hold for all of them

1. **One character per product.** Every part reads the same tokens, so the menu, the cards and the toast agree. Mixing them is the second anti-pattern below.
2. **The differences are small, and that's the point.** The three durations differ by 20–150ms. What people feel is mostly the spring (0%, 3% or 13% past the target) and the distance (4, 8 or 14px).
3. **Fast enough to never wait.** In every character the whole screen was still within 0.6–0.8s, and each row was in within a quarter of a second.
4. **Reduced motion is the same for all three:** everything is in its final place on the first frame. The character is a feel, never information.
5. **Change the character by changing the tokens,** not the components. `drapeui apply` picks one from the design's words ("calm", "editorial", "playful", "bouncy"…); a design's own `motion` tokens win where they exist.

## What we measured

On each lab page (`/lab/styles/<pattern>`) the same screen plays: a dot that travels (spring easing, slow duration), three rows that arrive in turn (ease-out, base duration, stagger, distance), a switch (fast duration) and a "Saved" toast (spring). For each:

- **Overshoot:** how far past its end the dot went, as a share of its travel.
- **Rows:** when each row was fully in.
- **Toast:** when it was fully in.
- **Still:** when the last part stopped moving.
- **Reduced motion,** and sideways overflow on a 375px phone.

The numbers were the same in all three browsers to within a frame or two (±15ms); the tables show Chromium's.

| | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Durations (fast / base / slow) | 120 / 200 / 320ms | 100 / 180 / 300ms | 110 / 220 / 450ms |
| Dot overshoot | 0% | 2.8% | 12.5% |
| Rows in | 150, 183, 217ms | 117, 167, 201ms | 150, 201, 250ms |
| Toast in | 584ms | 417ms | 451ms |
| Everything still | 584ms | 567ms | 783ms |
| Entrance distance | 4px | 8px | 14px |
| Press scale | 0.99 | 0.97 | 0.94 |

## The three characters

### Calm

**Works,** for products where motion should only confirm. The spring is critically damped: the dot reached its end and stopped, 0% past it. Rows rise 4px, a press shrinks a button by 1%, hover doesn't lift. Calm is not slower: its rows were in by 217ms. It finishes last on the toast (584ms) only because its spring has no overshoot to arrive early with.

### Lively

**Works,** and it's drapeui's default. The quickest durations, a spring that goes 2.8% past and comes back, 8px entrances. Rows were in by 201ms and the toast by 417ms, the fastest of the three. It reads as responsive without calling attention to itself.

### Springy

**Works,** for playful products. The dot swung 12.5% past its end and settled; rows rise 14px, a press shrinks a button by 6%, cards lift 2px on hover. It's the longest to finish (783ms), which is fine for a friendly app and wrong for a trading screen. Springy recipes are the ones that show it best: magnetic buttons, ripples, letters, floating badges.

The curves page (`/lab/styles/curves`) draws the three springs: calm never crosses the target line, lively crosses it by about 3%, springy by about 13% before it wobbles back.

## Two ways it goes wrong

### Slow and far

**Doesn't work.** The same screen with every duration three or four times as long and 32px distances. The rows took 767ms and the whole screen 2.2s to settle, nearly three times lively's. It looks cinematic the first time; on the tenth visit to the same page, people are waiting for it. Keep page-level motion under about half a second.

### Three characters on one screen

**Doesn't work.** A springy menu, calm cards and a slow toast on one screen. Played together, the three finished at 783ms, 584ms and 1,483ms, and their entrances started at different times and distances. The product feels like three products glued together. The fix is not to tune each part but to make them all read the same tokens.

## The values

The three characters as drapeui writes them. Use these to tune a recipe's "Make it yours" table, or to set your own tokens.

| Token | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--dui-duration-fast` | 120ms | 100ms | 110ms |
| `--dui-duration-base` | 200ms | 180ms | 220ms |
| `--dui-duration-slow` | 320ms | 300ms | 450ms |
| `--dui-ease-out` | `cubic-bezier(0.25, 1, 0.5, 1)` | `cubic-bezier(0.16, 1, 0.3, 1)` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| `--dui-ease-spring` | spring, damping 1 | spring, damping 0.75 | spring, damping 0.55 |
| `--dui-enter-distance` | 4px | 8px | 14px |
| `--dui-stagger` | 30ms | 40ms | 50ms |
| `--dui-press-scale` | 0.99 | 0.97 | 0.94 |
| `--dui-hover-lift` | 0 | -1px | -2px |

The spring is a real damped spring sampled into CSS `linear()`, so it works in any `transition` or `animation` without JavaScript.

## What the tests didn't cover

- **Taste.** The tests say how far and how long; whether "springy" suits a given brand is a design call.
- **Large surfaces.** The scene is small. A springy overshoot on a full-screen panel is 13% of a much longer distance, and can feel seasick; use the spring for small things.
- **Old browsers.** `linear()` easing needs Chrome 113, Firefox 112 or Safari 17.2. Older browsers ignore the declaration and fall back to the default easing.
