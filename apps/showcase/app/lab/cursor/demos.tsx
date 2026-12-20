"use client";

import { useEffect, useRef } from "react";
import { ClickSpark } from "@/components/motion/click-spark";
import { CursorFollower } from "@/components/motion/cursor-follower";
import { ImageTrail } from "@/components/motion/image-trail";
import { RevealLens } from "@/components/motion/reveal-lens";
import { Button } from "@/components/ui/button";

const HUES = [285, 215, 150, 35, 330, 190];
const art = (hue: number) =>
  `linear-gradient(135deg, oklch(0.78 0.12 ${hue}), oklch(0.58 0.16 ${hue + 40}))`;
const PROJECTS = ["Atlas", "Harbor", "Meadow", "Ember"];

/** A small portfolio: links and pictures for the ring to react to. */
function Portfolio({ labels }: { labels?: boolean }) {
  return (
    <div className="grid gap-6">
      <nav aria-label="Portfolio" className="flex gap-5 text-sm">
        {["Work", "Studio", "Journal", "Contact"].map((n) => (
          <a key={n} href={`#${n}`} className="font-medium hover:underline">
            {n}
          </a>
        ))}
      </nav>
      <ul className="grid grid-cols-2 gap-4">
        {PROJECTS.map((p, i) => (
          <li key={p}>
            <a
              href={`#${p}`}
              data-probe={i === 1 ? "" : undefined}
              data-cursor-label={labels ? "View" : undefined}
              className="grid gap-2"
            >
              <span
                className="block aspect-[16/10] rounded-xl"
                style={{ background: art(HUES[i]) }}
              />
              <span className="text-sm font-medium">{p}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FollowerDemo({ labels = false }: { labels?: boolean }) {
  return (
    <CursorFollower
      className="mx-auto w-full max-w-3xl rounded-2xl border bg-card p-6"
      follow={0.22}
    >
      <Portfolio labels={labels} />
    </CursorFollower>
  );
}

export function SparkDemo() {
  return (
    <ClickSpark className="mx-auto grid w-full max-w-xl place-items-center gap-4 rounded-2xl border bg-card p-12 text-center">
      <p className="font-heading text-2xl font-bold">Daily streak: 12 days</p>
      <p className="text-sm text-muted-foreground">Check in for today to keep it going.</p>
      <Button data-probe size="lg">
        Check in
      </Button>
    </ClickSpark>
  );
}

export function TrailDemo() {
  return (
    <ImageTrail
      images={HUES.map(art)}
      className="mx-auto grid min-h-[26rem] w-full max-w-4xl place-items-center rounded-3xl border bg-card px-8 text-center"
    >
      <div data-probe className="grid gap-3">
        <h2 className="font-heading text-4xl font-bold sm:text-5xl">Photographs, 2019–2026</h2>
        <p className="text-foreground/80">Move across the page to leave a trail of them.</p>
      </div>
    </ImageTrail>
  );
}

/** A wireframe on top; the finished design underneath. */
export function LensDemo() {
  const card = (finished: boolean) => (
    <div className={`grid h-full content-center gap-5 p-10 ${finished ? "bg-card" : "bg-muted"}`}>
      <div
        className={`h-9 w-2/3 rounded ${finished ? "" : "border-2 border-dashed border-muted-foreground/40"}`}
      >
        {finished && <h2 className="font-heading text-3xl font-bold">A calmer inbox</h2>}
      </div>
      <div
        className={`h-12 w-full rounded ${finished ? "" : "border-2 border-dashed border-muted-foreground/40"}`}
      >
        {finished && (
          <p className="text-muted-foreground">
            Sort, snooze and answer in one place. Everything else can wait.
          </p>
        )}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`aspect-[4/3] rounded-lg ${finished ? "" : "border-2 border-dashed border-muted-foreground/40"}`}
            style={finished ? { background: art(HUES[i]) } : undefined}
          />
        ))}
      </div>
      <div
        className={`h-10 w-36 rounded-full ${finished ? "bg-primary" : "border-2 border-dashed border-muted-foreground/40"}`}
      />
    </div>
  );
  return (
    <div data-probe className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border">
      <RevealLens
        top={card(false)}
        under={card(true)}
        size={110}
        label="Show the design"
        className="h-[26rem]"
      />
    </div>
  );
}

/**
 * Anti-pattern: the system cursor is hidden and a dot that trails far behind stands in
 * for it, so you point with something that isn't where your hand is.
 */
export function LaggyCursorDemo() {
  const dot = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = area.current;
    const d = dot.current;
    if (!el || !d) return;
    const t = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let frame = 0;
    const draw = () => {
      at.x += (t.x - at.x) * 0.06;
      at.y += (t.y - at.y) * 0.06;
      d.style.transform = `translate3d(${at.x - 8}px, ${at.y - 8}px, 0)`;
      frame = requestAnimationFrame(draw);
    };
    const move = (e: PointerEvent) => {
      t.x = e.clientX;
      t.y = e.clientY;
    };
    el.addEventListener("pointermove", move);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
    };
  }, []);
  return (
    <div
      ref={area}
      className="mx-auto w-full max-w-3xl rounded-2xl border bg-card p-6 [&_*]:cursor-none"
      style={{ cursor: "none" }}
    >
      <Portfolio />
      <div
        ref={dot}
        data-fake-cursor
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-50 size-4 rounded-full bg-foreground"
      />
    </div>
  );
}

/**
 * Anti-pattern: a follower with no check for touch. On a phone the "cursor" jumps to each
 * tap and stays there, a dot stuck on the page.
 */
export function TouchStuckDemo() {
  const dot = useRef<HTMLDivElement>(null);
  return (
    <div
      className="mx-auto w-full max-w-3xl rounded-2xl border bg-card p-6"
      onPointerMove={(e) => {
        if (dot.current)
          dot.current.style.transform = `translate3d(${e.clientX - 14}px, ${e.clientY - 14}px, 0)`;
      }}
      onPointerDown={(e) => {
        if (dot.current) {
          dot.current.style.opacity = "1";
          dot.current.style.transform = `translate3d(${e.clientX - 14}px, ${e.clientY - 14}px, 0)`;
        }
      }}
    >
      <Portfolio />
      <div
        ref={dot}
        data-fake-cursor
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-50 size-7 rounded-full border-2 border-foreground"
        style={{ opacity: 1 }}
      />
    </div>
  );
}
