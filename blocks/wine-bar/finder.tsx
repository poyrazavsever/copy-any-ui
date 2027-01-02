"use client";

import { useState } from "react";
import { Bottle } from "./bottle";
import { useBar } from "./shop";
import s from "./wine-bar.module.css";
import { type Food, type Mood, pounds, wines } from "./wines";

const moods: { id: Mood; text: string }[] = [
  { id: "crisp", text: "crisp" },
  { id: "soft", text: "soft" },
  { id: "deep", text: "deep" },
];
const foods: { id: Food; text: string }[] = [
  { id: "alone", text: "nothing" },
  { id: "fish", text: "fish" },
  { id: "cheese", text: "cheese" },
  { id: "ham", text: "ham" },
];
const limits = [
  { id: "7", text: "£7", under: 700 },
  { id: "8", text: "£8", under: 800 },
  { id: "any", text: "never mind", under: Number.POSITIVE_INFINITY },
];

/** The mood and the price are kept strictly. Among those, the best with the food wins, then the cheaper. */
export function findGlass(mood: Mood, food: Food, under: number) {
  return wines
    .filter((w) => w.mood === mood && w.glass < under)
    .sort((a, b) => b.food[food][0] - a.food[food][0] || a.glass - b.glass)[0];
}

function Choice({
  name,
  lead,
  options,
  value,
  onPick,
}: {
  name: string;
  lead: string;
  options: { id: string; text: string }[];
  value: string;
  onPick: (id: string) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend>{lead}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id}>
            <input
              type="radio"
              className={s.hidden}
              name={name}
              checked={o.id === value}
              onChange={() => onPick(o.id)}
            />
            <span>{o.text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Finder() {
  const { pick } = useBar();
  const [mood, setMood] = useState<Mood>("soft");
  const [food, setFood] = useState<Food>("cheese");
  const [limit, setLimit] = useState("8");
  const under = limits.find((l) => l.id === limit)?.under ?? 800;
  const wine = findGlass(mood, food, under);

  const show = () => {
    pick(wines.indexOf(wine));
    document.getElementById("top")?.scrollIntoView();
    document
      .querySelectorAll<HTMLInputElement>("input[name=wb-bottle]")
      [wines.indexOf(wine)]?.focus({ preventScroll: true });
  };

  return (
    <section className={s.finder} id="find" aria-labelledby="wb-find">
      <div className={s.asking}>
        <h2 id="wb-find">Three answers and we know your glass</h2>
        <Choice
          name="wb-mood"
          lead="I would like something"
          options={moods}
          value={mood}
          onPick={(id) => setMood(id as Mood)}
        />
        <Choice
          name="wb-food"
          lead="and with it"
          options={foods}
          value={food}
          onPick={(id) => setFood(id as Food)}
        />
        <Choice
          name="wb-limit"
          lead="for less than"
          options={limits}
          value={limit}
          onPick={setLimit}
        />
      </div>
      <div className={s.found}>
        <svg key={wine.id} viewBox="-45 -335 90 335" aria-hidden="true">
          <Bottle wine={wine} glasses={wine.left} />
        </svg>
        <div>
          <div aria-live="polite">
            <h3>{wine.grape}</h3>
            <p className={s.foundPrice}>
              {wine.place}, {pounds(wine.glass)}
            </p>
            <p>{wine.food[food][1]}</p>
          </div>
          <button type="button" className={s.button} onClick={show}>
            Pour me this one
          </button>
        </div>
      </div>
    </section>
  );
}
