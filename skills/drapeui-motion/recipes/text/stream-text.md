---
name: stream-text
title: Stream text
category: text
summary: Text that arrives like a streamed AI answer: a few words at a time, each fading out of a blur, with a caret while it comes.
---

# Stream text

An answer that arrives the way a model streams it: a few words at a time, each word fading up out of a soft blur, with a pulsing dot at the end while more is coming. It turns waiting into reading, which is why chat products stream instead of showing a spinner.

## Use it for

- Chat answers, AI summaries, generated descriptions: text that really is produced over time.
- Not to fake streaming for text you already have. If the words are ready, show them.

## Build it

Words are appended whole, never letter by letter, so a line only ever wraps at a word boundary and the text under the reader's eye doesn't re-flow mid-word. Each word plays a short CSS fade-and-unblur when it's added. The paragraph is `aria-busy` while it streams, so screen readers wait and read the finished answer instead of every chunk. Keep anything that sits under the answer (buttons, the next message) out of its way: as the answer grows, whatever is below it moves down with every line.

<!-- source: components/motion/stream-text.tsx -->
```tsx
"use client";

import { useEffect, useState } from "react";

/**
 * Text that arrives the way an AI answer streams in: a few words at a time, each one
 * fading up out of a soft blur, with a caret at the end while it's still coming. Words
 * arrive whole, so a line never re-wraps mid-word. The region is `aria-busy` while it
 * streams, so screen readers read the answer once it's complete instead of every chunk.
 * Pass `text`; change `run` to stream it again.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-stream-in { from { opacity: 0; filter: blur(var(--stream-blur, 4px)); } }
@keyframes drape-stream-caret { 50% { opacity: 0.2; } }
.drape-stream-word { animation: drape-stream-in calc(var(--dui-duration-slow, 320ms) * 1.6) var(--dui-ease-out, ease-out) both; }
.drape-stream-caret { display: inline-block; width: 0.5em; height: 0.5em; margin-inline-start: 0.2em; border-radius: 9999px;
  background: currentColor; vertical-align: 0.1em; animation: drape-stream-caret 900ms ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .drape-stream-word { animation: none; }
  .drape-stream-caret { animation: none; opacity: 0.5; }
}
}
`;

export function StreamText({
  text,
  run = 0,
  wordsPerSecond = 28,
  className = "",
}: {
  text: string;
  /** Change it to stream the text again. */
  run?: number;
  /** How fast the words arrive. Real model output comes in bursts; this adds that jitter. */
  wordsPerSecond?: number;
  className?: string;
}) {
  const tokens = text.split(/(\s+)/);
  const [n, setN] = useState(0);

  // biome-ignore lint/correctness/useExhaustiveDependencies: restart when `run` changes
  useEffect(() => {
    setN(0);
    let shown = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      // Arrive in small bursts of one to four words, like tokens off a network.
      shown = Math.min(tokens.length, shown + 2 * (1 + Math.floor(Math.random() * 4)));
      setN(shown);
      if (shown < tokens.length)
        timer = setTimeout(tick, (2500 / wordsPerSecond) * (0.5 + Math.random()));
    };
    timer = setTimeout(tick, 250);
    return () => clearTimeout(timer);
  }, [text, run, wordsPerSecond]);

  const streaming = n < tokens.length;
  return (
    <p className={className} aria-busy={streaming}>
      <style href="drapeui-stream-text" precedence="drapeui">
        {css}
      </style>
      {tokens.slice(0, n).map((t, i) =>
        /\s/.test(t) || !t ? (
          t
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: tokens only ever append, so the index is stable
          <span key={i} className="drape-stream-word">
            {t}
          </span>
        ),
      )}
      {streaming && <span aria-hidden className="drape-stream-caret" />}
    </p>
  );
}
```

```tsx
<StreamText text={answer} run={askCount} className="text-lg leading-relaxed" />
```

## Make it yours

| Knob | Calm | Lively | Springy |
| --- | --- | --- | --- |
| Word fade | `--dui-duration-slow` × 1.6 | same | same |
| `--stream-blur` | `3px` | `4px` | `4px` |

- In a real app, append to `text` as tokens arrive; the component only animates what's new.
- Put the question's actions above the answer, or pin the input to the bottom of the screen, so nothing jumps while it streams.
- Give the answer a fixed width (`w-full` in its column). A box that's only as wide as its text widens with every word until it reaches its maximum, so a centred answer grows sideways while it streams.

## Accessibility

- `aria-busy` while streaming, cleared when done.
- With reduced motion words appear without fading, still as they arrive, because the arrival itself is information.
