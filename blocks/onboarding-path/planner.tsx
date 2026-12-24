"use client";

import { Minus, Plus } from "lucide-react";
import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  COUNT,
  centre,
  draw,
  even,
  type Pt,
  route,
  slide,
  straight,
  trace,
  underline,
} from "./line";
import s from "./onboarding-path.module.css";
import { Result } from "./result";
import {
  type Answers,
  clock,
  type Guest,
  ground,
  guests,
  icons,
  type Land,
  lands,
  places,
  START,
  type Stop,
} from "./walk";

const LAST = 4;
const MOST = 3;
const SHORT = 3;
const LONG = 8;
const first: Answers = {
  land: "coast",
  hours: 5,
  stops: ["cafe", "view"],
  party: { adults: 2, children: 0, dogs: 1 },
  name: "",
};
const questions = [
  "Where do your feet want to go?",
  "How long have you got?",
  "Pick up to three stops",
  "Who is coming along?",
  "What shall we call this walk?",
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const soft = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
/** Lets go fast and pulls a hair past straight before it rests. */
const snap = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const glide = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (2 - 2 * t) ** 4 / 2);

type Run = {
  seg: number;
  /** 1 forwards, -1 rewinding. */
  way: number;
  time: number;
  rush: number;
  trip: number;
  pull: number;
  points: Pt[] | null;
  /** The part that was there before the line set off. */
  head: number;
  rest: Pt[] | null;
};

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className={s.icon} viewBox="0 0 64 64" aria-hidden="true">
      <path d={icons[name]} data-stroke={name} />
    </svg>
  );
}

export function Planner() {
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState<number | null>(null);
  const [answers, setAnswers] = useState(first);
  const stage = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const run = useRef<Run | null>(null);
  const frame = useRef(0);
  const last = useRef(0);
  const live = useRef({ step, answers });
  live.current = { step, answers };
  const moved = useRef(false);

  const set = (part: Partial<Answers>) => setAnswers((a) => ({ ...a, ...part }));

  /** Reads where the line has to go from the page as it stands. */
  const survey = useCallback((r: Run) => {
    const box = stage.current;
    if (!box) return;
    const origin = box.getBoundingClientRect();
    const { answers: a } = live.current;
    const dots = [...box.querySelectorAll("[data-dot]")].map((d) => centre(d, origin));
    const stroke = (name: string) =>
      trace(box.querySelector(`[data-stroke="${name}"]`) as SVGPathElement, origin);
    const input = box.querySelector<HTMLElement>("[data-field]");
    const pieces = [
      () => [stroke(a.land)],
      () => (input ? [slide(input, (a.hours - SHORT) / (LONG - SHORT), origin)] : []),
      () => (Object.keys(places) as Stop[]).filter((id) => a.stops.includes(id)).map(stroke),
      () => (Object.keys(guests) as Guest[]).filter((id) => a.party[id]).map(stroke),
      () => (input ? [underline(input, origin)] : []),
    ][r.seg]();
    const from = dots[r.seg];
    const to = dots[r.seg + 1] ?? null;
    const path = route(from, pieces, to);
    const before = Math.hypot(from.x - dots[0].x, from.y - dots[0].y);
    const whole = even(to ? path : [dots[0], ...path]);
    r.points = whole.points;
    r.head = to ? 0 : before / whole.length;
    r.trip = Math.min(2100, Math.max(1000, 500 + whole.length * 0.55));
    if (to) r.rest = straight(from, to);
  }, []);

  /** Where the line comes to rest in the result: the walk itself. */
  const land = useCallback((r: Run) => {
    const slot = stage.current?.querySelector("[data-ground]");
    if (!slot || !stage.current) return;
    const origin = stage.current.getBoundingClientRect();
    const box = slot.getBoundingClientRect();
    const { answers: a } = live.current;
    r.rest = Array.from({ length: COUNT }, (_, i) => {
      const x = i / (COUNT - 1);
      return {
        x: box.left - origin.left + x * box.width,
        y: box.bottom - origin.top - ground(a.land, a.hours, x) * box.height,
      };
    });
  }, []);

  const paint = useCallback(
    (now: number) => {
      const r = run.current;
      const path = line.current;
      if (!r || !path) return;
      const dt = Math.min(40, Math.max(0, now - last.current));
      last.current = now;
      const there = live.current.step === r.seg;
      // The next question has to be on the page before the line can settle over it.
      const wait = r.way > 0 && there && r.time >= r.trip;
      if (!wait) r.time += dt * r.rush * (r.way > 0 ? 1 : -1.35);
      if (r.way > 0 && there && r.time >= r.trip) {
        r.time = r.trip;
        moved.current = true;
        setStep(r.seg + 1);
      }
      if (!there && r.seg === LAST && !r.rest) land(r);

      const end = r.way > 0 && r.time >= r.trip + r.pull ? 1 : r.way < 0 && r.time <= 0 ? -1 : 0;
      if (end) {
        run.current = null;
        path.removeAttribute("d");
        setBusy(null);
        return;
      }
      if (r.points) {
        let shape = r.points;
        const pulled = clamp((r.time - r.trip) / r.pull);
        if (pulled > 0 && r.rest) {
          const k = r.seg === LAST ? glide(pulled) : snap(pulled);
          const rest = r.rest;
          shape = shape.map((p, i) => ({
            x: p.x + (rest[i].x - p.x) * k,
            y: p.y + (rest[i].y - p.y) * k,
          }));
        } else {
          const out = r.head + (1 - r.head) * soft(clamp(r.time / r.trip));
          shape = shape.slice(0, Math.max(2, Math.ceil(out * COUNT)));
        }
        path.setAttribute("d", draw(shape));
        path.style.strokeWidth = `${4 + 2 * (r.seg === LAST ? 0.25 * pulled : pulled)}px`;
      }
      frame.current = requestAnimationFrame(paint);
    },
    [land],
  );

  const roll = useCallback(() => {
    cancelAnimationFrame(frame.current);
    last.current = performance.now();
    frame.current = requestAnimationFrame(paint);
  }, [paint]);

  const go = useCallback(
    (way: 1 | -1) => {
      const { step: at } = live.current;
      const r = run.current;
      if (calm()) {
        const to = at + way;
        if (to < 0 || to > LAST + 1) return;
        moved.current = true;
        setStep(to);
        return;
      }
      if (r && r.way !== way) {
        // Turn around on the spot.
        r.way = way;
        r.rush = 1;
        if (way < 0 && at > r.seg) {
          moved.current = true;
          setStep(r.seg);
        }
        return;
      }
      if (r) {
        // Asked twice: hurry up.
        r.rush = 3;
        return;
      }
      const seg = way > 0 ? at : at - 1;
      if (seg < 0 || seg > LAST) return;
      const next: Run = {
        seg,
        way,
        time: 0,
        rush: 1,
        trip: 1200,
        pull: seg === LAST ? 1500 : 620,
        points: null,
        head: 0,
        rest: null,
      };
      if (way > 0) survey(next);
      else {
        if (seg === LAST) land(next);
        moved.current = true;
        setStep(seg);
      }
      run.current = next;
      setBusy(seg);
      if (way > 0) roll();
    },
    [land, roll, survey],
  );

  // Going back, the old question is on the page again: measure it, then let the line out.
  useLayoutEffect(() => {
    const r = run.current;
    if (r && r.way < 0 && !r.points && step === r.seg) {
      // It is still sliding in, so measure it where it will end up.
      const moving = stage.current?.querySelector("[data-question]")?.getAnimations() ?? [];
      const at = moving.map((m) => m.currentTime);
      for (const m of moving) m.currentTime = 5000;
      survey(r);
      moving.forEach((m, i) => {
        m.currentTime = at[i];
      });
      r.time = r.trip + r.pull;
      roll();
    }
    // The page may have moved a little with the new question; pull the line to where the dots are.
    if (r && r.way > 0 && r.seg < LAST && step > r.seg && stage.current) {
      const origin = stage.current.getBoundingClientRect();
      const dots = stage.current.querySelectorAll("[data-dot]");
      r.rest = straight(centre(dots[r.seg], origin), centre(dots[r.seg + 1], origin));
    }
  }, [step, roll, survey]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the question changes
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    stage.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
  }, [step]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const toggle = (id: Stop) =>
    setAnswers((a) => ({
      ...a,
      stops: a.stops.includes(id)
        ? a.stops.filter((x) => x !== id)
        : a.stops.length < MOST
          ? [...a.stops, id]
          : a.stops,
    }));
  const invite = (id: Guest, by: number) =>
    setAnswers((a) => ({
      ...a,
      party: {
        ...a.party,
        [id]: Math.min(guests[id].max, Math.max(guests[id].min, a.party[id] + by)),
      },
    }));

  // Numbers choose, Enter goes on, Backspace goes back.
  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || el.matches("input[type='text']")) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        go(-1);
        return;
      }
      if (e.key === "Enter" && step <= LAST && !el.closest("a, button, input")) {
        e.preventDefault();
        go(1);
        return;
      }
      const n = Number(e.key);
      if (!n || busy !== null) return;
      if (step === 0 && n <= 3) set({ land: (Object.keys(lands) as Land[])[n - 1] });
      if (step === 1 && n >= SHORT && n <= LONG) set({ hours: n });
      if (step === 2 && n <= 6) toggle((Object.keys(places) as Stop[])[n - 1]);
      if (step === 3 && n <= 3) invite((Object.keys(guests) as Guest[])[n - 1], 1);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    go(1);
  };
  const again = () => {
    if (run.current) return;
    setAnswers(first);
    moved.current = true;
    setStep(0);
  };

  const { land: chosen, hours, stops, party, name } = answers;
  const home = START + hours * 60;
  const bodies: ReactNode[] = [
    <div key="land" className={s.cards}>
      {(Object.keys(lands) as Land[]).map((id, i) => (
        <label key={id} className={s.card}>
          <input
            type="radio"
            name="land"
            checked={chosen === id}
            onChange={() => set({ land: id })}
          />
          <span className={s.number} aria-hidden="true">
            {i + 1}
          </span>
          <Icon name={id} />
          <span className={s.label}>{lands[id].label}</span>
        </label>
      ))}
    </div>,
    <div key="hours" className={s.time}>
      <p className={s.hours}>
        {hours} <span>hours</span>
      </p>
      <p className={s.clock}>
        Out at {clock(START)}, home by {clock(home)}
      </p>
      <input
        type="range"
        data-field
        min={SHORT}
        max={LONG}
        step={0.5}
        value={hours}
        onChange={(e) => set({ hours: Number(e.target.value) })}
        aria-label="Hours"
        aria-valuetext={`${hours} hours, home by ${clock(home)}`}
        style={{ "--at": (hours - SHORT) / (LONG - SHORT) } as CSSProperties}
      />
      <div className={s.ticks} aria-hidden="true">
        {[3, 4, 5, 6, 7, 8].map((n) => (
          <span key={n}>{n}</span>
        ))}
      </div>
    </div>,
    <div key="stops" className={s.cards} data-six>
      {(Object.keys(places) as Stop[]).map((id, i) => (
        <label key={id} className={s.card}>
          <input
            type="checkbox"
            checked={stops.includes(id)}
            disabled={!stops.includes(id) && stops.length === MOST}
            onChange={() => toggle(id)}
          />
          <span className={s.number} aria-hidden="true">
            {i + 1}
          </span>
          <Icon name={id} />
          <span className={s.label}>{places[id].label}</span>
        </label>
      ))}
    </div>,
    <div key="party" className={s.cards} data-party>
      {(Object.keys(guests) as Guest[]).map((id) => (
        // biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as this card
        <div
          key={id}
          className={s.card}
          role="group"
          aria-label={guests[id].label}
          data-in={party[id] > 0 || undefined}
        >
          <Icon name={id} />
          <span className={s.label}>{guests[id].label}</span>
          <div className={s.count}>
            <button
              type="button"
              aria-label={`One fewer, ${guests[id].label.toLowerCase()}`}
              disabled={party[id] === guests[id].min}
              onClick={() => invite(id, -1)}
            >
              <Minus aria-hidden="true" />
            </button>
            <output>{party[id]}</output>
            <button
              type="button"
              aria-label={`One more, ${guests[id].label.toLowerCase()}`}
              disabled={party[id] === guests[id].max}
              onClick={() => invite(id, 1)}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>,
    <div key="name" className={s.name}>
      <input
        type="text"
        data-field
        value={name}
        placeholder={lands[chosen].name}
        maxLength={24}
        autoComplete="off"
        spellCheck={false}
        onChange={(e) => set({ name: e.target.value })}
        aria-labelledby="path-question"
        aria-describedby="path-hint"
      />
      <p id="path-hint" data-off={name.trim() ? "" : undefined}>
        Leave it empty and we will go with {lands[chosen].name}.
      </p>
    </div>,
  ];

  const running = busy !== null && busy === step;
  return (
    <div className={s.stage} ref={stage} data-done={step > LAST || undefined}>
      <svg
        className={s.hills}
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path d="M0 390C190 400 270 560 350 700S480 880 520 900H0Z" />
        <path d="M900 0C1000 70 960 260 1010 370S1300 440 1440 500V0Z" />
      </svg>
      <span className={s.brand}>Stile</span>

      {step <= LAST ? (
        <form className={s.panel} onSubmit={submit} noValidate>
          <ol className={s.steps} aria-label="Questions">
            {questions.map((q, i) => (
              <li
                key={q}
                aria-current={i === step ? "step" : undefined}
                data-is={
                  i < step || (i === step && running) ? "done" : i === step ? "now" : undefined
                }
                data-joined={(i < step && i !== busy) || undefined}
              >
                <span data-dot>{i + 1}</span>
              </li>
            ))}
          </ol>
          <div className={s.question} key={step} data-question data-running={running || undefined}>
            <h1 id="path-question" tabIndex={-1}>
              {questions[step]}
            </h1>
            <div className={s.body}>{bodies[step]}</div>
          </div>
          <div className={s.buttons}>
            <button
              type="button"
              className={s.back}
              onClick={() => go(-1)}
              disabled={step === 0 && !running}
              aria-label="Back"
            >
              <svg viewBox="0 0 80 16" aria-hidden="true">
                <path d="M79 8H2M9 1 2 8l7 7" />
              </svg>
            </button>
            <button type="submit" className={s.next}>
              {step === LAST ? "Draw my walk" : "Next"}
            </button>
          </div>
        </form>
      ) : (
        <Result answers={answers} arriving={busy !== null} onBack={() => go(-1)} onAgain={again} />
      )}

      <svg className={s.line} aria-hidden="true">
        <path ref={line} />
      </svg>
    </div>
  );
}
