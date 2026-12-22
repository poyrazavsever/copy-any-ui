"use client";

import { useState } from "react";
import { LayerStack } from "@/components/motion/layer-stack";
import { MorphShape } from "@/components/motion/morph-shape";
import { PinScrub } from "@/components/motion/pin-scrub";
import { SceneScrub } from "@/components/motion/scene-scrub";
import { onSurface, TurnObject } from "@/components/motion/turn-object";
import { Button } from "@/components/ui/button";

const DOTS = Array.from({ length: 24 }, (_, i) => ({
  at: i * 47,
  y: 60 + ((i * 37) % 120),
  r: 4 + (i % 3) * 2,
}));

export function TurnDemo() {
  return (
    <TurnObject label="Paper lantern, turn it" className="mx-auto w-72">
      {(angle) => (
        <svg viewBox="-110 0 220 250" role="img" aria-label="A round paper lantern">
          <rect x="-24" y="14" width="48" height="16" rx="4" className="fill-foreground" />
          <ellipse cx="0" cy="125" rx="100" ry="98" className="fill-primary" />
          {DOTS.map((d) => {
            const half = 100 * Math.sqrt(1 - ((d.y - 125) / 98) ** 2);
            const p = onSurface(angle, d.at, half);
            return p.front ? (
              <ellipse
                key={d.at}
                cx={p.x}
                cy={d.y}
                rx={d.r * p.squeeze}
                ry={d.r}
                className="fill-primary-foreground"
              />
            ) : null;
          })}
          <rect x="-24" y="220" width="48" height="12" rx="4" className="fill-foreground" />
        </svg>
      )}
    </TurnObject>
  );
}

const slab = (className: string, h: number) => (
  <svg viewBox={`0 0 200 ${h}`} className="block w-full" aria-hidden>
    <rect width="200" height={h} rx={Math.min(14, h / 2)} className={className} />
  </svg>
);

export function LayersDemo() {
  return (
    <PinScrub>
      {(p) => (
        <LayerStack
          className="mx-auto w-full max-w-md px-6"
          open={p}
          height={54}
          layers={[
            { id: "base", name: "Bread", rest: 0, art: slab("fill-chart-3", 30) },
            { id: "cheese", name: "Cheese", rest: 14, art: slab("fill-chart-4", 12) },
            { id: "leaf", name: "Leaves", rest: 19, art: slab("fill-chart-2", 14) },
            { id: "top", name: "Bread", rest: 25, art: slab("fill-chart-3", 46) },
          ]}
        />
      )}
    </PinScrub>
  );
}

const SHAPES = [
  {
    name: "Lump",
    d: "M40 180 C10 180 10 110 60 105 C80 100 120 100 140 105 C190 110 190 180 160 180 Z",
  },
  {
    name: "Bowl",
    d: "M70 180 C40 170 25 130 20 90 C60 98 140 98 180 90 C175 130 160 170 130 180 Z",
  },
  { name: "Vase", d: "M65 180 C20 150 40 80 80 20 C90 24 110 24 120 20 C160 80 180 150 135 180 Z" },
];

export function MorphDemo() {
  const [i, setI] = useState(0);
  return (
    <div className="mx-auto w-72">
      <svg viewBox="0 0 200 200" role="img" aria-label={SHAPES[i]?.name}>
        <MorphShape d={SHAPES[i]?.d ?? ""} className="fill-primary" />
      </svg>
      <div className="mt-4 flex justify-center gap-2">
        {SHAPES.map((s, n) => (
          <Button
            key={s.name}
            variant={n === i ? "default" : "outline"}
            aria-pressed={n === i}
            onClick={() => setI(n)}
          >
            {s.name}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function SceneDemo() {
  return (
    <PinScrub still={0.5}>
      {(p) => (
        <SceneScrub
          className="mx-auto w-full max-w-lg px-6"
          at={p}
          stops={[
            {
              name: "Morning",
              vars: { "--sky": "#cfe6f5", "--sun-x": "60px", "--sun-y": "90px", "--lit": 0 },
            },
            {
              name: "Midday",
              vars: { "--sky": "#8cc8ee", "--sun-x": "200px", "--sun-y": "40px", "--lit": 0 },
            },
            {
              name: "Night",
              vars: { "--sky": "#16213f", "--sun-x": "360px", "--sun-y": "220px", "--lit": 1 },
            },
          ]}
        >
          {({ name }) => (
            <>
              <svg
                viewBox="0 0 400 220"
                role="img"
                aria-label={`A house at ${name.toLowerCase()}`}
                className="rounded-xl"
              >
                <rect width="400" height="220" style={{ fill: "var(--sky)" }} />
                <circle
                  r="22"
                  fill="#ffd166"
                  style={{ transform: "translate(var(--sun-x), var(--sun-y))" }}
                />
                <path d="M0 180 H400 V220 H0 Z" fill="#4b7f52" />
                <path d="M150 180 V120 L200 85 L250 120 V180 Z" fill="#e8ddcf" />
                <rect x="188" y="130" width="24" height="24" fill="#3a4a63" />
                <rect
                  x="188"
                  y="130"
                  width="24"
                  height="24"
                  fill="#ffd166"
                  style={{ opacity: "var(--lit)" }}
                />
              </svg>
              <p className="mt-4 font-heading text-2xl font-semibold">{name}</p>
            </>
          )}
        </SceneScrub>
      )}
    </PinScrub>
  );
}
