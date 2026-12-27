"use client";

import { ArrowRight, Minus, Plus } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Lock, makeLock } from "./lock";
import {
  along,
  least,
  most,
  planOf,
  plans,
  pounds,
  saved,
  seatPrice,
  seatsAt,
  total,
} from "./plans";
import s from "./pricing-canal.module.css";

const rest = "M0 30H100V60H0Z";

function Water({ part }: { part?: string }) {
  return (
    <div className={s.water} data-water={part} aria-hidden="true">
      <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
        <path className={s.fill} d={rest} />
        <path className={s.shine} d="M0 30H100" />
      </svg>
    </div>
  );
}

export function Flight() {
  const [seats, setSeats] = useState(12);
  const [yearly, setYearly] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const lock = useRef<Lock | null>(null);
  const held = useRef(false);
  const pulling = useRef(false);

  const plan = planOf(seats);
  const f = along(seats);
  const place = useRef({ plan, f });

  useEffect(() => {
    if (!stage.current) return;
    const made = makeLock(stage.current, place.current);
    lock.current = made;
    return made.stop;
  }, []);

  useEffect(() => {
    place.current = { plan, f };
    lock.current?.sail(plan, f, !pulling.current);
  }, [plan, f]);

  const choose = (n: number) => setSeats(Math.min(most, Math.max(least, n)));

  const slide = (e: PointerEvent) => {
    const box = track.current?.getBoundingClientRect();
    if (!box) return;
    const u = Math.min(2.999, Math.max(0, ((e.clientX - box.left) / box.width) * 3));
    const k = Math.floor(u);
    // The knob keeps clear of the ends of each stretch, so the finger does too.
    choose(seatsAt(k, (u - k - 0.08) / 0.84));
  };

  const pull = (e: PointerEvent) => {
    const at = lock.current?.read(e.clientX, e.clientY);
    if (!at) return;
    pulling.current = true;
    choose(seatsAt(at.plan, at.f));
  };

  const drop = () => {
    held.current = false;
    pulling.current = false;
  };

  const grab = (move: (e: PointerEvent) => void) => ({
    onPointerDown: (e: PointerEvent) => {
      if (e.button) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      held.current = true;
      move(e);
    },
    onPointerMove: (e: PointerEvent) => held.current && move(e),
    onPointerUp: drop,
    onPointerCancel: drop,
  });

  const onKey = (e: KeyboardEvent) => {
    const to = {
      ArrowRight: seats + 1,
      ArrowUp: seats + 1,
      ArrowLeft: seats - 1,
      ArrowDown: seats - 1,
      PageUp: plans[Math.min(2, plan + 1)].from,
      PageDown: plans[Math.max(0, plan - 1)].from,
      Home: least,
      End: most,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    choose(to);
  };

  const people = `${seats} ${seats === 1 ? "seat" : "seats"}`;
  const per = yearly ? "year" : "month";

  return (
    <div className={s.layout}>
      <header className={s.intro}>
        <h2 id="canal-title">More people, higher water</h2>
        <p>Slackwater plans your shifts. The larger the team, the less each seat costs.</p>
      </header>

      <div
        ref={stage}
        className={s.stage}
        style={{ "--plan": plan, "--along": f } as CSSProperties}
        onPointerMove={(e) => e.pointerType === "mouse" && lock.current?.stir(e.clientX, e.clientY)}
      >
        <div className={s.below} aria-hidden="true">
          <Water />
        </div>
        <ul className={s.plans}>
          {plans.map((p, i) => (
            <li key={p.id} className={s.plan} data-on={i === plan} data-pound={i}>
              <i className={s.wall} />
              <Water part={p.id} />
              <div className={s.words}>
                <div className={s.head}>
                  <h3>
                    <button
                      type="button"
                      aria-pressed={i === plan}
                      onClick={() => i !== plan && choose(p.from)}
                    >
                      {p.name}
                    </button>
                  </h3>
                  <p className={s.price}>
                    <b>{pounds(seatPrice(i, yearly))}</b> a seat <span>a {per}</span>
                  </p>
                </div>
                <p className={s.range}>
                  {p.from} to {p.to} people
                </p>
                <ul className={s.gets}>
                  {p.gets.map((g) => (
                    <li key={g}>{g}</li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
        <div className={s.shaft} data-shaft aria-hidden="true">
          <Water part="shaft" />
        </div>

        {plans.map((p, i) => (
          <div key={p.id} className={s.gate} data-gate={i} aria-hidden="true">
            <i className={s.leaf} />
            <i className={s.slab}>
              <i className={s.paddle} />
            </i>
            <i className={s.beam} />
          </div>
        ))}

        <div className={s.boat} data-boat aria-hidden="true" {...grab(pull)}>
          <Boat />
          <span className={s.count}>
            <b>{seats}</b> {seats === 1 ? "seat" : "seats"}
          </span>
        </div>

        <svg className={s.spray} data-spray aria-hidden="true">
          <path />
          <path />
          <path />
        </svg>
      </div>

      <div className={s.deck}>
        <div
          ref={track}
          role="slider"
          tabIndex={0}
          aria-label="People on your team"
          aria-valuemin={least}
          aria-valuemax={most}
          aria-valuenow={seats}
          aria-valuetext={`${people}, ${plans[plan].name}, ${pounds(total(seats, yearly))} a ${per}`}
          className={s.track}
          style={{ "--at": (plan + 0.08 + f * 0.84) / 3 } as CSSProperties}
          onKeyDown={onKey}
          {...grab(slide)}
        >
          <i />
          <i />
          <i />
          <span className={s.knob} />
        </div>

        <div className={s.stepper}>
          <button
            type="button"
            aria-label="One seat fewer"
            disabled={seats === least}
            onClick={() => choose(seats - 1)}
          >
            <Minus aria-hidden />
          </button>
          <p>
            <b>{seats}</b> <span>{seats === 1 ? "person" : "people"}</span>
          </p>
          <button
            type="button"
            aria-label="One seat more"
            disabled={seats === most}
            onClick={() => choose(seats + 1)}
          >
            <Plus aria-hidden />
          </button>
        </div>

        <fieldset className={s.billing}>
          <legend>Pay by the</legend>
          {["month", "year"].map((v) => (
            <label key={v}>
              <input
                type="radio"
                name="canal-billing"
                checked={per === v}
                onChange={() => setYearly(v === "year")}
              />
              <span>{v}</span>
            </label>
          ))}
        </fieldset>

        <div className={s.bill}>
          <p className={s.total} aria-live="polite">
            <b>{pounds(total(seats, yearly))}</b> a {per}
          </p>
          <p className={s.note}>
            {yearly
              ? `${pounds(saved(seats))} less than twelve months`
              : `${seats} × ${pounds(seatPrice(plan, false))} on ${plans[plan].name}`}
          </p>
        </div>
        <a className={s.cta} href="#start">
          Try {plans[plan].name} <ArrowRight aria-hidden />
        </a>
      </div>
    </div>
  );
}

function Boat() {
  return (
    <svg viewBox="0 0 250 112" aria-hidden="true">
      {/* rudder post, tiller and the one who steers */}
      <path className={s.brass} d="M10 60V36q0-4 4-4h24" />
      <path className={s.hull} d="M36 62V38q0-9 9-9t9 9v24Z" />
      <circle className={s.skin} cx="45" cy="19" r="9" />
      <path className={s.hat} d="M35 17a10 10 0 0 1 20 0h5q0 3-3 3H35Z" />
      {/* cabin */}
      <path className={s.cabin} d="M62 30H204l8 32H62Z" />
      <rect className={s.hat} x="57" y="24" width="152" height="8" rx="3" />
      <rect className={s.hull} x="172" y="12" width="9" height="13" rx="1.5" />
      <circle className={s.port} cx="188" cy="46" r="7" />
      {/* hull */}
      <path className={s.hull} d="M2 58q0-3 3-3H244q5 0 4 5l-9 34q-3 14-18 14H20Q9 108 7 98Z" />
      <path className={s.stripe} d="M5 66H245" />
    </svg>
  );
}
