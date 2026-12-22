---
name: split-reveal
title: Split reveal
category: text
summary: A headline that rises into place word by word, or letter by letter, with a soft blur.
---

# Split reveal

The headline arrives in pieces instead of all at once. Each word (or letter) rises a little, fades in and sharpens from a slight blur, one after another.

## Use it for

- The one headline on a hero or an empty state.
- Not for body text, labels or anything the user reads more than once. One split reveal per screen.

## Build it

Self-contained: the keyframes travel with the component through React 19's `<style href precedence>`, so there's nothing to add to the stylesheet. Works in server components.

<!-- source: components/motion/split-reveal.tsx -->
```tsx
import { type CSSProperties, type ElementType, Fragment } from "react";

/**
 * A headline that rises into place word by word, or letter by letter.
 * Timing comes from drapeui's motion tokens, with fallbacks for apps without them.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-split-reveal {
  from {
    opacity: 0;
    transform: translateY(var(--split-distance, 0.5em));
    filter: blur(var(--split-blur, 6px));
  }
}
.drape-split-reveal .drape-split-part {
  display: inline-block;
  animation: drape-split-reveal var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both;
  animation-delay: calc(var(--split-delay, 0ms) + var(--i) * var(--split-stagger, 45ms));
}
@media (prefers-reduced-motion: reduce) {
  .drape-split-reveal .drape-split-part {
    animation: none;
  }
}
}
`;

interface SplitRevealProps {
  text: string;
  /** Split into words (default) or letters. */
  by?: "word" | "letter";
  as?: ElementType;
  className?: string;
  /** Time between parts. Letters want less than words. */
  stagger?: string;
  /** Wait before the first part, e.g. to follow another entrance. */
  delay?: string;
}

export function SplitReveal({
  text,
  by = "word",
  as: Tag = "h1",
  className = "",
  stagger,
  delay,
}: SplitRevealProps) {
  let index = 0;
  const words = text.split(" ");
  const style = {
    ...(stagger ? { "--split-stagger": stagger } : {}),
    ...(delay ? { "--split-delay": delay } : {}),
  } as CSSProperties;

  return (
    <Tag className={`drape-split-reveal ${className}`} style={style} aria-label={text}>
      <style href="drapeui-split-reveal" precedence="drapeui">
        {css}
      </style>
      {words.map((word, w) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, position is identity
        <Fragment key={`${word}-${w}`}>
          {/* Letters of one word stay together, so the line only breaks between words. */}
          <span aria-hidden className="inline-block whitespace-nowrap">
            {by === "word" ? (
              <span className="drape-split-part" style={{ "--i": index++ } as CSSProperties}>
                {word}
              </span>
            ) : (
              Array.from(word).map((letter, l) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, position is identity
                  key={`${letter}-${l}`}
                  className="drape-split-part"
                  style={{ "--i": index++ } as CSSProperties}
                >
                  {letter}
                </span>
              ))
            )}
          </span>
          {/* The space sits between the words, where the line can break. */}
          {w < words.length - 1 && " "}
        </Fragment>
      ))}
    </Tag>
  );
}
```

```tsx
<SplitReveal text="Ship your ideas faster" className="font-heading text-5xl font-bold" />
<SplitReveal text="Letter by letter" by="letter" as="p" stagger="18ms" delay="300ms" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| `--split-distance` | `0.25em` | `0.5em` | `0.7em` |
| `--split-blur` | `0px` | `6px` | `4px` |
| `stagger` (words) | `70ms` | `45ms` | `35ms` |

- **Timing:** the duration and curve come from `--dui-duration-slow` and `--dui-ease-spring`, so a springy design overshoots and a calm one settles.
- **Editorial or serif designs:** words, not letters.
- **Playful designs:** letters with a short stagger.
- **Below the fold:** start it when it scrolls into view; see [reveal on scroll](../scroll/reveal-on-scroll.md).

## Accessibility

- The heading keeps its full text in `aria-label`, and the pieces are `aria-hidden`, so screen readers read one sentence.
- With reduced motion the text is simply there.
