# Text

Text motion is the riskiest kind, because text is what people came to read. Every effect here is a trade: a little attention for a little delay. The good ones make the words easier to follow (a price that rolls to its new value, a word marked as you read it, an answer that arrives as it's written). The bad ones make people wait for words that were ready all along, or hand screen readers a string of letters. This guide covers twenty-one text patterns, each built and tested in Chromium, Firefox and WebKit on **2026-12-20**, then looked at by a person. The test method is in the [guides README](README.md#how-patterns-are-tested), and the code is in the [`drapeui-motion` recipes](../skills/drapeui-motion/recipes/text).

## Pick a pattern

| You want to… | Use | Verdict |
| --- | --- | --- |
| Bring in a hero headline | [Rises word by word](#rises-word-by-word) | Works |
| … one short word, with more drama | [Rises letter by letter](#rises-letter-by-letter) | Conditional |
| Show several audiences or uses in one line | [One word that changes](#one-word-that-changes) | Works |
| Make a launch title catch the light | [Light passes over](#light-passes-over) | Works |
| … or glow with colour | [Colours drift through](#colours-drift-through) | Conditional |
| Show example prompts | [Typed out](#typed-out) | Conditional |
| … or a search's possibilities | [Hints that change in a search](#hints-that-change-in-a-search) | Works |
| A technical, coded feel | [Decodes from glyphs](#decodes-from-glyphs) | Conditional |
| Present a big number | [Counts up once](#counts-up-once) | Works |
| Switch a price | [Digits roll to the new price](#digits-roll-to-the-new-price) | Works |
| Show a total that changes live | [A live total ticks up](#a-live-total-ticks-up) | Works |
| Show an AI answer | [Streams in like an AI answer](#streams-in-like-an-ai-answer) | Works |
| Change a button's label | [Label morphs to the next](#label-morphs-to-the-next) | Works |
| Point at the phrase that matters | [Marked by hand](#marked-by-hand) | Works |
| Show off a variable font | [Letters swell toward the pointer](#letters-swell-toward-the-pointer) | Conditional |
| Big menu or footer links | [Big link fills in](#big-link-fills-in) | Conditional |
| A strip of customer names | [A row that scrolls by](#a-row-that-scrolls-by) | Conditional |
| Keep long text short until asked | [Read more opens smoothly](#read-more-opens-smoothly) | Works |
| — | [Typing a whole paragraph](#typing-a-whole-paragraph) | Doesn't work |
| — | [A word that pushes the line](#a-word-that-pushes-the-line) | Doesn't work |
| — | [Letters read one by one](#letters-read-one-by-one) | Doesn't work |

## Rules that hold for all of them

1. **Screen readers get the words, once, whole.** Split, typed, scrambled and rolled text is `aria-hidden`, with the real text in a visually hidden copy beside it. Without that, a headline split into letters was read as "H e l l o" in all three browsers. Even a wrapper can break a sentence: an `inline-block` around one word made "why," read as "why ,".
2. **Readable fast.** Headline entrances made the words readable in 330–540ms. The longer the wait, the stronger the reason must be: an answer being written is a reason; a paragraph that was ready all along isn't.
3. **Text never shoves the layout without a reason.** Reserve the space (the typewriter holds its longest line), or move smoothly when the size really changes (a rotating word eases to its new width; a new digit opens its space). Nothing jumps.
4. **Things that move on their own get a way to stop.** Anything that runs for more than five seconds (a marquee) needs a pause; every loop stops with reduced motion.
5. **Reduced motion still shows the words at once.** Every entrance was readable within 100–380ms with reduced motion. Information that arrives over time (a stream, a live total) still arrives, just without the flourish.
6. **One moving text effect per screen.** A shining title, a rotating word and a marquee together compete for the same attention.

## What we measured

On each pattern's lab page (`/lab/text/<pattern>`):

- **Readable:** time from loading the page until every word in the text can be seen: not hidden, not faded below 60%, not blurred.
- **Screen readers:** the accessibility tree's text for the element, compared with the words it should say.
- **Layout:** the element's size while it plays, and layout shift (Chromium).
- **At rest:** whether anything still moves after a few seconds, with normal and reduced motion.
- **Smoothness:** slow frames with the CPU slowed 4× (Chromium), for the effects that keep moving.
- **Pattern checks:** pause and hover for the marquee, `aria-expanded` and smooth opening for read more, the field's name for the search hints, `aria-busy` for the stream, and hover against keyboard focus for the big links.
- **Phone:** sideways overflow on a 375px screen.

## The components

| Component | What it does |
| --- | --- |
| [`SplitReveal`](../skills/drapeui-motion/recipes/text/split-reveal.md) | rises word by word or letter by letter |
| [`RotatingWords`](../skills/drapeui-motion/recipes/text/rotating-words.md) | one word that changes |
| [`Shine`](../skills/drapeui-motion/recipes/text/shine.md) | a band of light across the letters |
| [`GradientText`](../skills/drapeui-motion/recipes/text/gradient-text.md) | colours drift through the letters |
| [`Typewriter`](../skills/drapeui-motion/recipes/text/typewriter.md) | typed out behind a caret |
| [`PlaceholderCycle`](../skills/drapeui-motion/recipes/text/placeholder-cycle.md) | search hints that change |
| [`Scramble`](../skills/drapeui-motion/recipes/text/scramble.md) | decodes from random glyphs |
| [`CountUp`](../skills/drapeui-motion/recipes/text/count-up.md) | counts up once |
| [`NumberRoll`](../skills/drapeui-motion/recipes/text/number-roll.md) | digits roll to a new value |
| [`StreamText`](../skills/drapeui-motion/recipes/text/stream-text.md) | streams in like an AI answer |
| [`TextMorph`](../skills/drapeui-motion/recipes/text/text-morph.md) | a label morphs to the next |
| [`Annotate`](../skills/drapeui-motion/recipes/text/annotate.md) | underline, circle, box, strike, highlighter |
| [`WeightWave`](../skills/drapeui-motion/recipes/text/weight-wave.md) | letters swell toward the pointer |
| [`OutlineFill`](../skills/drapeui-motion/recipes/text/outline-fill.md) | an outlined link fills in |
| [`Marquee`](../skills/drapeui-motion/recipes/text/marquee.md) | a row that scrolls forever, with a pause |
| [`ReadMore`](../skills/drapeui-motion/recipes/text/read-more.md) | long text opens smoothly |

## Bringing words in

### Rises word by word

**Works.** The headline rises into place one word after another, with a soft blur. It reads as one thought arriving.

- Readable in 374ms (Chromium), 535ms (Firefox), 409ms (WebKit); with reduced motion in 109–152ms.
- Screen readers got the whole headline in all three.

Use [`SplitReveal`](../skills/drapeui-motion/recipes/text/split-reveal.md).

### Rises letter by letter

**Conditional.** Each letter rises in turn. Dramatic on one short word; on a sentence the ripple takes too long and the letters stop reading as words.

- "Hello" was readable in 327–408ms and read whole by screen readers, because the letters are hidden and the word sits beside them. Compare [Letters read one by one](#letters-read-one-by-one).

Use [`SplitReveal`](../skills/drapeui-motion/recipes/text/split-reveal.md) with `by="letter"`.

### One word that changes

**Works.** "Interfaces for designers", then founders, small teams, you: one word swaps for the next, sliding up.

- The first version held a slot as wide as the longest word, so "you" sat in a gap made for "small teams", with empty space on both sides. Now the space eases to each word's width while the old word leaves, and the new word rises into it. The sentence closes up smoothly instead of jumping. Compare [A word that pushes the line](#a-word-that-pushes-the-line).
- Screen readers hear the sentence once, with the first word; the rotation is hidden.
- The trade: the rest of the line does move, smoothly, and Chromium counts that as layout shift: 0.0856 over the test, under the 0.1 that counts as good. Where nothing may move at all (a line above a form, a page fighting for its layout-shift score), `fit="longest"` keeps the reserved slot and records 0.

Use [`RotatingWords`](../skills/drapeui-motion/recipes/text/rotating-words.md).

### Light passes over

**Works.** A band of light crosses the letters every few seconds. Nothing moves; only the paint.

- The first band mixed in the theme's primary, and on a black primary it barely showed. The band is now a near-white tint of the text colour with soft edges, and clearly visible on dark text. On light text, give it a colour with a hue.
- No slow frames with the CPU slowed 4×. With reduced motion it doesn't sweep.

Use [`Shine`](../skills/drapeui-motion/recipes/text/shine.md).

### Colours drift through

**Conditional.** The theme's colours drift slowly through a word. Only on a word or two, and only if every colour in the gradient passes contrast against the background. On a monochrome theme the default colours are greys; give it real hues.

Use [`GradientText`](../skills/drapeui-motion/recipes/text/gradient-text.md).

## Typing and decoding

### Typed out

**Conditional.** A short line types out behind a caret, deletes, and types the next. Good for example prompts on a developer tool. The space for the longest line is held from the start, so nothing grows. Only for short lines: see [Typing a whole paragraph](#typing-a-whole-paragraph).

Use [`Typewriter`](../skills/drapeui-motion/recipes/text/typewriter.md).

### Hints that change in a search

**Works.** An empty search field cycles through examples, each rolling up into place, and stops once you type.

- The field's name stayed "Search the docs" in all three browsers; the moving hints are hidden from screen readers, so nobody is read a carousel.

Use [`PlaceholderCycle`](../skills/drapeui-motion/recipes/text/placeholder-cycle.md).

### Decodes from glyphs

**Conditional.** The title resolves from random characters, left to right. It suits technical and security brands, and short monospaced text. Readable in about one second in Chromium and Firefox; the real text holds the width, so nothing shifts as glyphs of other widths pass through.

Use [`Scramble`](../skills/drapeui-motion/recipes/text/scramble.md).

## Numbers

### Counts up once

**Works.** Each number counts up to its value the first time it's seen. Readable in 1.7–1.9s, without moving anything around it; with reduced motion it's simply there.

Use [`CountUp`](../skills/drapeui-motion/recipes/text/count-up.md).

### Digits roll to the new price

**Works.** Switching Monthly to Yearly rolls each digit to its new value like an odometer.

- The first version dropped from four digits to three in one frame, and the price and "/ month" jumped 34px. Now a new digit opens its own space while it rolls in, and a leaving one rolls out and closes, so the line widens and narrows smoothly.
- Screen readers got "$1,490 / year" after the switch in all three browsers.

Use [`NumberRoll`](../skills/drapeui-motion/recipes/text/number-roll.md).

### A live total ticks up

**Works.** A total that changes while people watch: only the digits that change roll. No slow frames under a 4× slower CPU. With reduced motion the number still changes, without rolling.

Use [`NumberRoll`](../skills/drapeui-motion/recipes/text/number-roll.md).

## Text that changes as you watch

### Streams in like an AI answer

**Works.** The answer arrives a few words at a time, each word fading out of a blur, with a dot at the end while more is coming.

- Readable in full in 2.9–3.1s, and screen readers wait for it: the paragraph is `aria-busy` while it streams and not after, in all three browsers.
- Words arrive whole, so lines only wrap at word boundaries.
- Two layout lessons. Anything under the answer is pushed down with every new line, so the lab keeps Ask again above it. And an answer box only as wide as its text grows sideways with every word; the founder caught this in the first version. With a fixed width, layout shift fell from 0.046 to 0.0005.

Use [`StreamText`](../skills/drapeui-motion/recipes/text/stream-text.md), only for text that really is produced over time.

### Label morphs to the next

**Works.** "Billed monthly" to "Billed yearly", "Follow" to "Following": letters the two labels share glide to their new places, the rest fade, and the button eases to its new width. The new label was announced in all three browsers, and the leaving letters cleaned up after themselves.

Use [`TextMorph`](../skills/drapeui-motion/recipes/text/text-morph.md).

### Marked by hand

**Works.** As a paragraph comes into view, an underline, a circle, a strike and a highlighter stroke draw themselves in one after another, like someone annotating as they talk.

- The first version drew long marks only partly: a stretched SVG `viewBox` throws off the pen length. The marks are now scaled to the phrase's real size before drawing.
- The first wrapper was `inline-block`, and screen readers heard "says why , and". Making it inline fixed the sentence in all three browsers.

Use [`Annotate`](../skills/drapeui-motion/recipes/text/annotate.md).

## Display type

### Letters swell toward the pointer

**Conditional.** Moving the pointer along a word makes the letters near it heavier, falling off to either side. It needs a variable font, and it only exists for a mouse.

- Heavier letters are wider, so a naive version stretches the word. Each letter keeps its heaviest width from the start, and the word's width changed by 0px while the pointer swept across it in all three browsers. No slow frames under a 4× slower CPU.
- At 8xl the word overflowed a phone screen in Firefox and WebKit; display type needs a smaller size on phones.

Use [`WeightWave`](../skills/drapeui-motion/recipes/text/weight-wave.md).

### Big link fills in

**Conditional.** Huge outlined menu or footer words fill with colour from the left when the pointer rests on one, and run back when it leaves. Only at display sizes, where an outline is readable. Keyboard focus fills it the same way; WebKit, like Safari, doesn't Tab to links by default. On touch screens the word is simply solid.

Use [`OutlineFill`](../skills/drapeui-motion/recipes/text/outline-fill.md).

### A row that scrolls by

**Conditional.** Names drift sideways forever, fading at the edges. It paused on hover, on keyboard focus and with its own pause button in all three browsers, and the repeated copy is hidden from screen readers.

- Conditional because it moves forever: one per page, never for something people must read, and always with the pause button.
- The first version made the whole page scroll sideways on a phone: the track's width leaked out of its flex box. `min-width: 0` on the view fixed it.

Use [`Marquee`](../skills/drapeui-motion/recipes/text/marquee.md).

### Read more opens smoothly

**Works.** Long text shows three lines, fading at the bottom; Read more opens it smoothly to full height. The whole text is in the page all along, so search and screen readers get all of it, and the button reports `aria-expanded` in all three browsers. It opens in under half a second, inside the window browsers count as caused by the click, so it isn't a layout shift.

Use [`ReadMore`](../skills/drapeui-motion/recipes/text/read-more.md).

## What goes wrong

### Typing a whole paragraph

**Doesn't work.** A paragraph typed out a character at a time. It took 15.6s (Chromium), 15.6s (Firefox) and 19.5s (WebKit) before the last word could be read, and nobody reads that slowly. The same answer as a [stream](#streams-in-like-an-ai-answer) was readable in 3s. If the words are ready, show them.

### A word that pushes the line

**Doesn't work.** The changing word with nothing reserved and nothing animated: every swap snaps the rest of the line to a new place. Chromium recorded a layout shift of 0.0079, where [One word that changes](#one-word-that-changes) eases the line instead.

### Letters read one by one

**Doesn't work.** A heading split into a `<span>` per letter, and nothing else. It looks the same as the working version, but the accessibility tree gave "H e l l o" in all three browsers. Hide the letters (`aria-hidden`) and put the word beside them in a visually hidden copy.

## What the tests didn't cover

- **Real screen readers.** The tests read the accessibility tree, which is what screen readers are given; VoiceOver, NVDA and JAWS were not run.
- **Real phones.** Phones were emulated in Chromium and WebKit.
- **Languages.** Splitting by letter or word assumes spaces between words and letters that stand alone; Thai, Chinese, Japanese and scripts with joined letters (Arabic) need a different approach.
- **Fonts loading late.** The tests ran with fonts already cached; a late font can change the width a slot reserved.
