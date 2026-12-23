"use client";

import { ArrowRight } from "lucide-react";
import { type CSSProperties, type ReactNode, useState } from "react";
import s from "./careers.module.css";

const roles = [
  { id: "optics", team: "Design", title: "Optics designer", place: "Ghent", pay: "€58k to 70k" },
  {
    id: "industrial",
    team: "Design",
    title: "Industrial designer",
    place: "Ghent",
    pay: "€52k to 64k",
  },
  {
    id: "firmware",
    team: "Engineering",
    title: "Firmware engineer",
    place: "Remote, EU",
    pay: "€66k to 80k",
  },
  {
    id: "tests",
    team: "Engineering",
    title: "Test rig engineer",
    place: "Ghent",
    pay: "€54k to 66k",
  },
  {
    id: "line-lead",
    team: "Workshop",
    title: "Assembly line lead",
    place: "Ghent",
    pay: "€44k to 52k",
  },
  {
    id: "repairs",
    team: "Workshop",
    title: "Repair technician",
    place: "Utrecht",
    pay: "€38k to 45k",
  },
  {
    id: "dealers",
    team: "Shops",
    title: "Dealer support, French",
    place: "Lille",
    pay: "€40k to 48k",
  },
];
const teams = ["All", ...new Set(roles.map((r) => r.team))];

const out = { top: "0, -101%", bottom: "0, 101%", left: "-101%, 0", right: "101%, 0" };
type Edge = keyof typeof out;

function nearestEdge(el: Element, x: number, y: number): Edge {
  const r = el.getBoundingClientRect();
  const d: [Edge, number][] = [
    ["top", y - r.top],
    ["bottom", r.bottom - y],
    ["left", x - r.left],
    ["right", r.right - x],
  ];
  return d.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
}

function fillIn(row: HTMLElement, edge: Edge) {
  const fill = row.firstElementChild as HTMLElement;
  // Only jump to the new edge when the old fill has fully left, otherwise turn round where it is.
  if (row.dataset.on === undefined) {
    const m = new DOMMatrix(getComputedStyle(fill).transform);
    if (Math.abs(m.e) >= row.clientWidth * 0.98 || Math.abs(m.f) >= row.clientHeight * 0.9) {
      fill.style.transition = "none";
      fill.style.transform = `translate(${out[edge]})`;
      fill.getBoundingClientRect();
      fill.style.transition = "";
    }
  }
  row.dataset.on = "";
  fill.style.transform = "translate(0, 0)";
}

function fillOut(row: HTMLElement, edge: Edge) {
  delete row.dataset.on;
  (row.firstElementChild as HTMLElement).style.transform = `translate(${out[edge]})`;
}

export function Roles({ children }: { children: ReactNode }) {
  const [team, setTeam] = useState("All");
  const shown = roles.filter((r) => team === "All" || r.team === team);

  return (
    <div
      className={s.sheet}
      style={{ "--count": roles.length, "--shown": shown.length } as CSSProperties}
    >
      <div className={s.head}>
        <div>{children}</div>
        <fieldset className={s.filter}>
          <legend className={s.sr}>Filter by team</legend>
          {teams.map((t) => (
            <button key={t} type="button" aria-pressed={t === team} onClick={() => setTeam(t)}>
              {t}
            </button>
          ))}
        </fieldset>
      </div>
      <p className={s.sr} role="status">
        {shown.length} {shown.length === 1 ? "role" : "roles"} shown
      </p>

      <ul className={s.list}>
        {roles.map((r, n) => {
          const i = shown.indexOf(r);
          return (
            <li
              key={r.id}
              className={s.item}
              data-out={i < 0 || undefined}
              style={
                {
                  // A filtered row fades where the list closes over it.
                  "--at": i < 0 ? roles.slice(0, n).filter((q) => shown.includes(q)).length : i,
                  "--n": n,
                } as CSSProperties
              }
            >
              <a
                href={`#${r.id}`}
                className={s.row}
                onPointerEnter={(e) =>
                  fillIn(e.currentTarget, nearestEdge(e.currentTarget, e.clientX, e.clientY))
                }
                onPointerLeave={(e) =>
                  fillOut(e.currentTarget, nearestEdge(e.currentTarget, e.clientX, e.clientY))
                }
                onFocus={(e) =>
                  e.currentTarget.matches(":focus-visible") && fillIn(e.currentTarget, "left")
                }
                onBlur={(e) => fillOut(e.currentTarget, "right")}
              >
                <span className={s.fill} aria-hidden="true" />
                <span className={s.team}>{r.team}</span>
                <span className={s.role}>{r.title}</span>
                <span className={s.place}>{r.place}</span>
                <span className={s.pay}>{r.pay}</span>
                <span className={s.go} aria-hidden="true">
                  <ArrowRight />
                  <ArrowRight />
                </span>
              </a>
            </li>
          );
        })}
        <li className={s.other} style={{ "--at": shown.length } as CSSProperties}>
          <span>
            Something else in mind? <a href="mailto:work@halde.example">work@halde.example</a>
          </span>
        </li>
      </ul>
    </div>
  );
}
