"use client";

import { ArrowRight } from "lucide-react";
import { type PointerEvent, useLayoutEffect, useRef, useState } from "react";
import s from "./journal.module.css";
import { type Post, posts, type Topic, topics } from "./posts";

const pick = (topic: Topic) =>
  topic === "Everything" ? posts.slice(0, 5) : posts.filter((p) => p.topic === topic);

const EASE = "cubic-bezier(0.3, 0.9, 0.2, 1)";

type Snap = { rect: DOMRect; wide: string | undefined; node: HTMLElement };

export function JournalGrid() {
  const [topic, setTopic] = useState<Topic>("Everything");
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, Snap> | null>(null);
  const list = pick(topic);

  const choose = (next: Topic) => {
    if (next === topic || !grid.current) return;
    const snap = new Map<string, Snap>();
    for (const el of grid.current.querySelectorAll<HTMLElement>("[data-id]")) {
      snap.set(el.dataset.id as string, {
        rect: el.getBoundingClientRect(),
        wide: el.dataset.wide,
        node: el.cloneNode(true) as HTMLElement,
      });
    }
    before.current = snap;
    setTopic(next);
  };

  // FLIP: measure where cards were, let the grid lay out again, then play the difference.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per topic change
  useLayoutEffect(() => {
    const el = grid.current;
    const old = before.current;
    before.current = null;
    if (!el || !old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (const g of el.querySelectorAll("[data-ghost]")) g.remove();
    const cards = [...el.querySelectorAll<HTMLElement>("[data-id]")];
    for (const c of cards) for (const a of c.getAnimations()) a.cancel();
    const base = el.getBoundingClientRect();
    const kept = new Set<string>();
    const travel = new Map<string, string>();
    let fresh = 0;

    cards.forEach((c, i) => {
      const id = c.dataset.id as string;
      const was = old.get(id);
      const now = c.getBoundingClientRect();
      if (was) {
        const dx = was.rect.left - now.left;
        const dy = was.rect.top - now.top;
        const timing = { duration: 720, easing: EASE, delay: i * 25, fill: "backwards" } as const;
        const settle = () => {
          c.style.zIndex = "";
        };
        c.style.zIndex = "2";
        if (was.wide === c.dataset.wide) {
          kept.add(id);
          c.animate(
            [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
            timing,
          ).onfinish = settle;
        } else {
          // Changed shape: travel along with its old self and dissolve into the new layout.
          travel.set(id, `translate(${-dx}px, ${-dy}px)`);
          c.animate(
            [
              { opacity: 0, transform: `translate(${dx}px, ${dy}px)` },
              { opacity: 1, offset: 0.3 },
              { opacity: 1, transform: "translate(0, 0)" },
            ],
            timing,
          ).onfinish = settle;
        }
        return;
      }
      c.animate(
        [
          { opacity: 0, transform: "translateY(36px) scale(0.94)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 620, easing: EASE, delay: 140 + fresh++ * 60, fill: "backwards" },
      );
    });

    // Cards that left (or changed shape) fade out where they stood.
    for (const [id, was] of old) {
      if (kept.has(id)) continue;
      const g = was.node;
      g.removeAttribute("data-id");
      g.dataset.ghost = "";
      g.inert = true;
      g.setAttribute("aria-hidden", "true");
      Object.assign(g.style, {
        position: "absolute",
        margin: "0",
        left: `${was.rect.left - base.left}px`,
        top: `${was.rect.top - base.top}px`,
        width: `${was.rect.width}px`,
        height: `${was.rect.height}px`,
        animation: "none",
      });
      el.append(g);
      const to = travel.get(id);
      const out = to
        ? g.animate([{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0, transform: to }], {
            duration: 720,
            easing: EASE,
            fill: "forwards",
          })
        : g.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.95)" }], {
            duration: 260,
            easing: "ease-out",
            fill: "forwards",
          });
      out.onfinish = () => g.remove();
    }
  }, [topic]);

  return (
    <>
      <fieldset className={s.topics}>
        <legend className={s.srOnly}>Filter by topic</legend>
        {topics.map((t) => (
          <label key={t} data-on={t === topic || undefined}>
            <input
              type="radio"
              name="journal-topic"
              value={t}
              checked={t === topic}
              onChange={() => choose(t)}
            />
            {t}
          </label>
        ))}
      </fieldset>
      <p className={s.srOnly} aria-live="polite">
        {list.length} posts
      </p>
      <ul ref={grid} className={s.grid}>
        {list.map((p, i) => (
          <Card
            key={p.id}
            post={p}
            lead={i === 0}
            wide={i === 0 || (list.length === 4 && i === 3)}
            order={i}
          />
        ))}
      </ul>
    </>
  );
}

function Card({
  post,
  lead,
  wide,
  order,
}: {
  post: Post;
  lead: boolean;
  wide: boolean;
  order: number;
}) {
  // The photo is a little larger than its frame and slides towards the pointer.
  const pan = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const rest = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty("--px");
    e.currentTarget.style.removeProperty("--py");
  };

  return (
    <li
      data-id={post.id}
      data-wide={wide ? "yes" : "no"}
      className={s.card}
      style={{ animationDelay: `${200 + order * 70}ms` }}
      onPointerMove={pan}
      onPointerLeave={rest}
    >
      <div className={s.photo}>
        {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
        <img src={`/sections/journal/${post.id}.jpg`} alt="" draggable={false} />
      </div>
      <div className={s.text}>
        <p className={s.meta}>
          {post.topic} <span>{post.minutes} min</span>
        </p>
        <h3>
          <a href={`#${post.id}`}>
            <span>{post.title}</span>
          </a>
        </h3>
        {wide && <p className={s.intro}>{post.intro}</p>}
        {lead && (
          <span className={s.more} aria-hidden="true">
            Read it
            <ArrowRight />
          </span>
        )}
      </div>
    </li>
  );
}
