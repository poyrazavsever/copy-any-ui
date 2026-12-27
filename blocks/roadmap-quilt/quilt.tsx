"use client";

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Block } from "./blocks";
import { type Cloth, makeCloth } from "./cloth";
import { type Area, areas, type Item, items, type Status, words } from "./data";
import s from "./roadmap-quilt.module.css";
import { Chosen, Sewn } from "./thread";

const onQuilt = items.filter((item) => item.status !== "idea");
const loose = items.filter((item) => item.status === "idea");
const kinds: Status[] = ["shipped", "sewing", "pinned", "idea"];

const Pin = ({ mine }: { mine?: boolean }) => (
  <svg viewBox="0 0 40 60" className={s.pin} data-mine={mine} aria-hidden="true">
    <path className={s.pinShade} d="M20 56 38 40" />
    <path className={s.pinSteel} d="M20 57V16" />
    <circle cx="20" cy="12" r="10" />
    <path className={s.pinShine} d="M14.5 9.500a6 6 0 0 1 4-3.5" />
  </svg>
);

/** How a status looks, small: the same signs as on the patches. */
const Sign = ({ status }: { status: Status }) => (
  <svg viewBox="0 0 28 28" className={s.sign} aria-hidden="true">
    <rect
      x="3"
      y="3"
      width="22"
      height="22"
      rx="3"
      data-loose={status === "idea" || status === "pinned"}
    />
    {status === "shipped" && <path strokeDasharray="4 2.5" d="M7.5 7.500h13v13h-13z" />}
    {status === "sewing" && <path strokeDasharray="4 2.5" d="M7.5 20.500v-13h13" />}
    {status === "pinned" && (
      <>
        <circle cx="8.5" cy="8.5" r="2.6" />
        <circle cx="19.5" cy="19.5" r="2.6" />
      </>
    )}
  </svg>
);

/** On a small patch a name takes two lines: only the space nearest the middle may break. */
function twoLines(name: string) {
  const spaces = [...name.matchAll(/ /g)].map((m) => m.index);
  const middle = (name.length - 1) / 2;
  const at = spaces.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  return [...name].map((c, i) => (c === " " && i !== at ? "\u00a0" : c)).join("");
}

function when({ status, when: day, version }: Item) {
  if (status === "shipped") return `Shipped ${day}, in ${version}`;
  if (status === "sewing") return `Sewing now, due ${day}`;
  if (status === "pinned") return `Pinned for ${day}`;
  return "An idea, no date yet";
}

export function Quilt() {
  /* What a visitor can change: the chosen patch, the area, and their own votes. */
  const [chosen, setChosen] = useState("find");
  const [area, setArea] = useState<Area | null>(null);
  const [votes, setVotes] = useState<string[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const blanket = useRef<HTMLDivElement>(null);
  const cloth = useRef<Cloth | null>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; far: boolean } | null>(
    null,
  );

  useEffect(() => {
    if (!blanket.current) return;
    const made = makeCloth(blanket.current);
    cloth.current = made;
    return () => made.stop();
  }, []);

  const item = items.find((i) => i.id === chosen) ?? items[0];
  const voted = votes.includes(item.id);
  const fits = (i: Item) => !area || i.area === area;

  const choose = useCallback((id: string, focus = false) => {
    setChosen(id);
    if (focus)
      list.current
        ?.querySelector<HTMLElement>(`[data-id="${id}"]`)
        ?.focus({ preventScroll: false });
  }, []);

  const filter = (to: Area | null) => {
    setArea(to);
    if (to && item.area !== to) {
      const first =
        items.find((i) => i.area === to && i.status === "sewing") ??
        items.find((i) => i.area === to);
      if (first) setChosen(first.id);
    }
  };

  /* Arrows go to the nearest patch in that direction, from the quilt to the table and back. */
  const keys = (event: KeyboardEvent) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
      event.key
    ];
    const all = [...(list.current?.querySelectorAll<HTMLElement>("[data-id]") ?? [])].filter(
      (el) => el.getAttribute("aria-disabled") !== "true",
    );
    const middle = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.width];
    };
    let to: HTMLElement | undefined;
    if (event.key === "Home") to = all[0];
    else if (event.key === "End") to = all[all.length - 1];
    else if (way) {
      const here = all.find((el) => el.dataset.id === chosen);
      if (!here) return;
      const [x, y, wide] = middle(here);
      let best = Number.POSITIVE_INFINITY;
      for (const el of all) {
        const [ox, oy] = middle(el);
        const ahead = (ox - x) * way[0] + (oy - y) * way[1];
        const aside = Math.abs((ox - x) * way[1]) + Math.abs((oy - y) * way[0]);
        if (el === here || ahead < wide * 0.4) continue;
        const cost = ahead + aside * 2.5;
        if (cost < best) [best, to] = [cost, el];
      }
    } else return;
    event.preventDefault();
    if (to?.dataset.id) choose(to.dataset.id, true);
  };

  const vote = () => {
    setVotes(voted ? votes.filter((id) => id !== item.id) : [...votes, item.id]);
  };

  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button) return;
    const box = event.currentTarget.getBoundingClientRect();
    drag.current = { x: event.clientX, y: event.clientY, left: box.left, top: box.top, far: false };
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    const from = drag.current;
    if (!from) return;
    const [dx, dy] = [event.clientX - from.x, event.clientY - from.y];
    if (!from.far) {
      if (Math.hypot(dx, dy) < 7) return;
      from.far = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    cloth.current?.pull(from.x - from.left, from.y - from.top, dx, dy);
  };
  const up = () => {
    if (drag.current?.far) cloth.current?.letGo();
    // A click that ends a drag comes right after this, and must not choose a patch.
    const was = drag.current;
    if (was?.far)
      setTimeout(() => {
        if (drag.current === was) drag.current = null;
      });
    else drag.current = null;
  };

  const patch = (i: Item, n: number, table: boolean) => (
    // biome-ignore lint/a11y/useKeyWithClickEvents: the listbox around it has the keys
    <div
      key={i.id}
      role="option"
      aria-selected={chosen === i.id}
      aria-disabled={!fits(i)}
      aria-label={`${i.name}. ${when(i)}. ${i.area}`}
      tabIndex={chosen === i.id ? 0 : -1}
      className={s.patch}
      data-id={i.id}
      data-cell={table ? undefined : n}
      data-status={i.status}
      data-dim={!fits(i)}
      onClick={() => {
        if (!drag.current?.far && fits(i)) choose(i.id, true);
      }}
    >
      <span className={s.piece} data-pale={i.look.tones[0] === "cream"}>
        <Block {...i.look} />
        <span className={s.puff} />
        {(i.status === "shipped" || i.status === "sewing") && (
          <Sewn done={i.tasks ? i.tasks[0] / i.tasks[1] : 1} />
        )}
        <Chosen
          on={chosen === i.id}
          still={false}
          tug={(x, y) => {
            if (!table) cloth.current?.tug(n, x, y);
          }}
        />
        <span className={s.tag}>{twoLines(i.name)}</span>
        {i.status === "pinned" && (
          <>
            <Pin />
            <Pin />
          </>
        )}
        {votes.includes(i.id) && <Pin mine />}
      </span>
    </div>
  );

  return (
    <div className={s.layout}>
      <h1>Plainday, patch by patch</h1>

      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset would need a visible legend */}
      <div className={s.filter} role="group" aria-label="Show one area">
        {[null, ...areas].map((a) => (
          <button
            type="button"
            key={a ?? "all"}
            aria-pressed={area === a}
            onClick={() => filter(a)}
          >
            {a ?? "All"}
          </button>
        ))}
      </div>

      <div className={s.now}>
        <div className={s.detail} aria-live="polite">
          <p className={s.when}>
            <Sign status={item.status} />
            {when(item)}
          </p>
          <h2>{item.name}</h2>
          <p>{item.note}</p>
          {item.tasks && (
            <p className={s.tasks}>
              {item.tasks[0]} of {item.tasks[1]} tasks done, like its seam.
            </p>
          )}
        </div>
        {item.status === "shipped" ? (
          <p className={s.asked}>
            <b>{item.votes}</b> people voted for it
          </p>
        ) : (
          <button type="button" className={s.vote} aria-pressed={voted} onClick={vote}>
            <span>{voted ? "Your pin is in" : "Pin your vote"}</span>
            <b>{item.votes + (voted ? 1 : 0)}</b>
          </button>
        )}
      </div>

      <div
        className={s.patches}
        ref={list}
        role="listbox"
        aria-label="Roadmap patches"
        tabIndex={-1}
        onKeyDown={keys}
      >
        {/* biome-ignore lint/a11y/useSemanticElements: a group of options inside a listbox */}
        <div
          className={s.blanket}
          ref={blanket}
          role="group"
          aria-label="On the quilt"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <svg className={s.backing} aria-hidden="true">
            <path data-edge className={s.fall} />
            <path data-edge className={s.binding} />
          </svg>
          {onQuilt.map((i, n) => patch(i, n, false))}
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a group of options inside a listbox */}
        <div className={s.table} role="group" aria-label="Still on the table">
          {loose.map((i, n) => patch(i, n, true))}
        </div>
      </div>

      <ul className={s.key}>
        {kinds.map((kind) => (
          <li key={kind}>
            <Sign status={kind} />
            <b>{items.filter((i) => i.status === kind && fits(i)).length}</b> {words[kind].key}
          </li>
        ))}
      </ul>
    </div>
  );
}
