"use client";

import { type CSSProperties, type FormEvent, useEffect, useState } from "react";
import s from "./garden-centre.module.css";
import {
  BAG,
  bagPrice,
  compost,
  money,
  PHONE,
  PHONE_LINK,
  plant,
  TOOLS,
  VAN,
  YEAR,
} from "./plants";
import { inWords, useGarden } from "./store";

export function Month() {
  const { ids } = useGarden();
  const [month, setMonth] = useState(2);
  useEffect(() => setMonth(new Date().getMonth()), []);

  const now = YEAR[month];
  const bed = ids.map(plant);
  const mine = bed.filter((p) => p.month === month);
  if (!now) return null;
  return (
    <section className={s.month} id="month" aria-labelledby="month-title">
      <div className={s.strip}>
        {YEAR.map((m, i) => {
          const busy = bed.some((p) => p.month === i);
          return (
            <button
              key={m.name}
              type="button"
              aria-pressed={i === month}
              aria-label={busy ? `${m.name}, your bed has a job` : m.name}
              onClick={() => setMonth(i)}
            >
              {m.name.slice(0, 3)}
              {busy && <i />}
            </button>
          );
        })}
      </div>
      <div className={s.monthBody} aria-live="polite">
        <h2 id="month-title">{now.name}</h2>
        <ul className={s.jobs}>
          {now.jobs.map((job) => (
            <li key={job}>{job}</li>
          ))}
        </ul>
        <div className={s.mine}>
          <h3>In the bed you chose</h3>
          {mine.length ? (
            mine.map((p) => <p key={p.id}>{p.job}</p>)
          ) : (
            <p>Nothing. It can do without you this month.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export function ToolWall() {
  const { tools, toggleTool, toolSum } = useGarden();
  return (
    <section className={s.wall} id="tools" aria-labelledby="tools-title">
      <div className={s.wallHead}>
        <h2 id="tools-title">Take down what you need</h2>
        <p aria-live="polite">
          {tools.length
            ? `${tools.length} off the wall, ${money(toolSum)}`
            : "Tap a tool and it goes on your trolley."}
        </p>
      </div>
      <ul className={s.board}>
        {TOOLS.map((t, i) => {
          const taken = tools.includes(t.id);
          return (
            <li key={t.id} data-size={i < 4 ? "long" : "short"}>
              <button type="button" aria-pressed={taken} onClick={() => toggleTool(t.id)}>
                <span className={s.hang} aria-hidden="true">
                  <svg
                    aria-hidden="true"
                    className={s.ghost}
                    viewBox={i < 4 ? "0 0 90 320" : "0 0 170 130"}
                  >
                    <use href={`#gc-${t.id}`} />
                  </svg>
                  <svg
                    aria-hidden="true"
                    className={s.tool}
                    viewBox={i < 4 ? "0 0 90 320" : "0 0 170 130"}
                  >
                    <use href={`#gc-${t.id}`} />
                  </svg>
                </span>
                <span className={s.tag}>
                  <strong>{t.name}</strong>
                  <span>{taken ? "On your trolley" : t.note}</span>
                  <b>{money(t.price)}</b>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const SIDES = [
  { id: "long", label: "Length", min: 60, max: 200, step: 10 },
  { id: "wide", label: "Width", min: 40, max: 120, step: 10 },
  { id: "deep", label: "Depth of compost", min: 5, max: 40, step: 5 },
] as const;

const COLUMNS = 4;

export function Compost() {
  const { bags, setBags } = useGarden();
  const [size, setSize] = useState({ long: 180, wide: 90, deep: 20 });
  const need = compost(size.long, size.wide, size.deep);
  return (
    <section className={s.compost} id="compost" aria-labelledby="compost-title">
      <div className={s.measure}>
        <h2 id="compost-title">How much compost is that?</h2>
        <p>Measure the bed inside its boards.</p>
        {SIDES.map((side) => (
          <label key={side.id}>
            <span>{side.label}</span>
            <output>{size[side.id]} cm</output>
            <input
              type="range"
              min={side.min}
              max={side.max}
              step={side.step}
              value={size[side.id]}
              aria-valuetext={`${size[side.id]} centimetres`}
              style={
                {
                  "--at": `${((size[side.id] - side.min) / (side.max - side.min)) * 100}%`,
                } as CSSProperties
              }
              onChange={(e) => setSize({ ...size, [side.id]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      <div className={s.pile}>
        <svg viewBox="0 0 640 330" role="img" aria-label={`${need.bags} bags on a pallet`}>
          {Array.from({ length: need.bags }, (_, i) => {
            const level = Math.floor(i / COLUMNS);
            const x = 14 + (i % COLUMNS) * 153 + (level % 2 ? 8 : 0);
            const y = 238 - level * 56;
            return (
              <g key={`bag-${x}-${y}`} transform={`translate(${x} ${y})`}>
                <path
                  d="M8 4Q74-5 140 4Q147 6 146 14Q142 29 146 44Q147 52 140 54Q74 58 8 54Q1 52 2 44Q6 29 2 14Q1 6 8 4Z"
                  fill={level % 2 ? "#566c2c" : "#4a5f25"}
                />
                <path d="M46 14h56v30H46Z" fill="#f7f8f2" />
                <text x="74" y="36" textAnchor="middle">
                  50 L
                </text>
              </g>
            );
          })}
          <path
            d="M0 296h640v12H0ZM20 308h56v18H20ZM292 308h56v18h-56ZM564 308h56v18h-56Z"
            fill="#b98d57"
          />
        </svg>
        <div className={s.need} aria-live="polite">
          <p>
            <strong>{need.litres}</strong> litres
          </p>
          <p>
            {need.bags} {need.bags === 1 ? "bag" : "bags"} of {BAG.litres} litres, peat free
            <b>{money(need.price)}</b>
          </p>
        </div>
        <div className={s.needFoot}>
          <button type="button" className={s.button} onClick={() => setBags(need.bags)}>
            {bags === need.bags
              ? "On your trolley"
              : bags
                ? `Change to ${need.bags}`
                : `Add ${need.bags} to my trolley`}
          </button>
          <p>
            {money(BAG.price)} a bag, three for {money(BAG.three)}
          </p>
        </div>
      </div>
    </section>
  );
}

function Lines() {
  const garden = useGarden();
  const { answers, cost, bedTaken, tools, bags } = garden;
  const lines = [
    ...(bedTaken
      ? [
          {
            id: "bed",
            name: `The bed, ${cost.count} plants`,
            note: inWords(answers),
            sum: cost.total,
            drop: () => garden.setBedTaken(false),
          },
        ]
      : []),
    ...TOOLS.filter((t) => tools.includes(t.id)).map((t) => ({
      id: t.id as string,
      name: t.name as string,
      note: "",
      sum: t.price as number,
      drop: () => garden.toggleTool(t.id),
    })),
    ...(bags
      ? [
          {
            id: "bags",
            name: `Compost, ${bags} ${bags === 1 ? "bag" : "bags"}`,
            note: "",
            sum: bagPrice(bags),
            drop: () => garden.setBags(0),
          },
        ]
      : []),
  ];
  if (!lines.length)
    return (
      <div className={s.empty}>
        <p>Nothing on it yet. Start with the bed you made at the top.</p>
        <button type="button" className={s.quiet} onClick={() => garden.setBedTaken(true)}>
          Add the bed, {money(cost.total)}
        </button>
      </div>
    );
  return (
    <ul className={s.lines}>
      {lines.map((l) => (
        <li key={l.id}>
          <span>
            {l.name}
            {l.note && <small>{l.note}</small>}
          </span>
          <b>{money(l.sum)}</b>
          <button type="button" onClick={l.drop} aria-label={`Remove ${l.name}`}>
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Trolley() {
  const { total } = useGarden();
  const [way, setWay] = useState<"collect" | "van">("collect");
  const [sent, setSent] = useState("");
  const van = way === "van" && total > 0 && total < VAN.freeFrom ? VAN.price : 0;

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!total) return;
    const name = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    setSent(
      way === "van"
        ? `Thank you, ${name}. We will ring to agree a Tuesday or a Friday.`
        : `Thank you, ${name}. It will be on a trolley by the till from tomorrow, for three days.`,
    );
  }

  return (
    <section className={s.trolley} id="trolley" aria-labelledby="trolley-title">
      <div className={s.van}>
        <h2 id="trolley-title">Your back is not a wheelbarrow</h2>
        <p>
          Compost, pots, paving, a tree. Two of us bring heavy things on Tuesdays and Fridays and
          put them where you point, through the side gate if there is one.
        </p>
        <dl>
          <div>
            <dt>Up to 10 miles</dt>
            <dd>{money(VAN.price)}</dd>
          </div>
          <div>
            <dt>Orders from £{VAN.freeFrom}</dt>
            <dd>Free</dd>
          </div>
          <div>
            <dt>Further away</dt>
            <dd>
              <a href={PHONE_LINK}>{PHONE}</a>
            </dd>
          </div>
        </dl>
      </div>
      <form className={s.order} onSubmit={submit} onChange={() => setSent("")}>
        <h3>On your trolley</h3>
        <Lines />
        <fieldset className={s.way}>
          <legend className={s.hidden}>How do you want it?</legend>
          <label>
            <input
              type="radio"
              name="way"
              checked={way === "collect"}
              onChange={() => setWay("collect")}
            />
            <span>I will collect</span>
          </label>
          <label>
            <input type="radio" name="way" checked={way === "van"} onChange={() => setWay("van")} />
            <span>Bring it to me</span>
          </label>
        </fieldset>
        <div className={s.fields}>
          <label>
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label>
            Phone
            <input name="phone" type="tel" autoComplete="tel" required />
          </label>
        </div>
        <p className={s.sum}>
          <span>
            Total
            {way === "van" && total > 0 && (
              <small>{van ? `with ${money(van)} delivery` : "delivery is free"}</small>
            )}
          </span>
          <strong>{money(total + van)}</strong>
        </p>
        <button type="submit" className={s.button} disabled={!total}>
          Reserve, pay when you see it
        </button>
        <p className={s.sent} role="status">
          {sent}
        </p>
      </form>
    </section>
  );
}
