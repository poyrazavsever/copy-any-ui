import type { CSSProperties, ReactNode } from "react";

/**
 * One drawn thing that comes apart into its layers. `open` says how far, from 0 (one object) to
 * 1 (fully apart), and the layers let go from the top down, each one's name appearing beside it.
 * Drive `open` with the scroll position: wrap it in PinScrub. Every size is a share of the
 * drawing's width, so it holds together at any size.
 */

const css = `
@layer theme, base, components, utilities;
@layer components {
  .drape-layers { --art: 58; container-type: inline-size; }
  .drape-layers__list { --u: calc(var(--art) * 0.01cqw); position: relative; margin: 0; padding: 0; list-style: none; height: calc(var(--room) * var(--u)); }
  .drape-layers__layer { position: absolute; inset-inline: 0; bottom: calc((var(--rest) + var(--lift)) * var(--u)); }
  .drape-layers__art { display: block; width: calc(var(--art) * 1cqw); }
  .drape-layers__name { position: absolute; inset-inline-start: calc((var(--art) + 4) * 1cqw); inset-inline-end: 0; top: 50%; translate: 0 -50%; opacity: var(--named); }
}
`;

export interface Layer {
  id: string;
  /** The layer's name and, if it helps, a few words about it. */
  name: ReactNode;
  /** The drawing. Give every layer the same width so the edges line up. */
  art: ReactNode;
  /** Where its bottom edge sits in the closed object: percent of the drawing's width. */
  rest: number;
}

interface LayerStackProps {
  /** Bottom layer first. */
  layers: Layer[];
  /** 0 is closed, 1 is fully apart. */
  open: number;
  /** Height of the closed object, in percent of the drawing's width. */
  height: number;
  /** Gap opened between neighbours, in percent of the drawing's width. */
  gap?: number;
  className?: string;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const round = (n: number) => Math.round(n * 100) / 100;

export function LayerStack({ layers, open, height, gap = 20, className = "" }: LayerStackProps) {
  const joints = Math.max(1, layers.length - 1);
  // Each joint opens over its own stretch of the way, the top one first; the stretches overlap.
  const span = 1.6 / (joints + 0.6);
  const joint = (i: number) =>
    ease(clamp((open - ((joints - 1 - i) / Math.max(1, joints - 1)) * (1 - span)) / span));
  let lift = 0;

  return (
    <div className={`drape-layers ${className}`}>
      <style href="drapeui-layer-stack" precedence="drapeui">
        {css}
      </style>
      <ol
        reversed
        className="drape-layers__list"
        style={{ "--room": height + gap * joints } as CSSProperties}
      >
        {layers.map((layer, i) => {
          if (i > 0) lift += gap * joint(i - 1);
          const named = joint(i === 0 ? 0 : i - 1);
          return (
            <li
              key={layer.id}
              className="drape-layers__layer"
              style={
                {
                  "--rest": layer.rest,
                  "--lift": round(lift),
                  "--named": round(clamp((named - 0.4) * 2)),
                  zIndex: i,
                } as CSSProperties
              }
            >
              <span className="drape-layers__art" aria-hidden>
                {layer.art}
              </span>
              <span className="drape-layers__name">{layer.name}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
