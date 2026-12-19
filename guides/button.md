# Buttons

A button is where a page and a person make a deal: press here and this happens. Its motion has one job above all: to say "got it" the moment it's pressed, then show what's happening until it's done. Everything else (a sheen, a glow, a fingerprint) is personality on top. This guide covers twenty-nine button patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-19**, then looked at by a person. Many of the newer ones were inspired by a survey of the first four pages of [Collect UI's button collection](https://collectui.com/designs/button-ui-design-inspiration); none copies a design, they take the idea and build it to the rules below. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/button).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Give every button press feedback | [Sinks when pressed](#sinks-when-pressed) | Works |
| … that feels like a physical key | [Tips toward the press](#tips-toward-the-press) | Works |
| … for a playful or game-like product | [Chunky key](#chunky-key) | Works |
| … with a material, Android-like feel | [Ripple from the press](#ripple-from-the-press) | Works |
| Invite a click on a link-like button | [Arrow slides through](#arrow-slides-through) | Works |
| … on an outline button | [Colour fills in](#colour-fills-in) | Works |
| Pull the eye to one button | [Sheen sweeps across](#sheen-sweeps-across) | Conditional |
| … or to one new feature | [Glow travels the border](#glow-travels-the-border) | Conditional |
| Make one hero button playful | [Leans toward the pointer](#leans-toward-the-pointer) | Conditional |
| … with a toy people play with | [Stretch it](#stretch-it) | Conditional |
| … with a touch of craft | [Leaves a fingerprint](#leaves-a-fingerprint) | Conditional |
| Show a save or submit working | [Spinner, then a check](#spinner-then-a-check) | Works |
| … in words | [Dots while it works](#dots-while-it-works) | Works |
| … for a job with steps | [Counts its steps](#counts-its-steps) | Works |
| … for a download or upload | [Ring around an icon](#ring-around-an-icon) | Works |
| Copy a command or code | [Copy rises to a check](#copy-rises-to-a-check) | Works |
| Guard a hard-to-undo action | [Hold to confirm](#hold-to-confirm) | Conditional |
| … in a list, without a dialog | [Asks before deleting](#asks-before-deleting) | Works |
| … for something sent by mistake | [Send with undo](#send-with-undo) | Works |
| Make icon buttons say what they do | [Icons that act it out](#icons-that-act-it-out) | Works |
| Fit labels into a tight toolbar | [Icon that opens into a label](#icon-that-opens-into-a-label) | Works |
| Like something | [Heart pops](#heart-pops) | Works |
| Count repeated presses | [+1 floats up](#1-floats-up) | Works |
| Reward or reveal a code | [Scratch to reveal](#scratch-to-reveal) | Conditional |
| Put buttons on a picture | [Glass on a picture](#glass-on-a-picture) | Conditional |
| A premium, realistic look | [Soft and inflated](#soft-and-inflated) | Works |
| — | [Button that changes width](#button-that-changes-width) | Doesn't work |
| — | [Submit that sends twice](#submit-that-sends-twice) | Doesn't work |
| — | [Press that arrives late](#press-that-arrives-late) | Doesn't work |

## Rules that hold for all of them

1. **Answer the press within about 100ms.** Feedback has to land while the finger is still down. Every working press effect settled in 64–181ms; the slow one took about 465ms and felt ignored. Make the press fast and the release slower.
2. **Never change width.** Stack every label a button can show (Save, a spinner, Saved) in one grid cell, so it's as wide as the longest from the start. In the tests, every working pattern kept its width to the pixel; the one that didn't jumped 75px and pushed its neighbour.
3. **A working button ignores the second press.** Mark it `aria-busy` and drop clicks while it works. People double-click buttons; the unguarded one sent two orders.
4. **The keyboard gets the same feedback, and Firefox needs help.** In Chromium and WebKit `:active` also applies while Space is held, so a pure CSS press answers the keyboard for free. Firefox doesn't apply `:active` for a held key: every CSS-only press effect gave no feedback on Space there. The patterns that set a `data-down` attribute on `keydown` (tilt, hold, the icons) answered Space in all three. For an important button, add that small handler. Hover effects get a `:focus-visible` twin.
5. **Hover only where hover is real**, inside `@media (hover: hover)`. The first arrow button skipped this and its arrow stayed out after a tap on a phone.
6. **Say what happened.** A polite live region announces the outcome ("Copied", "Saved", "Sent"), once, not every step.
7. **Nothing moves at rest unless it's the point.** Only the sheen, the glow and a working state animate on their own, and hidden parts (dots in a label not shown) stop animating.
8. **Reduced motion keeps the meaning.** The button still darkens on press, the check still appears and the water still rises (in steps); only the travel, bounce and pop go.
9. **Icons are for meaning, not sparkle.** A decorative sparkle on a button says nothing; every icon here acts out its action (a check for done, a bin for delete, a plane for send).

## What we measured

On each pattern's lab page (`/lab/button/<pattern>`):

- **Press:** how fast the button first looks different after the pointer goes down, and when it settles. Chromium ran with its CPU slowed 4×.
- **Space:** whether holding Space on a focused button gives the same feedback.
- **Width:** whether the button's width changes through all its states, and layout shift (Chromium).
- **Double press:** how many requests a quick double-click sends, for the working-state patterns.
- **Hold:** whether a hold confirms, and whether a short press, a click, or holding Space does.
- **Announced:** whether a live region says the outcome.
- **At rest:** whether anything moves with nobody touching it, with normal and reduced motion.
- **Phone:** on a 375px touch phone (Chromium and WebKit), whether a tap leaves anything stuck, and sideways overflow.

## The components

All of them render the project's own shadcn `Button` where they're buttons, so they take its variants and sizes. Most are pure CSS; the ones that track a press point, a timer or a canvas are client components.

| Component | What it does |
| --- | --- |
| [`Press`](../skills/drapeui-motion/recipes/button/press.md) | sinks on press |
| [`TiltPress`](../skills/drapeui-motion/recipes/button/tilt-press.md) | tips toward the press point |
| [`PushButton`](../skills/drapeui-motion/recipes/button/push-button.md) | chunky key with a bottom edge |
| [`Ripple`](../skills/drapeui-motion/recipes/button/ripple.md) | ripple from the press point |
| [`Magnetic`](../skills/drapeui-motion/recipes/button/magnetic.md) | leans toward the pointer |
| [`ArrowNudge`](../skills/drapeui-motion/recipes/button/arrow-nudge.md) | arrow slides through |
| [`FillSweep`](../skills/drapeui-motion/recipes/button/fill-sweep.md) | colour fills in, drains out |
| [`Shimmer`](../skills/drapeui-motion/recipes/button/shimmer.md) | sheen sweeps across |
| [`GlowBorder`](../skills/drapeui-motion/recipes/button/glow-border.md) | arc travels the border |
| [`LoadingSuccess`](../skills/drapeui-motion/recipes/button/loading-success.md) | label, spinner, check |
| [`BusyButton`, `LoadingDots`](../skills/drapeui-motion/recipes/button/loading-dots.md) | working label with dots |
| [`PrintButton`](../skills/drapeui-motion/recipes/button/print-button.md) | counts the steps of a job |
| [`ProgressRing`](../skills/drapeui-motion/recipes/button/progress-ring.md) | ring around an icon |
| [`CopyButton`](../skills/drapeui-motion/recipes/button/copy-button.md) | copy, then a check |
| [`HoldConfirm`](../skills/drapeui-motion/recipes/button/hold-confirm.md) | fills like water while held |
| [`ConfirmDelete`](../skills/drapeui-motion/recipes/button/confirm-delete.md) | asks in place |
| [`UndoSend`](../skills/drapeui-motion/recipes/button/undo-send.md) | countdown with undo |
| [`IconAction`](../skills/drapeui-motion/recipes/button/icon-action.md) | icon acts out its action |
| [`IconTabs`](../skills/drapeui-motion/recipes/button/icon-tabs.md) | icon opens into a label |
| [`LikeBurst`](../skills/drapeui-motion/recipes/button/like-burst.md) | heart pops |
| [`PlusOne`](../skills/drapeui-motion/recipes/button/plus-one.md) | +1 floats up |
| [`PressPrint`](../skills/drapeui-motion/recipes/button/press-print.md) | fingerprint at the press |
| [`StretchButton`](../skills/drapeui-motion/recipes/button/stretch-button.md) | pull to stretch |
| [`ScratchReveal`](../skills/drapeui-motion/recipes/button/scratch-reveal.md) | scratch card |
| [`GlassButton`](../skills/drapeui-motion/recipes/button/glass-button.md) | glass on a backdrop |
| [`SoftButton`](../skills/drapeui-motion/recipes/button/soft-button.md) | inflated, glossy |

## Press feedback

### Sinks when pressed

**Works.** The button shrinks to 96% the instant it's pressed and eases back on release. The smallest press effect there is, and the default every button can have.

- Looked different within one frame of the press and settled in 64ms (Chromium), 82ms (Firefox), 66ms (WebKit).
- Holding Space gave the same sink in Chromium and WebKit, but not in Firefox, which doesn't apply `:active` for a held key (rule 4).

Use [`Press`](../skills/drapeui-motion/recipes/button/press.md).

### Tips toward the press

**Works.** The button tips down where it's pressed, like a key on a hinge: press the left end and the left end goes down. It turns a plain button into something that feels physical, and it reads best on wide buttons.

- Settled in 86ms (Chromium), 96ms (Firefox), 89ms (WebKit). A keyboard press has no point, so it sinks evenly, and because it's driven by `keydown` it answered Space in all three browsers.
- Keep the angle small; past about 12 degrees the label gets hard to read mid-press.

Use [`TiltPress`](../skills/drapeui-motion/recipes/button/tilt-press.md).

### Chunky key

**Works.** A button with a visible bottom edge, like a game controller key: pressing pushes the face down onto its edge. Right at home in learning apps, games and streaks; too loud for a quiet, serious interface.

- Settled in 97–118ms. The button reserves its edge, so pushing it never moves anything around it.

Use [`PushButton`](../skills/drapeui-motion/recipes/button/push-button.md).

### Ripple from the press

**Works.** A ripple spreads from the exact spot that was pressed and fades. It confirms the press point, which suits big touch targets.

- The ripple begins at once; the fade runs about half a second (about 485ms in all three), which is fine because the press was already answered.

Use [`Ripple`](../skills/drapeui-motion/recipes/button/ripple.md).

## Invite the click

### Arrow slides through

**Works.** Resting on the button sends its arrow out to the right while a fresh one slides in from the left. It says "this leads somewhere".

- The first version used a plain `:hover`, and on a phone the arrow stayed out after a tap. Inside `@media (hover: hover)` nothing stuck.

Use [`ArrowNudge`](../skills/drapeui-motion/recipes/button/arrow-nudge.md).

### Colour fills in

**Works.** On an outline button the colour fills in from the left and the label turns light; moving away drains it out to the right.

- Filling is quick; draining is slower and eases in and out. The first version drained as fast as it filled, and moving the pointer quickly between two buttons looked like a flicker. Slowing the drain fixed it.

Use [`FillSweep`](../skills/drapeui-motion/recipes/button/fill-sweep.md).

### Sheen sweeps across

**Conditional.** A diagonal sheen crosses a primary button every few seconds, and once more on hover. It pulls the eye, which is the point and the risk.

- It and the glow are the only patterns that moved at rest; with reduced motion both stop.
- One per screen, on the action that matters most.

Use [`Shimmer`](../skills/drapeui-motion/recipes/button/shimmer.md).

### Glow travels the border

**Conditional.** A bright arc travels slowly around the border, with a soft glow behind. It marks one thing as new or special.

- The first version painted the arc behind the button and let the padding show through, so the border looked thick in some places and thin in others. The fixed version cuts the ring out with a mask, so it's exactly the same width all the way round, and fades the arc evenly at both ends.
- On a black or white primary, give it a hue (`color`), or the arc disappears into the border.
- One per screen. With reduced motion the arc stops at a fixed angle.

Use [`GlowBorder`](../skills/drapeui-motion/recipes/button/glow-border.md).

### Leans toward the pointer

**Conditional.** As the pointer comes near, the button leans toward it and springs back when it leaves. Fun on one hero button; tiring across a page, and it does nothing on touch.

Use [`Magnetic`](../skills/drapeui-motion/recipes/button/magnetic.md).

### Stretch it

**Conditional.** Grab the button and pull: it stretches like rubber and snaps back with a wobble. A quick click is still a click, and a pull never fires it.

- A toy for one button people will play with. With reduced motion it doesn't stretch.

Use [`StretchButton`](../skills/drapeui-motion/recipes/button/stretch-button.md).

### Leaves a fingerprint

**Conditional.** Each press leaves a faint fingerprint where it landed, fading over a second. A small piece of craft; decoration only, so pair it with real press feedback. Hidden from screen readers, skipped with reduced motion.

Use [`PressPrint`](../skills/drapeui-motion/recipes/button/press-print.md).

## While it works

### Spinner, then a check

**Works.** Press Save: the label rolls up into a spinner, then a check mark rises in with "Saved", then the label comes back.

- Width stayed the same through every state, and a double-click sent one request in all three browsers.
- The first version swapped states in place, and the check sat almost touching "Saved". Rolling each state up and opening the gap to half an em made it read as one movement.

Use [`LoadingSuccess`](../skills/drapeui-motion/recipes/button/loading-success.md).

### Dots while it works

**Works.** "Place order" rolls to "Placing order" with three dots that rise and fall one after another.

- The first version appended static dots, so the button grew and nothing moved. Now both labels share one grid cell, so the button is wide enough from the start, and the dots animate in turn. Hidden dots don't animate at all.
- `aria-busy` while it works, and a second press does nothing.

Use [`BusyButton`](../skills/drapeui-motion/recipes/button/loading-dots.md); `LoadingDots` on its own fits anywhere a short "working" sign does.

### Counts its steps

**Works.** Press Print and it counts "Printing 1 / 5", each number rolling into the next while a sheet slides out of the printer, then it says "Printed". For any job with countable steps.

- Width reserved for the longest label; the start and the end are announced, not every step.

Use [`PrintButton`](../skills/drapeui-motion/recipes/button/print-button.md).

### Ring around an icon

**Works.** A round download button draws a ring around itself as the work goes on, then the arrow turns into a check and the button fills in. It's a progress bar while busy, so screen readers hear the percentage.

Use [`ProgressRing`](../skills/drapeui-motion/recipes/button/progress-ring.md).

### Copy rises to a check

**Works.** Press Copy: "Copied" rises in with a check mark as the label leaves upward, then it goes back. The icon is a little smaller than the text, with clear space between them; the first version had them almost touching.

- "Copied" is announced. If the clipboard refuses, nothing changes, so it never claims to have copied.

Use [`CopyButton`](../skills/drapeui-motion/recipes/button/copy-button.md).

## Guarding an action

### Hold to confirm

**Conditional.** Press and hold: the button fills up like a glass of water, a gentle wave on top, while the words change ("Keep holding", "Almost there"). Let go early and it drains; hold until it's full and it confirms.

- A hold confirmed; a short press and a click didn't. Holding Space confirmed too.
- The first version grew a pale fill across a red label, and halfway through the text was hard to read. Now a light copy of the label sits inside the water and turns light exactly where the water reaches, so it's readable at every moment.
- Conditional because some people can't hold a press (some switch and voice users). Keep another way to do the action, such as a menu item with a dialog.

Use [`HoldConfirm`](../skills/drapeui-motion/recipes/button/hold-confirm.md).

### Asks before deleting

**Works.** Press a bin icon in a row: it widens into "Delete?" with Confirm and Cancel, right there, without a dialog. Cancel, Escape or a few seconds' wait closes it.

- Focus moves to Confirm and back to the icon. While closed it's `inert`, so Tab skips it.
- WebKit on a phone let the open question overflow the row sideways; the grid needed `min-width: 0` to shrink. Fixed.

Use [`ConfirmDelete`](../skills/drapeui-motion/recipes/button/confirm-delete.md).

### Send with undo

**Works.** Press Send: it counts down five seconds with a ring closing around the number, and Undo widens in next to it. Undo stops it; otherwise it sends. Announced once ("Sending in 5 seconds"), not every second.

Use [`UndoSend`](../skills/drapeui-motion/recipes/button/undo-send.md).

## Icon buttons

### Icons that act it out

**Works.** Each icon acts out its action when rested on, focused or pressed: the bell rings, refresh turns, the bin lifts its lid, the plane takes off, the bookmark drops in.

- The first bin animated the wrong parts and broke the can apart: the icon set had reordered its paths. The lid is now found by its shape, not its position, and hinges on its left end.
- Every icon button needs a `label`; it's the accessible name and the tooltip.

Use [`IconAction`](../skills/drapeui-motion/recipes/button/icon-action.md).

### Icon that opens into a label

**Works.** In a row of icons, the chosen one widens to show its name in its own colour, and the others shrink back to icons. A real tab list: arrow keys move between them, and every tab keeps its name for screen readers.

Use [`IconTabs`](../skills/drapeui-motion/recipes/button/icon-tabs.md).

## Rewards and play

### Heart pops

**Works.** Press the heart: it fills with a pop and a ring of dots bursts out. Pressing again just empties it, with no celebration for taking it back.

Use [`LikeBurst`](../skills/drapeui-motion/recipes/button/like-burst.md).

### +1 floats up

**Works.** Each press sends a small "+1" floating up and bumps the count; fast presses stack. For upvotes, claps and points. The count is the button's text, so screen readers hear the new number.

Use [`PlusOne`](../skills/drapeui-motion/recipes/button/plus-one.md).

### Scratch to reveal

**Conditional.** Rub the foil and the code shows through; past halfway the rest clears. A Reveal button inside does it at once for the keyboard and screen readers.

- Only for rewards and surprises. Never hide something people need right away behind it.

Use [`ScratchReveal`](../skills/drapeui-motion/recipes/button/scratch-reveal.md).

## Looks

### Glass on a picture

**Conditional.** On a colourful picture, the buttons blur and brighten what's behind them; pressing moves the light to the bottom edge. Only on a picture or a gradient: on a plain page there's nothing to see through. Check the label's contrast against the busiest part of the picture.

Use [`GlassButton`](../skills/drapeui-motion/recipes/button/glass-button.md).

### Soft and inflated

**Works.** A glossy pill that looks filled with air; pressing squashes it a little and dims the shine. For one premium call to action, not a row of them.

Use [`SoftButton`](../skills/drapeui-motion/recipes/button/soft-button.md).

## What goes wrong

### Button that changes width

**Doesn't work.** "Save" becomes "Saving…" and then "Saved!", and the button grows and shrinks with each word, pushing its neighbour back and forth.

- Its width changed by 75px in all three browsers, and Chromium recorded a layout shift (0.0002). Every other pattern changed by 0.
- Stack the labels in one grid cell instead; see [Spinner, then a check](#spinner-then-a-check).

### Submit that sends twice

**Doesn't work.** A button that shows a working state but still listens: a double-click, which people do all the time, sent two requests in all three browsers. The guarded versions sent one.

### Press that arrives late

**Doesn't work.** The same sink as [Sinks when pressed](#sinks-when-pressed), with a 400ms ease. It settled in about 465ms in all three browsers, after the click had already happened, so the button felt like it ignored the press.

## What the tests didn't cover

- **Real phones.** Touch was emulated in Chromium and WebKit; Firefox was only tested with a mouse.
- **Keyboard in WebKit and Firefox.** WebKit, like Safari on a Mac, doesn't put every control in the Tab order by default. Firefox's missing `:active` on a held key was seen in Playwright's Firefox; check it in the real browser before relying on it either way.
- **Screen readers** were not run; the announcements were checked in the page's live regions.
- **Switch and voice control**, which matter most for the hold pattern.
