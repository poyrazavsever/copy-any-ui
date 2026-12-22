---
name: drapeui-motion
description: Add tasteful motion to a React + Tailwind app from a library of recipes covering text reveals, counters, magnetic and shimmering buttons, tilting and spotlight cards, scroll reveals, parallax, animated backgrounds, and drawn objects people can turn, take apart, morph or scrub. Each recipe is tuned through the design's drapeui motion tokens, so it feels calm, lively or springy to match. Use when the user asks for animation, motion, micro-interactions, hover effects, scroll effects, "make it feel alive", "less static", "more polished", or names an effect ("magnetic button", "text reveal", "tilt card").
---

# drapeui motion

A cookbook, not a package. Which pattern to use, and when, is in the [guides](../../guides); start with the [scroll](../../guides/scroll.md), [entrance](../../guides/entrance.md) and [hover](../../guides/hover.md) guides. Each recipe in [`recipes/`](recipes) is one self-contained React component plus the judgement around it: what it's for, when not to use it, how to tune it to the design, and how it behaves with reduced motion. Copy the component into the project, usually `components/motion/<name>.tsx`. Then adapt it.

## How to work

1. **Read the user's intent, not just the effect name.** "Make the landing page feel alive" means finding the one thing worth playing with and making it excellent, then supporting it with quieter recipes. If nothing on the page answers the visitor's hand, start with the `object` recipes.
2. **Find the design's character.**
   - **drapeui applied:** if the stylesheet has a `/* drapeui:start */` region, read its motion comment, e.g. `Motion by drapeui: springy preset`, and the `--dui-*` variables.
   - **Otherwise:** look for a DESIGN.md.
   - **Neither:** ask, or default to lively.
3. **Pick recipes from the index below,** and open each recipe file before writing code.
4. **Copy the component and tune it** with the recipe's "Make it yours" table for the design's preset. Keep the token variables (`var(--dui-…, fallback)`), so a later `drapeui apply` retunes everything.
5. **Place it** where the recipe says it belongs, and nowhere it says it doesn't.
6. **Check it:** build, then look at it if you can. Try reduced motion: every recipe must still make sense without movement.

## Rules for every recipe

- **Animate `transform`, `opacity` and `filter`.** Never animate layout: width, height, top or margin. Paint-only properties such as `background-position` are fine for small surfaces like a headline sheen.
- **Read timing from drapeui's tokens,** with a fallback so the component works anywhere:
  - `var(--dui-duration-fast, 120ms)`, `var(--dui-duration-base, 200ms)` and `var(--dui-duration-slow, 400ms)`;
  - `var(--dui-ease-out, …)` for most motion;
  - `var(--dui-ease-spring, …)` for things that settle;
  - `var(--dui-stagger, 40ms)` between items.
- **Respect `prefers-reduced-motion`.** Content must be visible and usable without the motion. Effects that follow the pointer turn off.
- **Pointer effects are mouse-only** (`pointerType === "mouse"`). Touch users get the plain component.
- **One star per screen.** Go far with it: size, detail, physical feel. Everything around it is quieter so it can be seen.
- **Don't move what people are trying to read or click,** like form fields, table rows or navigation, beyond a quick hover response.
- **Sliders are for amounts.** Never turn, open or play a drawing with a range input: it reads as a progress bar. Use scrolling or the object itself; see [interaction](../drapeui-direct/references/interaction.md).
- **Recipe CSS sits in Tailwind's `components` layer,** so classes you pass, such as `hidden md:flex`, win. Keep the two `@layer` lines when you copy or adapt one.
- **Keyframes travel with the component** through React 19's `<style href="drapeui-…" precedence="drapeui">`. For React 18, move that CSS into the global stylesheet.

## The three characters

| | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Feel | settles, never bounces | quick and crisp | overshoots and wobbles |
| Distances | small (4–8px) | medium (8–16px) | larger (12–24px) |
| Blur and scale | subtle or none | moderate | playful |
| Good recipes | turn object, scene scrub, split reveal (words), reveal on scroll | morph shape, layer stack, counters, tilt, stagger | layer stack, magnetic, ripple, letters |

Calm describes how things move, not how much there is to do. A calm site can still have something wonderful to turn.

The exact values, and the three playing the same screen side by side, are in the [motion styles guide](../../guides/styles.md).

## Recipes

| Recipe | Category | What it does |
| --- | --- | --- |
| [Turn object](recipes/object/turn-object.md) | object | A drawn object you take hold of and turn with your hand, with no slider in sight. |
| [Layer stack](recipes/object/layer-stack.md) | object | One drawn thing whose named layers lift off each other as the reader scrolls. |
| [Morph shape](recipes/object/morph-shape.md) | object | An SVG shape that flows into the next one as a process, a choice or a step changes. |
| [Scene scrub](recipes/object/scene-scrub.md) | object | A drawn scene that changes as the reader scrolls, such as dawn to night or raw to done. |
| [Pin scrub](recipes/scroll/pin-scrub.md) | scroll | A stage that holds still while scrolling plays its drawing forward, and back again. |
| [Enter](recipes/entrance/enter.md) | entrance | What plays as a page first opens: fade, rise, blur, scale, drop, curtain or pop, in sequence. |
| [Enter lines](recipes/entrance/enter-lines.md) | entrance | A headline whose lines slide up from behind an invisible edge, one after another. |
| [Draw on load](recipes/entrance/draw-on-load.md) | entrance | A mark or icon that draws its outline as the page opens, then optionally fills in. |
| [Link underline](recipes/hover/link-underline.md) | hover | A text link whose underline draws in on hover and focus: from the left, from the centre, or as a highlighter stroke. |
| [Text roll](recipes/hover/text-roll.md) | hover | A label whose letters roll up one after another on hover and focus, and a fresh copy rolls in. |
| [Hover zoom](recipes/hover/hover-zoom.md) | hover | A picture that slowly pushes in inside its frame on hover and focus, optionally from black and white to colour. |
| [Hover caption](recipes/hover/hover-caption.md) | hover | A picture whose caption slides up over its lower edge on hover and focus, and is always shown on touch screens. |
| [Nav pill](recipes/hover/nav-pill.md) | hover | A soft pill that glides to whichever link is under the pointer or has keyboard focus. |
| [Dim others](recipes/hover/dim-others.md) | hover | A list or grid where hovering one item fades the others back so it stands out. |
| [Row actions](recipes/hover/row-actions.md) | hover | Secondary actions that fade in on a row on hover and focus, and are always shown on touch screens. |
| [Hover preview](recipes/hover/hover-preview.md) | hover | A list of links where resting on one shows a picture of it beside the pointer, trailing it. |
| [Border draw](recipes/hover/border-draw.md) | hover | A box whose border draws itself around the edge on hover and keyboard focus. |
| [Annotate](recipes/text/annotate.md) | text | A hand-drawn underline, circle, box, strike or highlighter that draws itself on a phrase once it's on screen. |
| [Count up](recipes/text/count-up.md) | text | A number that counts up to its value when it scrolls into view, without shifting the layout. |
| [Gradient text](recipes/text/gradient-text.md) | text | Text painted with a gradient of the theme's colours that drifts slowly through the letters. |
| [Marquee](recipes/text/marquee.md) | text | A row of words or logos that scrolls sideways forever, with a pause button, pausing on hover and focus. |
| [Number roll](recipes/text/number-roll.md) | text | Digits that roll to their new values like an odometer when a number changes, such as a price switching to yearly. |
| [Outline fill](recipes/text/outline-fill.md) | text | A big outlined word, as in agency footers and menus, that fills with colour from the left on hover and focus. |
| [Placeholder cycle](recipes/text/placeholder-cycle.md) | text | A search field whose example hints roll through one after another until someone types. |
| [Read more](recipes/text/read-more.md) | text | Long text shown as its first lines with a fade, opening smoothly to full height with Read more. |
| [Rotating words](recipes/text/rotating-words.md) | text | One word in a sentence cycles through alternatives, each sliding up into place. |
| [Scramble](recipes/text/scramble.md) | text | Text that resolves from random glyphs into the real words, left to right, on mount or on hover. |
| [Shine](recipes/text/shine.md) | text | A soft band of light that sweeps across a headline's letters, once or on a slow loop. |
| [Split reveal](recipes/text/split-reveal.md) | text | A headline that rises into place word by word, or letter by letter, with a soft blur. |
| [Stream text](recipes/text/stream-text.md) | text | Text that arrives like a streamed AI answer: a few words at a time, each fading out of a blur, with a caret while it comes. |
| [Text morph](recipes/text/text-morph.md) | text | A short label that morphs to the next: shared letters glide to their new places and the rest fade. |
| [Typewriter](recipes/text/typewriter.md) | text | Text typed out character by character behind a blinking caret, optionally cycling through lines. |
| [Weight wave](recipes/text/weight-wave.md) | text | A variable-font headline whose letters swell heavier toward the pointer and fall off smoothly to either side. |
| [Arrow nudge](recipes/button/arrow-nudge.md) | button | A trailing arrow that slides out to the right on hover while a second arrow slides in from the left. |
| [Confirm delete](recipes/button/confirm-delete.md) | button | A delete icon that widens into Delete? with Confirm and Cancel, in place, without a dialog. |
| [Copy button](recipes/button/copy-button.md) | button | A copy button where Copied and a check mark rise in as the label leaves upward, and it keeps its width. |
| [Fill sweep](recipes/button/fill-sweep.md) | button | An outline button whose colour fills in from the left on hover and focus, and drains out to the right. |
| [Glass button](recipes/button/glass-button.md) | button | A glass button for pictures and colourful backgrounds: the backdrop blurs and brightens through it. |
| [Glow border](recipes/button/glow-border.md) | button | A border with a bright arc of the primary colour that travels slowly around it, with a soft glow behind. |
| [Hold to confirm](recipes/button/hold-confirm.md) | button | A button for hard-to-undo actions that fills up like a glass of water while held; let go early and it drains. |
| [Icon action](recipes/button/icon-action.md) | button | Icon buttons whose icon acts out what it does: a bell rings, refresh turns, a bin lifts its lid, a plane takes off. |
| [Icon tabs](recipes/button/icon-tabs.md) | button | A row of icon buttons where the chosen one widens to show its name in its own colour. |
| [Like burst](recipes/button/like-burst.md) | button | A like toggle: the heart fills with a pop and a ring of dots bursts out; turning it off just empties it. |
| [Loading dots](recipes/button/loading-dots.md) | button | A button that says what it is doing, with three dots that rise one after another, and never changes width. |
| [Loading to success](recipes/button/loading-success.md) | button | A submit button whose label rolls up into a spinner while it works, then a check mark rises in, then the label returns. |
| [Magnetic](recipes/button/magnetic.md) | button | A button that leans toward the cursor as it comes near and springs back when it leaves. |
| [Plus one](recipes/button/plus-one.md) | button | A button for repeated presses: each sends a +1 floating up and bumps the count. |
| [Press](recipes/button/press.md) | button | A button that sinks slightly the instant it's pressed, by mouse, finger or keyboard, and eases back when let go. |
| [Press print](recipes/button/press-print.md) | button | A button that keeps a faint fingerprint where it was pressed, fading over a second. |
| [Print button](recipes/button/print-button.md) | button | A button that counts the steps of a job, rolling each number up, then says Printed. |
| [Progress ring](recipes/button/progress-ring.md) | button | A round icon button for downloads and uploads: a ring draws around it, then the icon turns into a check. |
| [Push button](recipes/button/push-button.md) | button | A chunky, game-like button with a visible bottom edge; pressing pushes the face down onto the edge. |
| [Ripple](recipes/button/ripple.md) | button | A ripple that spreads from the exact point where the button was pressed, then fades. |
| [Scratch reveal](recipes/button/scratch-reveal.md) | button | A scratch card: rub the foil and what's underneath shows through, with a button to reveal it at once. |
| [Shimmer](recipes/button/shimmer.md) | button | A primary button with a diagonal sheen that sweeps across it every few seconds and on hover. |
| [Soft button](recipes/button/soft-button.md) | button | A glossy, inflated pill that squashes a little under a press, like a rubber key. |
| [Stretch button](recipes/button/stretch-button.md) | button | A button you can grab and pull: it stretches like rubber and snaps back with a wobble. |
| [Tilt press](recipes/button/tilt-press.md) | button | A button that tips toward the spot where it's pressed, like a key on a hinge, and springs back flat. |
| [Undo send](recipes/button/undo-send.md) | button | A send button with a grace period: it counts down with a ring and offers Undo before it sends. |
| [Dismiss list](recipes/card/dismiss-list.md) | card | Cards that can be dismissed one at a time; the rest glide up to close the gap. |
| [Expand card](recipes/card/expand-card.md) | card | A card that grows from its place on the page into a larger view, and shrinks back when closed. |
| [Expand row](recipes/card/expand-row.md) | card | A row of tall panels where the one under the pointer or focus widens and shows its words. |
| [Fan cards](recipes/card/fan-cards.md) | card | A small pile of cards that fans out like a hand when the pointer rests on it or focus moves in. |
| [Flip](recipes/card/flip.md) | card | A fixed-size card that turns over on click, Enter or Space to show its back. |
| [Lift](recipes/card/lift.md) | card | A card that rises a little, grows a touch and casts a deeper shadow on hover or keyboard focus. |
| [Select cards](recipes/card/select-cards.md) | card | Cards you choose one of, built on real radio buttons, with a check that springs in. |
| [Spotlight](recipes/card/spotlight.md) | card | A soft light that follows the pointer inside a card, with a brighter edge where the pointer is closest. |
| [Swipe deck](recipes/card/swipe-deck.md) | card | A stack of cards sorted one at a time by dragging, with buttons and arrow keys that do the same. |
| [Tilt](recipes/card/tilt.md) | card | A card that tilts in 3D toward the pointer, with a soft glare, and eases back to flat when it leaves. |
| [Parallax](recipes/scroll/parallax.md) | scroll | A layer that drifts slower or faster than the page as it scrolls past, with pure CSS. |
| [Reveal on scroll](recipes/scroll/reveal-on-scroll.md) | scroll | Content that fades and rises into place the first time it scrolls into view. |
| [Scroll progress](recipes/scroll/scroll-progress.md) | scroll | A thin bar at the top that fills as the reader scrolls through the page. |
| [Stagger list](recipes/scroll/stagger-list.md) | scroll | A list or grid whose items enter one after another when it scrolls into view. |
| [Sticky story](recipes/scroll/sticky-story.md) | scroll | Text steps scroll past while one visual stays pinned beside them and changes with each step. |
| [Horizontal scroll](recipes/scroll/horizontal-scroll.md) | scroll | A row of panels that slides sideways while the page scrolls down. |
| [Mask reveal](recipes/scroll/mask-reveal.md) | scroll | An image that opens out of a smaller rounded window as it scrolls into view. |
| [Highlight text](recipes/scroll/highlight-text.md) | scroll | A statement whose words brighten, or rise out of a blur, while it holds in the middle. |
| [Shrinking header](recipes/scroll/shrinking-header.md) | scroll | A sticky header that tightens and gains a blurred background after a little scroll. |
| [Section colour](recipes/scroll/section-color.md) | scroll | The page's colours change as each section reaches the middle of the screen. |
| [Scroll scale](recipes/scroll/scroll-scale.md) | scroll | A product frame that tilts up and grows to full size as it scrolls into view. |
| [Scroll counter](recipes/scroll/scroll-counter.md) | scroll | A number that climbs with the scroll position instead of time. |
| [Snap sections](recipes/scroll/snap-sections.md) | scroll | Full-screen sections that settle into place when scrolling stops. |
| [In from the sides](recipes/scroll/side-in.md) | scroll | Pictures and objects that slide in from the left or right and straighten as they land. |
| [Mascot peek](recipes/scroll/mascot-peek.md) | scroll | A mascot that peeks into a section from its edge, then ducks back out. |
| [Smart header](recipes/scroll/smart-header.md) | scroll | A header that hides while scrolling down and comes back on the way up. |
| [Stack cards](recipes/scroll/stack-cards.md) | scroll | Cards that pin and pile up, the ones underneath shrinking back. |
| [Draw path](recipes/scroll/draw-path.md) | scroll | A line that draws itself, its tip level with the middle of the screen. |
| [Scroll rows](recipes/scroll/scroll-rows.md) | scroll | Rows of big words that slide in opposite directions while scrolling. |
| [Back to top](recipes/scroll/back-to-top.md) | scroll | A round button with a progress ring that appears after a screen of scrolling. |
| [Aurora](recipes/background/aurora.md) | background | Soft blobs of the theme's colours drifting slowly behind a hero. |
| [Beams](recipes/background/beams.md) | background | Faint curved lines across a section, with a short light running along each now and then. |
| [Dot glow](recipes/background/dot-glow.md) | background | A quiet dot grid where the dots near the pointer light up in colour and fade as it moves on. |
| [Grain](recipes/background/grain.md) | background | A fine film-grain texture over a surface, optionally flickering like film. |
| [Grid pattern](recipes/background/grid-pattern.md) | background | A faint line or dot grid behind a section, fading out toward the edges. |
| [Mesh gradient](recipes/background/mesh-gradient.md) | background | Four colours drifting slowly around each other behind a hero, on loops that never line up. |
| [Particles](recipes/background/particles.md) | background | Small dots drifting slowly behind a section, with faint lines between close ones; it stops when out of view. |
| [Perspective grid](recipes/background/perspective-grid.md) | background | A floor of grid lines stretching to the horizon and gliding slowly toward you. |
| [Waves](recipes/background/waves.md) | background | Three layers of waves rolling slowly along the bottom of a section, each at its own speed. |
| [Route progress](recipes/transition/route-progress.md) | transition | A thin bar across the top while the next page loads, that never flashes for fast pages. |
| [Slide tabs](recipes/transition/slide-tabs.md) | transition | Tabs whose panel slides in from the side of the tab you picked, with an underline that glides along. |
| [View transition](recipes/transition/view-transition.md) | transition | Page changes that crossfade, slide the way you're going, grow a picture into the next page, or open from the click. |
| [Click spark](recipes/cursor/click-spark.md) | cursor | A small burst of lines from the point you click, cleaned up as soon as it has played. |
| [Cursor follower](recipes/cursor/cursor-follower.md) | cursor | A soft ring that trails the pointer, grows over what you can click, and can say "View"; the real cursor stays. |
| [Image trail](recipes/cursor/image-trail.md) | cursor | Pictures drop along the pointer's path across a hero and fade a moment later. |
| [Reveal lens](recipes/cursor/reveal-lens.md) | cursor | A circle around the pointer shows a second layer underneath, with a button that shows all of it. |
| [Delayed spinner](recipes/loading/delayed-spinner.md) | loading | A spinner that shows only when a wait is long enough to need one, and then stays long enough to be seen. |
| [Field error](recipes/loading/field-error.md) | loading | A field that gives one short shake and slides its message open underneath, tied to the input for screen readers. |
| [Progress bar](recipes/loading/progress-bar.md) | loading | A bar that glides between uneven progress reports, and turns indeterminate when the amount isn't known. |
| [State swap](recipes/loading/state-swap.md) | loading | Content that changes between loading, done, empty and failed without anything jumping. |
| [Toaster](recipes/loading/toaster.md) | loading | Short messages that slide up in the corner, wait while you read them, and leave on their own. |
