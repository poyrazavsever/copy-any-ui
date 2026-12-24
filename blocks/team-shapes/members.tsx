"use client";

import { ArrowUp } from "lucide-react";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import { type Group, groups, type Member, members, piece, whole } from "./data";
import { portraits } from "./portraits";
import s from "./team-shapes.module.css";

const useLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Members({ className }: { className: string }) {
  const [group, setGroup] = useState<Group | null>(null);
  const [red, setRed] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Map<string, DOMRect>>(null);

  const filter = (next: Group | null) => {
    // Where everyone stands now, also in the middle of a move.
    before.current = new Map(
      [...(grid.current?.children ?? [])].map((li) => [
        (li as HTMLElement).dataset.id ?? "",
        li.getBoundingClientRect(),
      ]),
    );
    setOpen(null);
    setGroup(next);
  };

  useLayout(() => {
    const old = before.current;
    if (!old || !grid.current || calm()) return;
    for (const li of grid.current.children as HTMLCollectionOf<HTMLElement>) {
      for (const a of li.getAnimations()) a.cancel();
      const from = old.get(li.dataset.id ?? "");
      const to = li.getBoundingClientRect();
      if (!from?.width || !to.width) continue;
      const [x, y] = [from.left - to.left, from.top - to.top];
      if (Math.hypot(x, y) < 1) continue;
      li.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], {
        duration: 750,
        easing: "cubic-bezier(0.3, 0.9, 0.2, 1)",
      });
    }
  }, [group]);

  // On arrival the pieces roll in from the left and stop behind their people.
  useEffect(() => {
    if (calm()) return;
    const all = grid.current?.querySelectorAll<SVGElement>("[data-piece]") ?? [];
    all.forEach((el, i) => {
      const end = getComputedStyle(el).transform;
      el.animate(
        [
          { transform: `translate(-260px, 0) ${end} rotate(-400deg)`, opacity: 0 },
          { opacity: 1, offset: 0.25 },
          { transform: `translate(0, 0) ${end} rotate(0deg)`, opacity: 1 },
        ],
        {
          duration: 1150,
          delay: Math.floor(i / 4) * 70 + (i % 4) * 45,
          easing: "cubic-bezier(0.2, 0.85, 0.2, 1)",
          fill: "backwards",
        },
      );
    });
  }, []);

  const order = group
    ? [...members.filter((m) => m.group === group), ...members.filter((m) => m.group !== group)]
    : members;

  return (
    <main className={className} data-red={red || undefined} id="top">
      <aside className={s.side}>
        <div className={s.rail}>
          <a href="#top" className={s.brand} aria-label="Klots, home">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <path d="M4 4H22V44H4Z" />
              <path d="M44 4A20 20 0 0 1 24 24V4Z" />
              <path d="M24 26L44 44H24Z" />
            </svg>
            <span>Klots</span>
          </a>
          <button
            type="button"
            role="switch"
            aria-checked={red}
            aria-label="Red page"
            className={s.flip}
            onClick={() => setRed(!red)}
          >
            <i />
          </button>
          <a href="#top" className={s.up} aria-label="Back to the top">
            <ArrowUp aria-hidden="true" />
          </a>
        </div>
      </aside>

      <div className={s.page}>
        <header className={s.bar}>
          <fieldset>
            <legend className={s.srOnly}>Show</legend>
            {[null, ...groups].map((g) => (
              <label key={g ?? "all"}>
                <input
                  type="radio"
                  name="team-group"
                  className={s.srOnly}
                  checked={group === g}
                  onChange={() => filter(g)}
                />
                <span>
                  {g ?? "Everyone"}
                  <sup>{g ? members.filter((m) => m.group === g).length : members.length}</sup>
                </span>
              </label>
            ))}
          </fieldset>
          <a href="mailto:hello@klots.example" className={s.write}>
            Write to us
          </a>
        </header>

        <h1>
          <span>Members</span>
        </h1>

        <ul ref={grid} className={s.grid}>
          {order.map((m) => (
            <Card
              key={m.id}
              member={m}
              away={!!group && m.group !== group}
              locked={group === m.group}
              open={open === m.id}
              onOpen={() => setOpen(open === m.id ? null : m.id)}
            />
          ))}
        </ul>
      </div>
    </main>
  );
}

function Card({
  member,
  away,
  locked,
  open,
  onOpen,
}: {
  member: Member;
  away: boolean;
  locked: boolean;
  open: boolean;
  onOpen: () => void;
}) {
  const [over, setOver] = useState(false);
  // Hovering turns it round: apart becomes whole, whole comes apart.
  const spots = (over || open) !== locked ? whole[member.kind] : member.own;
  return (
    <li data-id={member.id} data-away={away || undefined}>
      <button
        type="button"
        disabled={away}
        aria-expanded={open}
        onClick={onOpen}
        onPointerEnter={(e) => e.pointerType === "mouse" && setOver(true)}
        onPointerLeave={() => setOver(false)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(true)}
        onBlur={() => setOver(false)}
      >
        <svg viewBox="0 0 300 330" aria-hidden="true">
          <g transform={`translate(150 ${member.kind === "triangle" ? 172 : 160})`}>
            {spots.map(([x, y, a], i) => (
              <path
                // biome-ignore lint/suspicious/noArrayIndexKey: always the same four pieces
                key={i}
                data-piece=""
                d={piece[member.kind]}
                style={
                  {
                    transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${a}deg) scale(${away ? 0 : 1})`,
                    "--i": i,
                  } as CSSProperties
                }
              />
            ))}
          </g>
          <g className={s.bust} strokeLinecap="round" strokeLinejoin="round">
            {portraits[member.id]}
          </g>
        </svg>
        <strong>
          <span>{member.name[0]}</span> <span>{member.name[1]}</span>
        </strong>
        <span className={s.role}>{open ? member.ask : member.role}</span>
      </button>
    </li>
  );
}
