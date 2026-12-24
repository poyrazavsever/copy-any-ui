"use client";

import { Check, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./dash-training.module.css";
import { type Exercise, extras, lifted, recipe, TODAY, week } from "./data";
import { Honeycomb } from "./honeycomb";
import { Rest } from "./rest";
import { Ring } from "./ring";
import { useTween } from "./use-tween";

const photos = ["barbell", "kettlebell", "plate", "mat"] as const;
const start = week.map((d, i) =>
  d.list.slice(0, i === 0 ? 5 : i === 1 ? 3 : i === TODAY ? 2 : 0).map((e) => e.id),
);

const wave = week.map((d, i) => ({ x: ((i + 0.5) / 7) * 100, y: 62 - d.minutes * 0.8 }));
const curve = wave.reduce((path, p, i) => {
  if (!i) return `M0 ${p.y + 6}C3 ${p.y + 6} 4 ${p.y} ${p.x} ${p.y}`;
  const mid = (wave[i - 1].x + p.x) / 2;
  return `${path}C${mid} ${wave[i - 1].y} ${mid} ${p.y} ${p.x} ${p.y}`;
}, "");

export function Training() {
  const [day, setDay] = useState(TODAY);
  const [ticked, setTicked] = useState(start);
  const [added, setAdded] = useState<string[][]>(week.map(() => []));
  const [hot, setHot] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [ms, setMs] = useState(700);
  const box = useRef<HTMLDivElement>(null);
  const plus = useRef<HTMLButtonElement>(null);

  const listOf = (i: number): Exercise[] => [
    ...week[i].list,
    ...extras.filter((e) => added[i].includes(e.id)),
  ];
  const share = (i: number) => {
    const list = listOf(i);
    const sets = list.reduce((n, e) => n + e.sets, 0);
    return list.reduce((n, e) => n + (ticked[i].includes(e.id) ? e.sets : 0), 0) / sets;
  };

  const today = week[day];
  const list = listOf(day);
  const done = ticked[day];
  const next = list.find((e) => !done.includes(e.id));
  const last = list[list.length - 1];
  const planned = list.reduce((n, e) => n + lifted(e), 0);
  const moved = list.reduce((n, e) => n + (done.includes(e.id) ? lifted(e) : 0), 0);
  const [percent, kg, bar] = useTween([share(day) * 100, moved, planned ? moved / planned : 0], ms);

  const toggle = (e: Exercise) => {
    // The numbers take as long as the cells need to fill.
    setMs(450 + e.sets * 85);
    setTicked((all) =>
      all.map((d, i) =>
        i !== day ? d : d.includes(e.id) ? d.filter((id) => id !== e.id) : [...d, e.id],
      ),
    );
  };

  const extra = (id: string) => {
    setMs(500);
    const has = added[day].includes(id);
    setAdded((all) =>
      all.map((d, i) => (i !== day ? d : has ? d.filter((x) => x !== id) : [...d, id])),
    );
    if (has) setTicked((all) => all.map((d, i) => (i === day ? d.filter((x) => x !== id) : d)));
  };

  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setMenu(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      plus.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [menu]);

  return (
    <>
      <header className={s.head}>
        <h1>{today.title}</h1>
        <p>
          {today.name} {today.date} May
        </p>
        <span className={s.brand}>kilo</span>
      </header>

      <div className={s.grid}>
        <section className={`${s.panel} ${s.plan}`} aria-label="The week and its exercises">
          <div className={s.notch} ref={box}>
            <button
              ref={plus}
              type="button"
              aria-label="Add an exercise"
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              <Plus aria-hidden="true" />
            </button>
            {menu && (
              <ul className={s.menu}>
                {extras.map((e) => (
                  <li key={e.id}>
                    <button
                      type="button"
                      aria-pressed={added[day].includes(e.id)}
                      onClick={() => extra(e.id)}
                    >
                      <span>
                        {e.name}
                        <small>{recipe(e)}</small>
                      </span>
                      {added[day].includes(e.id) ? (
                        <Check aria-hidden="true" />
                      ) : (
                        <Plus aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <h2>This week</h2>
          <div className={s.week}>
            <div className={s.wave} aria-hidden="true">
              <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
                <path d={curve} />
              </svg>
              {wave.map((p, i) => (
                <i key={week[i].name} style={{ left: `${p.x}%`, top: p.y }} />
              ))}
              <b
                data-late={day > 4 || undefined}
                style={{ left: `${wave[day].x}%`, "--y": `${wave[day].y}px` } as CSSProperties}
              >
                <span>
                  {today.minutes} <small>min</small>
                </span>
              </b>
            </div>
            <ul className={s.days}>
              {week.map((d, i) => {
                const p = share(i);
                return (
                  <li key={d.name}>
                    <button
                      type="button"
                      aria-pressed={i === day}
                      aria-current={i === TODAY ? "date" : undefined}
                      aria-label={`${d.name} ${d.date} May, ${d.title}, ${Math.round(p * 100)} percent done`}
                      data-state={p === 1 ? "done" : p ? "part" : undefined}
                      style={{ "--p": p } as CSSProperties}
                      onClick={() => {
                        setMs(700);
                        setDay(i);
                        setMenu(false);
                      }}
                    >
                      {d.name[0]}
                      <span>{p === 1 ? <Check aria-hidden="true" /> : d.date}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <ul className={s.list}>
            {list.map((e) => (
              <li key={`${day}-${e.id}`}>
                {/* biome-ignore lint/a11y/useSemanticElements: the whole row is the checkbox */}
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={done.includes(e.id)}
                  onClick={() => toggle(e)}
                  onPointerEnter={() => setHot(e.id)}
                  onPointerLeave={() => setHot(null)}
                  onFocus={() => setHot(e.id)}
                  onBlur={() => setHot(null)}
                >
                  {/* biome-ignore lint/performance/noImgElement: static block */}
                  <img
                    src={`/blocks/dash-training/${e.photo}-small.webp`}
                    alt=""
                    width={160}
                    height={160}
                  />
                  <span className={s.what}>
                    {e.name}
                    <small>{recipe(e)}</small>
                  </span>
                  <span className={s.tick}>
                    <Check aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${s.panel} ${s.hive}`} aria-label="Sets done">
          <p className={s.percent}>
            {Math.round(percent)}
            <span>%</span>
          </p>
          <p className={s.note}>
            {list.reduce((n, e) => n + (done.includes(e.id) ? e.sets : 0), 0)} of{" "}
            {list.reduce((n, e) => n + e.sets, 0)} sets
          </p>
          <Honeycomb key={day} list={list} done={done} hot={hot} />
        </section>

        <section className={`${s.panel} ${s.burn}`} aria-labelledby="training-burn">
          <h2 id="training-burn">Calories</h2>
          <Ring list={list} done={done} ms={ms} />
        </section>

        <section className={`${s.panel} ${s.load}`} aria-labelledby="training-load">
          <h2 id="training-load">Lifted</h2>
          <p className={s.goal}>
            {planned ? `Plan ${planned.toLocaleString("en")} kg` : "No weights today"}
          </p>
          <p className={s.kg}>
            {Math.round(kg).toLocaleString("en")} <span>kg</span>
          </p>
          <div className={s.bar}>
            <i style={{ clipPath: `inset(0 ${(1 - bar) * 100}% 0 0 round 10px)` }} />
          </div>
        </section>

        <section className={`${s.panel} ${s.next}`} aria-label="Next exercise">
          {photos.map((p) => (
            // biome-ignore lint/performance/noImgElement: static block
            <img
              key={p}
              src={`/blocks/dash-training/${p}.webp`}
              alt=""
              width={1500}
              height={1000}
              data-on={(next ?? last).photo === p || undefined}
            />
          ))}
          {next && (
            <>
              <div className={s.notch}>
                <button
                  type="button"
                  onClick={() => toggle(next)}
                  aria-label={`${next.name} is done`}
                >
                  <Check aria-hidden="true" />
                </button>
              </div>
              <Rest key={`${day}-${next.id}`} />
            </>
          )}
          <div className={s.caption}>
            <h2>
              {next ? next.name : "That was the lot."}
              <span>{next ? recipe(next) : "Eat something, then sleep on it."}</span>
            </h2>
            <p>
              <strong>{list.filter((e) => done.includes(e.id)).length}</strong> of {list.length}{" "}
              done
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
