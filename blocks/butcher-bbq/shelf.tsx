"use client";

import { Check, Plus } from "lucide-react";
import s from "./butcher-bbq.module.css";
import { EXTRAS, type ExtraId, pounds } from "./food";
import { useOrder } from "./order";
import { Stepper } from "./stepper";

const POTS: { id: ExtraId; name: string; hours: string; text: string }[] = [
  {
    id: "lemon",
    name: "Lemon and oregano",
    hours: "2 hours",
    text: "For lamb cutlets. Not longer, the lemon turns meat mealy.",
  },
  {
    id: "paprika",
    name: "Paprika and garlic",
    hours: "4 hours",
    text: "For chicken thighs. Smoked paprika, garlic, olive oil, a little vinegar.",
  },
  {
    id: "soy",
    name: "Soy, ginger and honey",
    hours: "Overnight, in the fridge",
    text: "For drumsticks. Keep them beside the coals, honey burns fast.",
  },
];

export function Marinades() {
  const { extras, setExtra } = useOrder();
  return (
    <section className={s.marinades} aria-labelledby="marinade-title">
      <h2 id="marinade-title" className={s.hidden}>
        Marinades
      </h2>
      {POTS.map((p) => {
        const on = Boolean(extras[p.id]);
        return (
          <article key={p.id} data-pot={p.id}>
            <h3>{p.name}</h3>
            <p className={s.soak}>{p.hours}</p>
            <p>{p.text}</p>
            <button
              type="button"
              aria-pressed={on}
              aria-label={`${p.name}, a pot for ${pounds(EXTRAS[p.id].pence)}`}
              onClick={() => setExtra(p.id, on ? 0 : 1)}
            >
              {on ? (
                <Check size={20} strokeWidth={2.5} aria-hidden="true" />
              ) : (
                <Plus size={20} strokeWidth={2.5} aria-hidden="true" />
              )}
              {on ? "In your order" : `A pot, ${pounds(EXTRAS[p.id].pence)}`}
            </button>
          </article>
        );
      })}
    </section>
  );
}

function Sack({ word, dark }: { word: string; dark?: boolean }) {
  return (
    <svg viewBox="0 0 260 340" aria-hidden="true" data-dark={dark || undefined}>
      <path
        d="M34 44Q130 54 226 44C232 110 252 190 250 304Q249 334 218 335Q130 341 42 335Q11 334 10 304C8 190 28 110 34 44Z"
        className={s.sackBody}
      />
      <path d="M26 6Q130 16 234 6L228 52Q130 62 32 52Z" className={s.sackTop} />
      <path d="M32 40Q130 50 228 40" className={s.sackStitch} />
      <text x="130" y="196" textAnchor="middle" className={s.sackBig}>
        5 kg
      </text>
      <text x="130" y="236" textAnchor="middle" className={s.sackSmall}>
        {word}
      </text>
    </svg>
  );
}

const LOGS = [
  [68, 282],
  [168, 282],
  [268, 282],
  [118, 196],
  [218, 196],
  [168, 110],
];

function Logs() {
  return (
    <svg viewBox="0 0 336 340" aria-hidden="true">
      {LOGS.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <circle r="49" className={s.bark} />
          <circle r="41" className={s.wood} />
          <circle r="27" cx="2" cy="1" className={s.year} />
          <circle r="13" cx="3" cy="2" className={s.year} />
        </g>
      ))}
    </svg>
  );
}

const FUEL: { id: ExtraId; name: string; text: string }[] = [
  { id: "lump", name: "Lumpwood", text: "Hot and quick. For steaks, cutlets and burgers." },
  { id: "briq", name: "Briquettes", text: "Slow and steady. For drumsticks and long evenings." },
  { id: "logs", name: "Oak, one net", text: "Kiln dried, for the fire you sit around afterwards." },
];

export function Fuel() {
  const { pieces, extras, setExtra } = useOrder();
  const bags = Math.ceil(pieces / 40);
  return (
    <section className={s.fuel} id="charcoal" aria-labelledby="fuel-title">
      <div className={s.fuelHead}>
        <h2 id="fuel-title">Take the fire home too</h2>
        <p>
          For your {pieces} pieces we would take{" "}
          {bags === 1 ? "one 5 kg bag of charcoal" : `${bags} bags of charcoal, 5 kg each`}. It goes
          in the same order. Outdoors only, also while it cools down.
        </p>
      </div>
      <ul>
        {FUEL.map((f) => (
          <li key={f.id}>
            {f.id === "logs" ? <Logs /> : <Sack word={f.name} dark={f.id === "lump"} />}
            <h3>
              {f.name} <span>{pounds(EXTRAS[f.id].pence)}</span>
            </h3>
            <p>{f.text}</p>
            <Stepper
              label={EXTRAS[f.id].name}
              value={extras[f.id] ?? 0}
              min={0}
              max={6}
              onChange={(n) => setExtra(f.id, n)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
