# Loading and state

Most of an app's motion isn't decoration. It's what happens between asking and getting: a list loading, a save going through, an upload, a mistake in a form. Done well, that motion tells you three things: something is happening, how long it'll be, and what changed. Done badly, it flashes, jumps and disappears. This guide covers nine patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-20**. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/loading).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Say "loading" when you don't know how long | [A spinner only when the wait is long](#a-spinner-only-when-the-wait-is-long) | Works |
| Hold the place for content you know the shape of | [Skeletons the size of what's coming](#skeletons-the-size-of-whats-coming) | Works |
| Show an upload or export | [Progress that moves steadily](#progress-that-moves-steadily) | Works |
| Change between loading, list, empty and error | [States that change without a jump](#states-that-change-without-a-jump) | Works |
| Make sending feel instant | [Your change shows at once](#your-change-shows-at-once) | Works |
| Confirm something, with an Undo | [A message in the corner](#a-message-in-the-corner) | Works |
| Show a mistake in a form | [A field that says not quite](#a-field-that-says-not-quite) | Works |
| A button that shows its own progress | [Buttons guide](button.md): loading dots, a ring, a tick | — |
| — | [A spinner that flashes](#a-spinner-that-flashes) | Doesn't work |
| — | [Results that push the page](#results-that-push-the-page) | Doesn't work |

## Rules that hold for all of them

1. **Don't show a wait that didn't happen.** Most loads are fast. A spinner that waits 300ms before showing never appeared for a 100ms load; one that showed at once flashed for 117ms, which reads as a glitch.
2. **Once shown, stay long enough to read.** A spinner that appears at 300ms and vanishes at 400ms is a flicker. With a 500ms minimum, the 400ms load showed it for exactly 500ms.
3. **Keep the space, or move smoothly.** Content that arrives should land in space already kept for it (a skeleton the same size), or the space should grow smoothly. The anti-pattern moved the next section 176px in one frame; the state swap moved it 98px over 11 frames.
4. **Never lose what someone wrote.** An optimistic change that fails stays on screen, marked, with Try again.
5. **Say it to screen readers once.** A spinner has `role="status"` and a label; state changes happen in a polite live region; a field's error is its description. No announcement for every frame.
6. **Reduced motion keeps the information.** Spinners pulse instead of spinning, nothing shakes, heights change at once, and every message still appears.

## What we measured

On each pattern's lab page (`/lab/loading/<pattern>`):

- **Spinner time:** how long the spinner was on screen for loads of 100ms, 400ms and 1.5s.
- **Steadiness:** the biggest change of the progress fill between two frames, as a share of the bar.
- **The section below:** how far it moved, its biggest single-frame step, and over how many frames, when the content above changed. Layout shift in Chromium.
- **Optimistic sending:** how soon the comment appears, that it settles, and that a failure keeps the text with a retry.
- **Toasts:** shown, gone after four seconds, waiting while hovered, leaving after, Undo working, a live region.
- **Field errors:** the shake, `aria-invalid`, the described-by text, closing when fixed.
- **Reduced motion** and sideways overflow on a 375px phone, for each.

## While you wait

### A spinner only when the wait is long

**Works.** It waits 300ms before it shows and then stays at least 500ms: the 100ms load showed nothing, the 400ms load showed it for 500ms, the 1.5s load for 1.2s. It's a `status` with a label, so a screen reader hears "Loading invoices" once.

Use [`DelayedSpinner`](../skills/drapeui-motion/recipes/loading/delayed-spinner.md), or the `useDelayedFlag` hook with your own indicator.

### Skeletons the size of what's coming

**Works.** Grey shapes the same size as the cards hold their place; when the words arrive, nothing moves (layout shift 0). Covered in the [cards guide](card.md#skeletons-the-size-of-the-cards).

Use [`Shimmer`](../skills/drapeui-motion/recipes/button/shimmer.md).

### Progress that moves steadily

**Works.** The upload's reports arrived in uneven jumps of 12–32%, and the bar glided between them: the biggest change between two frames was 8–9% of the bar, against 26–31% when it jumped (reduced motion). When the amount wasn't known, the bar dropped its value and a band slid across instead of a made-up percentage.

Use [`ProgressBar`](../skills/drapeui-motion/recipes/loading/progress-bar.md).

## When things change

### States that change without a jump

**Works.** Loading becomes a list, a list becomes empty, anything becomes an error. The old content fades, the new fades in, and the panel's height glides: the next section moved 98px over 11 frames, its biggest step 30px, with no layout shift. With reduced motion it moved in one step.

Use [`StateSwap`](../skills/drapeui-motion/recipes/loading/state-swap.md).

### Your change shows at once

**Works.** A comment appears the moment you send it (50–110ms after the click, in the lab), faded and marked Sending…, then settles. When sending fails, it stays, marked, with the text you wrote and a Try again button. Only the status changes; nothing you made disappears. This pattern is a technique more than a component: render the item from your own state first, then reconcile it with the server's answer.

### A message in the corner

**Works.** A short message slides up and leaves after four seconds. It waited through five seconds of hover and left once the pointer did; Undo was a real button that worked; messages sit in a polite live region.

Use [`Toaster`](../skills/drapeui-motion/recipes/loading/toaster.md).

### A field that says not quite

**Works.** One short shake, the error colour, and the message sliding open under the field: the button below moved 20px over 5 frames. The input is `aria-invalid` and described by the message, and the message closed as soon as the address was fixed. With reduced motion there was no shake.

Use [`FieldError`](../skills/drapeui-motion/recipes/loading/field-error.md).

## Two ways it goes wrong

### A spinner that flashes

**Doesn't work.** A spinner that shows the moment loading starts. On a 100ms load it was on screen for 117ms: a blink that looks like something broke. Fast answers should look fast.

### Results that push the page

**Doesn't work.** Nothing holds the space, so when the list arrives the section below jumps 176px in one frame. If someone was about to click there, they click the wrong thing.

## The components

| Component | What it does |
| --- | --- |
| [`DelayedSpinner`](../skills/drapeui-motion/recipes/loading/delayed-spinner.md) | a spinner that waits before it shows, then stays long enough to read |
| [`ProgressBar`](../skills/drapeui-motion/recipes/loading/progress-bar.md) | steady progress, or indeterminate when the amount isn't known |
| [`StateSwap`](../skills/drapeui-motion/recipes/loading/state-swap.md) | content that changes state without a jump |
| [`Toaster`](../skills/drapeui-motion/recipes/loading/toaster.md) | short messages in the corner, with Undo |
| [`FieldError`](../skills/drapeui-motion/recipes/loading/field-error.md) | a field's error: one shake and a message that slides open |
| [`Shimmer`](../skills/drapeui-motion/recipes/button/shimmer.md) | skeleton shapes |

## What the tests didn't cover

- **Real networks.** The loads were timers; real requests vary, and the delay and minimum should be tuned against real numbers.
- **Real screen readers.** The tests checked roles, live regions and descriptions, not what NVDA, JAWS or VoiceOver say and when.
- **Many toasts at once.** The stack keeps four; a flood of messages wasn't tested.
- **Slow devices.** The height glides were smooth on the test machine; a long list on a slow phone wasn't measured.
