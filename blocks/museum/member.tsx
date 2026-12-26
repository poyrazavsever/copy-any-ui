"use client";

import { type ReactNode, useId, useState } from "react";
import s from "./museum.module.css";

/*
 * A creature grown from a name. The number of letters decides the symmetry, every letter adds a
 * ring, so the same name always gives the same skeleton and no two names look quite alike.
 */
const round = (n: number) => Math.round(n * 10) / 10;

function grow(name: string) {
  const letters = [...name.toLowerCase().replace(/[^\p{L}]/gu, "")].slice(0, 12);
  const values = (letters.length ? letters : ["o"]).map((l) => (l.codePointAt(0) ?? 97) % 26);
  const fold = 5 + (values.reduce((a, b) => a + b, letters.length) % 8);
  const at = (r: number, k: number) => {
    const a = (k / fold) * Math.PI * 2 - Math.PI / 2;
    return `${round(Math.cos(a) * r)} ${round(Math.sin(a) * r)}`;
  };
  const parts: ReactNode[] = [];
  const count = 4;
  const petals = (key: string, d: (k: number) => string, width: number) =>
    parts.push(
      <path
        key={key}
        d={Array.from({ length: fold }, (_, k) => d(k)).join("")}
        strokeWidth={width}
      />,
    );
  for (let i = 0; i < count; i++) {
    const v = values[i % values.length];
    const [r, next] = [26 + i * 25, 26 + (i + 1) * 25];
    const half = i % 2 ? 0.5 : 0;
    const bulge = 0.18 + (v % 6) * 0.055;
    petals(
      `cell${i}`,
      (k) =>
        `M${at(r, k + half)}C${at(r + 4, k + half + bulge)} ${at(next - 5, k + half + bulge)} ${at(next, k + half + 0.5)}C${at(next - 5, k + half + 1 - bulge)} ${at(r + 4, k + half + 1 - bulge)} ${at(r, k + half + 1)}`,
      3.4 - i * 0.45,
    );
    if (v % 3) petals(`dot${i}`, (k) => `M${at(r + 11 + (v % 4), k + half + 0.5)}h.1`, 4 + (v % 5));
  }
  const [a, b] = [values[0], values[values.length - 1]];
  petals("spine", (k) => `M${at(126, k)}L${at(150 + (a % 6) * 5, k)}`, 3.2);
  petals("small", (k) => `M${at(124, k + 0.5)}L${at(134 + (b % 5) * 4, k + 0.5)}`, 2);
  return { fold, parts };
}

export function Member() {
  const [name, setName] = useState("Ingrid");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const id = useId();
  const { fold, parts } = grow(name);
  return (
    <section className={s.member} id="membership" aria-labelledby="member-title">
      <div className={s.memberText}>
        <h2 id="member-title">Become a member, get a skeleton</h2>
        <p>
          £34 a year and every visit is free, so the third one already pays for it. Your card
          carries a creature grown from the letters of your name.
        </p>
        {sent ? (
          <p className={s.welcome} role="status">
            Welcome, {name.trim()}. Your card goes out to {email} once the £34 is paid at the desk.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <label className={s.field} htmlFor={`${id}name`}>
              First name
              <input
                id={`${id}name`}
                required
                maxLength={14}
                autoComplete="given-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className={s.field} htmlFor={`${id}mail`}>
              Email
              <input
                id={`${id}mail`}
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <button type="submit" className={s.button}>
              Join for £34
            </button>
          </form>
        )}
      </div>
      <div className={s.card}>
        <svg viewBox="-190 -190 380 380" role="img" aria-label={`A skeleton with ${fold} sides`}>
          <g key={name} className={s.grown}>
            <circle r="15" className={s.nucleus} />
            {parts}
          </g>
        </svg>
        <p>{name.trim() || "Your name"}</p>
        <p>Mote member 2027</p>
      </div>
    </section>
  );
}
