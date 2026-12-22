---
name: scene-scrub
title: Scene scrub
category: object
summary: A drawn scene that changes as the reader scrolls, such as dawn to night or raw to done.
---

# Scene scrub

A whole drawing moves between the stops you define while the page scrolls. Colours, positions and light change together, because every stop sets the same CSS variables, and the words change with them.

## Use it for

- Time and change: a place from morning to night, a season, a roast from light to dark, a room before and after.
- Not for data people need to read exactly. Use a chart.

## Build it

It has no state of its own. Wrap it in [pin scrub](../scroll/pin-scrub.md) and pass the progress on:

```text
<PinScrub still={0.5}>{(p) => <SceneScrub at={p} stops={stops}>{({ name }) => …}</SceneScrub>}</PinScrub>
```

Give it at least two stops with the same variable names; numbers and colours are both mixed. In the drawing, use the variables: `fill: var(--sky)`, `transform: translate(var(--sun-x), var(--sun-y))`, `opacity: var(--lit)`. Use `index` or `name` to change the words.

**Do not put a time slider under it.** It reads as a video's progress bar. If people should be able to jump to a moment, offer the moments by name ("19.30 First tables") as buttons that scroll there.

<!-- source: components/motion/scene-scrub.tsx -->
```tsx
import type { CSSProperties, ReactNode } from "react";

/**
 * A drawn scene that moves between the stops you give it: dawn to night, raw to done, empty to
 * full. Each stop sets the same CSS variables; the drawing uses them for its colours, positions
 * and light. `at` runs from 0 to 1. Drive it with the scroll position: wrap it in PinScrub.
 */

export interface SceneStop {
  /** Given to `children`, e.g. "Sunset". */
  name: string;
  /** The same variable names in every stop. Numbers (with or without a unit) or colours. */
  vars: Record<string, string | number>;
}

const NUMBER = /^(-?\d*\.?\d+)([a-z%]*)$/i;

function mix(a: string | number, b: string | number, t: number) {
  const from = NUMBER.exec(String(a));
  const to = NUMBER.exec(String(b));
  if (from && to) {
    const n = Number(from[1]) + (Number(to[1]) - Number(from[1])) * t;
    return `${Math.round(n * 1000) / 1000}${to[2] || from[2]}`;
  }
  return `color-mix(in oklab, ${b} ${Math.round(t * 1000) / 10}%, ${a})`;
}

interface SceneScrubProps {
  /** At least two, in order. */
  stops: SceneStop[];
  /** 0 is the first stop, 1 the last. */
  at: number;
  /** The drawing and its words, given the index and name of the nearest stop. */
  children: (stop: { index: number; name: string }) => ReactNode;
  className?: string;
}

export function SceneScrub({ stops, at, children, className = "" }: SceneScrubProps) {
  const place = Math.min(1, Math.max(0, at)) * (stops.length - 1);
  const i = Math.min(Math.floor(place), Math.max(0, stops.length - 2));
  const from = stops[i];
  const to = stops[i + 1] ?? from;
  const index = Math.round(place);
  const vars: Record<string, string> = {};
  for (const key of Object.keys(from?.vars ?? {})) {
    const a = from?.vars[key] ?? 0;
    vars[key] = mix(a, to?.vars[key] ?? a, place - i);
  }
  return (
    <div className={className} style={vars as CSSProperties}>
      {children({ index, name: stops[index]?.name ?? "" })}
    </div>
  );
}
```

## Make it yours

- **Three to five stops.** Put one in the middle that goes somewhere unexpected; two only make a fade.
- **Tie it to facts:** let the text beside the scene change with it, so scrolling teaches something.
- **Small lives:** a cat that moves, a window that lights, a guest who leaves. One change per stop that is easy to miss.

## Accessibility

- Write what each stop shows in text; the drawing needs one label for the whole scene.
- Check text on the scene at every stop, not only the first.
- With reduced motion pin scrub shows the `still` stop; list the others in words.
