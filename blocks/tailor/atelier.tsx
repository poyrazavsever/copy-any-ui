"use client";

import {
  createContext,
  type FormEvent,
  type ReactNode,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  buttons,
  type Choice,
  cloths,
  lapels,
  linings,
  mills,
  pockets,
  pounds,
  start,
} from "./data";
import { Jacket } from "./jacket";
import s from "./tailor.module.css";

type Ctx = {
  choice: Choice;
  before: Choice;
  turn: number;
  set: (next: Partial<Choice>) => void;
  swatches: string[];
  toggle: (id: string) => void;
};
const Atelier = createContext<Ctx | null>(null);
const useAtelier = () => {
  const ctx = useContext(Atelier);
  if (!ctx) throw new Error("useAtelier needs <AtelierProvider>");
  return ctx;
};
const clothOf = (id: string) => cloths.find((c) => c.id === id) ?? cloths[0];

export function AtelierProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ choice: start, before: start, turn: 0 });
  const [swatches, setSwatches] = useState<string[]>([]);
  const set = useCallback((next: Partial<Choice>) => {
    setState((p) => {
      const choice = { ...p.choice, ...next };
      if (JSON.stringify(choice) === JSON.stringify(p.choice)) return p;
      return { choice, before: p.choice, turn: p.turn + 1 };
    });
  }, []);
  const toggle = useCallback((id: string) => {
    setSwatches((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  }, []);
  const value = useMemo(
    () => ({ ...state, set, swatches, toggle }),
    [state, set, swatches, toggle],
  );
  return <Atelier value={value}>{children}</Atelier>;
}

function Options<T extends string>({
  legend,
  name,
  value,
  items,
  onPick,
  look,
}: {
  legend: string;
  name: string;
  value: T;
  items: { id: T; name: string }[];
  onPick: (id: T) => void;
  look?: (id: T) => string;
}) {
  return (
    <fieldset className={s.options}>
      <legend>{legend}</legend>
      <div>
        {items.map((o) => (
          <label key={o.id} className={look ? s.sample : s.word}>
            <input
              type="radio"
              name={name}
              value={o.id}
              checked={value === o.id}
              onChange={() => onPick(o.id)}
            />
            {look ? <i className={look(o.id)} data-kind={o.id} aria-hidden="true" /> : null}
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Board() {
  const { choice, before, turn, set } = useAtelier();
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const cloth = clothOf(choice.cloth);
  const cut = lapels.find((l) => l.id === choice.lapel);

  return (
    <div className={s.board}>
      <div className={s.side}>
        <Options
          legend="Lapel"
          name="lapel"
          value={choice.lapel}
          items={lapels}
          onPick={(lapel) => set({ lapel })}
        />
        <Options
          legend="Buttons"
          name="buttons"
          value={choice.buttons}
          items={buttons}
          onPick={(v) => set({ buttons: v })}
          look={() => s.stud}
        />
      </div>

      <div className={s.stage}>
        <div className={s.table}>
          <div className={s.under} aria-hidden="true">
            <Jacket choice={before} uid={`${uid}a${turn}`} dark={clothOf(before.cloth).dark} />
          </div>
          <div key={turn} className={s.over} data-first={turn === 0 || undefined}>
            <Jacket choice={choice} uid={`${uid}b${turn}`} dark={cloth.dark} />
          </div>
        </div>
      </div>

      <div className={s.side}>
        <Options
          legend="Lining"
          name="lining"
          value={choice.lining}
          items={linings}
          onPick={(lining) => set({ lining })}
          look={() => s.silk}
        />
        <Options
          legend="Pockets"
          name="pockets"
          value={choice.pockets}
          items={pockets}
          onPick={(v) => set({ pockets: v })}
        />
      </div>

      <div className={s.rail}>
        <fieldset>
          <legend className={s.srOnly}>Cloth</legend>
          {cloths.map((c) => (
            <label key={c.id} title={c.name}>
              <input
                type="radio"
                name="cloth"
                value={c.id}
                checked={choice.cloth === c.id}
                onChange={() => set({ cloth: c.id })}
              />
              <i
                style={{ backgroundImage: `url(/blocks/tailor/cloth-${c.id}.webp)` }}
                aria-hidden="true"
              />
              <span className={s.srOnly}>{c.name}</span>
            </label>
          ))}
        </fieldset>
        <p className={s.summary} aria-live="polite">
          <strong>
            {cloth.name}, {pounds(cloth.price)}
          </strong>
          <span>
            {cut?.note}. {cloth.mill}, {cloth.weight}.
          </span>
        </p>
        <a className={s.solid} href="#fittings">
          Bring it to a fitting
        </a>
      </div>
    </div>
  );
}

export function Mills() {
  const { choice, set, swatches, toggle } = useAtelier();
  return (
    <>
      <ul className={s.mills}>
        {mills.map((m) => (
          <li key={m.name}>
            <h3>{m.name}</h3>
            <p>{m.about}</p>
            <div className={s.bolts}>
              {m.ids.map((id) => {
                const c = clothOf(id);
                const on = swatches.includes(id);
                return (
                  <div key={id} className={s.bolt}>
                    {/* biome-ignore lint/a11y/useValidAnchor: it does navigate to the drawing board, the click only picks the cloth as well */}
                    <a
                      href="#board"
                      onClick={() => set({ cloth: id })}
                      aria-label={`See the jacket in ${c.name}`}
                      data-on={choice.cloth === id || undefined}
                    >
                      {/* biome-ignore lint/performance/noImgElement: pre-sized webp cloth photo */}
                      <img
                        src={`/blocks/tailor/mill-${id}.webp`}
                        alt=""
                        width={560}
                        height={600}
                        loading="lazy"
                      />
                    </a>
                    <div>
                      <span>{c.name}</span>
                      <button type="button" aria-pressed={on} onClick={() => toggle(id)}>
                        {on ? "In the envelope" : "Post a swatch"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </li>
        ))}
      </ul>
      <p className={s.envelope} aria-live="polite">
        {swatches.length === 0
          ? "Swatches are free. We post them the same afternoon."
          : `${swatches.length} ${swatches.length === 1 ? "swatch" : "swatches"} in your envelope. `}
        {swatches.length > 0 ? <a href="#fittings">Tell us where to send it</a> : null}
      </p>
    </>
  );
}

const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["10:00", "11:30", "14:00", "16:30"];

export function Fitting() {
  const { choice, swatches } = useAtelier();
  const [day, setDay] = useState("Thursday");
  const [time, setTime] = useState("11:30");
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const result = useRef<HTMLDivElement>(null);
  const cloth = clothOf(choice.cloth);
  const lapel = lapels.find((l) => l.id === choice.lapel)?.name.toLowerCase();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setDone(true);
    requestAnimationFrame(() => result.current?.focus());
  };

  if (done)
    return (
      <div className={s.done} ref={result} tabIndex={-1} role="status">
        <h3>
          {day}, {time}. See you then{name ? `, ${name.split(" ")[0]}` : ""}.
        </h3>
        <p>
          We will have the {cloth.name.toLowerCase()} on the table with a {lapel} lapel chalked up.
          {swatches.length
            ? ` Your ${swatches.length === 1 ? "swatch goes" : "swatches go"} in this afternoon's post.`
            : ""}{" "}
          Wear the shoes you would wear with it.
        </p>
        <button type="button" className={s.outline} onClick={() => setDone(false)}>
          Change the time
        </button>
      </div>
    );

  return (
    <form className={s.form} onSubmit={submit}>
      <fieldset>
        <legend>Day</legend>
        <div className={s.pick}>
          {DAYS.map((d) => (
            <label key={d}>
              <input type="radio" name="day" checked={day === d} onChange={() => setDay(d)} />
              <span>
                <b aria-hidden="true">{d.slice(0, 3)}</b>
                <span className={s.srOnly}>{d}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>Time</legend>
        <div className={s.pick}>
          {TIMES.map((t) => (
            <label key={t}>
              <input type="radio" name="time" checked={time === t} onChange={() => setTime(t)} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className={s.field}>
        Name
        <input
          required
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label className={s.field}>
        Email
        <input required type="email" autoComplete="email" />
      </label>
      {swatches.length ? (
        <label className={`${s.field} ${s.wide}`}>
          Address for your {swatches.length === 1 ? "swatch" : "swatches"}
          <input required autoComplete="street-address" />
        </label>
      ) : null}
      <button type="submit" className={`${s.brass} ${s.wide}`}>
        Book {day} at {time}
      </button>
    </form>
  );
}
