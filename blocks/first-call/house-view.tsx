"use client";

import { memo, type Ref, useImperativeHandle, useRef } from "react";
import s from "./first-call.module.css";
import { draw, PARTS, phase, VIEW } from "./house";

export type Painter = { paint: (week: number) => void };

/** The first week is rendered by React; after that `paint` rewrites only the parts that changed. */
export const HouseView = memo(function HouseView({
  week,
  ref,
}: {
  week: number;
  ref: Ref<Painter>;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const last = useRef<string[]>([]);

  useImperativeHandle(ref, () => ({
    paint(now) {
      const groups = svg.current?.querySelectorAll<SVGGElement>("[data-part]");
      if (!groups) return;
      PARTS.forEach((part, i) => {
        const state = phase(part, now);
        const key = `${state.t.toFixed(4)} ${state.gone.toFixed(3)}`;
        if (last.current[i] === key) return;
        last.current[i] = key;
        const group = groups[i];
        const { opacity, paths } = draw(part, state);
        group.style.display = opacity ? "" : "none";
        group.setAttribute("opacity", String(opacity));
        if (opacity) paths.forEach((d, k) => void group.children[k].setAttribute("d", d));
      });
    },
  }));

  return (
    <svg
      ref={svg}
      className={s.house}
      viewBox={VIEW.box}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="first-call-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8fc9e8" />
          <stop offset="0.42" stopColor="#dff0f6" />
        </linearGradient>
        <linearGradient id="first-call-evening" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.24" stopColor="#3f76ad" />
          <stop offset="0.42" stopColor="#b9c6d8" />
          <stop offset="0.46" stopColor="#ffd9b0" />
        </linearGradient>
        <linearGradient id="first-call-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9b0" />
          <stop offset="1" stopColor="#ffc25e" />
        </linearGradient>
        <linearGradient id="first-call-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect x="-400" y="-400" width="2000" height="1640" fill="url(#first-call-day)" />
      {PARTS.map((part) => {
        const { opacity, paths } = draw(part, phase(part, week));
        return (
          <g
            key={part.id}
            data-part={part.id}
            opacity={opacity}
            style={opacity ? undefined : { display: "none" }}
          >
            {part.layers.map((layer, k) => (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: layers never change order
                key={k}
                d={opacity ? paths[k] : ""}
                fill={layer.fill ?? "none"}
                stroke={layer.stroke}
                strokeWidth={layer.width}
                strokeLinejoin="round"
              />
            ))}
          </g>
        );
      })}
    </svg>
  );
});
