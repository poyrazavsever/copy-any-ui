"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./donate.module.css";
import { createGrove, type Grove } from "./grove";

const PER_TREE = 2;
const YEAR = 12;
const amounts = [
  { value: 10, text: "A row of alder along the river bank" },
  { value: 25, text: "Enough pine to hold one bare slope" },
  { value: 50, text: "A small wood, with room for owls" },
];

type Pick = number | "custom";

export function Donate() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const grove = useRef<Grove | null>(null);
  const panel = useRef<HTMLFormElement>(null);
  const custom = useRef<HTMLInputElement>(null);
  const [pick, setPick] = useState<Pick>(25);
  const [typed, setTyped] = useState("");
  const [monthly, setMonthly] = useState(false);
  const [month, setMonth] = useState(1);
  const [message, setMessage] = useState("");

  const dollars = pick === "custom" ? Math.min(Number(typed) || 0, 5000) : pick;
  const each = Math.floor(dollars / PER_TREE);
  const trees = each * (monthly ? month : 1);

  useEffect(() => {
    if (!canvas.current || !panel.current) return;
    const g = createGrove(canvas.current, panel.current);
    grove.current = g;
    return () => g?.stop();
  }, []);

  useEffect(() => {
    grove.current?.plant(trees);
  }, [trees]);

  // Monthly keeps planting: one month goes by every second and a half, up to a full year.
  useEffect(() => {
    if (!monthly || each === 0 || month >= YEAR) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = setTimeout(() => setMonth(still ? YEAR : month + 1), still ? 0 : 1500);
    return () => clearTimeout(id);
  }, [monthly, each, month]);

  function change(next: () => void) {
    next();
    setMonth(1);
    setMessage("");
  }

  function submit(e: FormEvent) {
    e.preventDefault(); // Demo form: nothing is sent and nothing is charged.
    if (each === 0) {
      setMessage(`Enter $${PER_TREE} or more. That is one tree.`);
      custom.current?.focus();
      return;
    }
    setMessage(
      `Thank you. ${each} ${each === 1 ? "tree" : "trees"}${monthly ? " a month" : ""}. This is a demo, nothing was charged.`,
    );
  }

  return (
    <div className={s.stage}>
      <div className={s.layer} aria-hidden="true">
        <canvas ref={canvas} className={s.grove} />
      </div>

      <p className={s.slogan}>
        <span>Leave it</span> <span>taller than</span> <span>you found it</span>
      </p>

      <form ref={panel} className={s.panel} onSubmit={submit} noValidate>
        <h2 id="donate-title" className={s.title}>
          Choose an amount
        </h2>
        <div className={s.options} role="radiogroup" aria-labelledby="donate-title">
          {amounts.map((a) => (
            <label key={a.value} className={s.option}>
              <input
                type="radio"
                name="amount"
                checked={pick === a.value}
                onChange={() => change(() => setPick(a.value))}
              />
              <strong>${a.value}</strong>
              <span>{a.text}</span>
            </label>
          ))}
          <div className={s.option}>
            <input
              type="radio"
              name="amount"
              id="donate-custom"
              aria-label="Another amount"
              checked={pick === "custom"}
              onChange={() => {
                change(() => setPick("custom"));
              }}
              onClick={() => custom.current?.focus()}
            />
            <label className={s.custom} data-empty={typed === "" || undefined}>
              <span aria-hidden="true">$</span>
              <input
                ref={custom}
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="Another amount"
                aria-label="Another amount in dollars"
                value={typed}
                onFocus={() => {
                  if (pick !== "custom") change(() => setPick("custom"));
                }}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  change(() => setTyped(value));
                }}
              />
            </label>
          </div>
        </div>

        <h3 id="donate-often" className={s.title}>
          How often
        </h3>
        <div className={s.often} role="radiogroup" aria-labelledby="donate-often">
          {[false, true].map((m) => (
            <label key={String(m)} className={s.option}>
              <input
                type="radio"
                name="often"
                checked={monthly === m}
                onChange={() => change(() => setMonthly(m))}
              />
              <b>{m ? "Monthly" : "One time"}</b>
            </label>
          ))}
        </div>

        <div className={s.end}>
          <button className={s.button} type="submit">
            {each === 0
              ? "Plant trees"
              : `Plant ${each} ${each === 1 ? "tree" : "trees"}${monthly ? " a month" : ""}`}
          </button>
          <div className={s.message}>
            <p role="status">{message}</p>
            {monthly && each > 0 && !message && (
              <p>
                <strong>{trees}</strong> trees after {month === 1 ? "one month" : `${month} months`}
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
