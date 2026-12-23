"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { Bill, Lock, Mail, People } from "./icons";
import s from "./saas.module.css";

const plans = [
  { name: "Junior", fee: 8 },
  { name: "Adult", fee: 18 },
  { name: "Family", fee: 32 },
];
const suggestions = ["Ida Marlow", "Sam Okoro", "Priya Nair", "Tom Ashdown", "Wren Hollis"];
const codes = ["4827", "1936", "7051", "2648", "8390"];
const colours = ["sun", "coral", "sky", "pink"] as const;

type Member = { id: number; name: string; plan: string; colour: (typeof colours)[number] };
type Step = "people" | "mail" | "bill" | "lock";
const order: Step[] = ["people", "mail", "bill", "lock"];

const first: Member[] = [
  { id: 1, name: "Bea Linton", plan: "Adult", colour: "coral" },
  { id: 2, name: "Osman Aydin", plan: "Family", colour: "sky" },
  { id: 3, name: "Jo Fairley", plan: "Junior", colour: "pink" },
];
const initials = (n: string) =>
  n
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * The product window. Signing someone up really does the round: a token with their initials leaves the
 * form, calls at each card, and ends as a new row in the list.
 */
export function SignUp() {
  const scene = useRef<HTMLDivElement>(null);
  const token = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const cards = useRef<Partial<Record<Step, HTMLDivElement | null>>>({});
  const timers = useRef<number[]>([]);
  const [turn, setTurn] = useState(0);
  const [name, setName] = useState(suggestions[0]);
  const [plan, setPlan] = useState(1);
  const [members, setMembers] = useState(first);
  const [totals, setTotals] = useState({ people: 84, due: 1286 });
  const [run, setRun] = useState<{ name: string; fee: number; code: string } | null>(null);
  const [done, setDone] = useState(-1);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const signUp = (e: FormEvent) => {
    e.preventDefault();
    const who = name.trim();
    const box = scene.current?.getBoundingClientRect();
    const el = token.current;
    if (!who || busy || !box || !el) return;
    const chosen = plans[plan];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const join = () => {
      setMembers((m) =>
        [
          { id: turn + 10, name: who, plan: chosen.name, colour: colours[turn % colours.length] },
          ...m,
        ].slice(0, 3),
      );
      setTotals((t) => ({ people: t.people + 1, due: t.due + chosen.fee }));
      setBusy(false);
      setTurn(turn + 1);
      setName(suggestions[(turn + 1) % suggestions.length]);
    };
    setRun({ name: who, fee: chosen.fee, code: codes[turn % codes.length] });
    setDone(-1);
    setBusy(true);
    if (still) {
      setDone(3);
      join();
      return;
    }

    const mid = (t: Element | null | undefined) => {
      const r = t?.getBoundingClientRect() ?? box;
      return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2];
    };
    const stops = [
      mid(button.current),
      ...order.map((k) => {
        const [x, y] = mid(cards.current[k]);
        return [x, y - 12];
      }),
      mid(list.current?.firstElementChild),
    ];
    const LEG = 620;
    const REST = 260;
    const total = (stops.length - 1) * LEG + order.length * REST;
    const frames: Keyframe[] = [];
    let t = 0;
    stops.forEach(([x, y], i) => {
      const at = (scale: number) => `translate(${x}px, ${y}px) scale(${scale})`;
      const ease = "cubic-bezier(0.55, 0, 0.2, 1)";
      const end = i === stops.length - 1;
      frames.push({
        transform: at(i === 0 ? 0.3 : end ? 0.6 : 1.25),
        opacity: end ? 0 : 1,
        offset: t / total,
        easing: i === 0 ? ease : "ease-out",
      });
      if (i > 0 && !end) {
        t += REST;
        frames.push({ transform: at(1), opacity: 1, offset: t / total, easing: ease });
      }
      if (i > 0 && !end) timers.current.push(window.setTimeout(() => setDone(i - 1), t - REST));
      t += LEG;
    });
    el.animate(frames, { duration: total, fill: "none" });
    timers.current.push(window.setTimeout(join, total - 60));
  };

  const card = (k: Step, i: number, label: string, icon: React.ReactNode, result?: string) => (
    <div
      ref={(el) => {
        cards.current[k] = el;
      }}
      className={s.card}
      data-at={k}
      data-done={done >= i || undefined}
    >
      {icon}
      <b>{label}</b>
      <span>{done >= i && result ? result : "Ready"}</span>
    </div>
  );
  const given = run?.name.split(" ")[0];

  return (
    <div className={s.scene} ref={scene}>
      <div className={s.window}>
        <div className={s.titleBar}>
          <span>Marsh Lane Rowing Club</span>
          <span>Secretary</span>
        </div>
        <div className={s.rail} aria-hidden="true">
          <i data-now />
          <i />
          <i />
          <i />
        </div>
        <form className={s.form} onSubmit={signUp}>
          <h2>Sign up a member</h2>
          <label>
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={20}
              required
              autoComplete="off"
            />
          </label>
          <fieldset>
            <legend>Monthly dues</legend>
            {plans.map((p, i) => (
              <label key={p.name}>
                <input
                  type="radio"
                  name="gatepost-plan"
                  checked={plan === i}
                  onChange={() => setPlan(i)}
                />
                <span>
                  {p.name}
                  <b>£{p.fee}</b>
                </span>
              </label>
            ))}
          </fieldset>
          <button ref={button} type="submit" aria-disabled={busy}>
            {busy ? "On the way" : "Sign up"}
          </button>
        </form>
        <div className={s.members}>
          <p>
            <b>{totals.people}</b> members
          </p>
          <ul ref={list}>
            {members.map((m) => (
              <li key={m.id} data-new={m.id >= 10 || undefined}>
                <i data-colour={m.colour}>{initials(m.name)}</i>
                <span>
                  {m.name}
                  <small>{m.plan}</small>
                </span>
              </li>
            ))}
          </ul>
          <p className={s.due}>
            Due 1 February <b>£{totals.due.toLocaleString("en-GB")}</b>
          </p>
        </div>
      </div>
      <div className={s.cards}>
        {card("people", 0, "Member list", <People />, `${given} is in`)}
        {card("mail", 1, "Welcome mail", <Mail />, `Sent to ${given}`)}
        {card("bill", 2, "First invoice", <Bill />, run ? `£${run.fee} by 1 Feb` : undefined)}
        {card("lock", 3, "Door code", <Lock />, run?.code)}
      </div>
      <div ref={token} className={s.token} aria-hidden="true">
        {initials(run?.name ?? name)}
      </div>
      <p className={s.srOnly} role="status">
        {run && done === 3 && `${run.name} is signed up. Door code ${run.code}.`}
      </p>
    </div>
  );
}
