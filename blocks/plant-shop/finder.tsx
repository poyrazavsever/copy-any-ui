"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useBasket } from "./basket";
import type { PlantId } from "./grow";
import s from "./plant-shop.module.css";
import { PlantView } from "./plant-view";
import { plantOf, plants, pounds, trouble } from "./plants";

const places = ["In a far corner", "Across the room", "Near the window", "On the sunny sill"];
const cans = ["I forget", "Once a week", "Rather often"];
const counts = ["Nothing", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "All eight"];

export function Finder({ glaze }: { glaze: string }) {
  const { add } = useBasket();
  const [light, setLight] = useState(2);
  const [water, setWater] = useState(1);
  const [pets, setPets] = useState(false);
  const [open, setOpen] = useState<PlantId>("monstera");
  const [stands, setStands] = useState(false);
  const [near, setNear] = useState<Record<string, boolean>>({});
  const grid = useRef<HTMLUListElement>(null);
  const card = useRef<HTMLDialogElement>(null);
  const fits = plants.filter((p) => !trouble(p, light, water, pets));
  const shown = plantOf(open);

  // A plant gets up when its sheet comes into view.
  useEffect(() => {
    const all = grid.current?.children;
    if (!all) return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const id = (e.target as HTMLElement).dataset.plant ?? "";
          setNear((n) => ({ ...n, [id]: true }));
          watch.unobserve(e.target);
        }
      },
      { threshold: 0.45 },
    );
    for (const el of all) watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const buy = (id: PlantId) => {
    const p = plantOf(id);
    add({ id, name: p.name, note: `${p.latin}, in its growing pot`, price: p.price });
  };

  return (
    <section className={s.finder} id="plants" aria-labelledby="plants-title">
      <h2 id="plants-title">Tell us about the room, the right ones stand up</h2>

      <div className={s.questions}>
        <label className={s.light}>
          <span>
            Where will it live? <b>{places[light - 1]}</b>
          </span>
          <input
            type="range"
            min={1}
            max={4}
            step={1}
            value={light}
            aria-valuetext={places[light - 1]}
            onChange={(e) => setLight(Number(e.target.value))}
          />
        </label>
        <fieldset className={s.water}>
          <legend>How do you water?</legend>
          <div>
            {cans.map((name, i) => (
              <label key={name}>
                <input
                  type="radio"
                  name="flatleaf-water"
                  checked={water === i}
                  onChange={() => setWater(i)}
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className={s.pets}>
          <input type="checkbox" checked={pets} onChange={(e) => setPets(e.target.checked)} />
          <span aria-hidden="true" />A cat or dog chews leaves
        </label>
      </div>
      <p className={s.found} role="status">
        {fits.length
          ? `${counts[fits.length]} of eight would be happy with you.`
          : "None of our eight would thank you for that. Try another place in the room, or a different hand on the can."}
      </p>

      <ul className={s.grid} ref={grid}>
        {plants.map((p, i) => {
          const why = trouble(p, light, water, pets);
          return (
            <li key={p.id} data-plant={p.id} data-fits={!why}>
              <button
                type="button"
                className={s.card}
                aria-label={`${p.name}, how to care for it`}
                onClick={() => {
                  setOpen(p.id);
                  setStands(false);
                  card.current?.showModal();
                  setTimeout(() => setStands(true), 350);
                }}
              >
                <PlantView
                  plant={p.id}
                  up={!why && Boolean(near[p.id])}
                  glaze={glaze}
                  sun={-0.3}
                  wait={(i % 4) * 0.14}
                />
              </button>
              <div className={s.label}>
                <h3>{p.latin}</h3>
                <p>{p.name}</p>
                <p className={s.why}>
                  <b>{pounds(p.price)}</b> {why}
                </p>
                <button
                  type="button"
                  aria-label={`Add ${p.name} to the basket`}
                  onClick={() => buy(p.id)}
                >
                  <Plus aria-hidden />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: a click beside the sheet closes it, Escape does it on a keyboard */}
      <dialog
        ref={card}
        className={s.care}
        aria-labelledby="care-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        onClose={() => setStands(false)}
      >
        <div className={s.careInner}>
          <PlantView className={s.carePlant} plant={open} up={stands} glaze={glaze} sun={-0.3} />
          <div className={s.careText}>
            <h2 id="care-title">{shown.latin}</h2>
            <p>{shown.note}</p>
            <dl>
              <div>
                <dt>Light</dt>
                <dd>{shown.lightText}</dd>
              </div>
              <div>
                <dt>Water</dt>
                <dd>{shown.waterText}</dd>
              </div>
              <div>
                <dt>Animals</dt>
                <dd>{shown.petText}</dd>
              </div>
              <div>
                <dt>From</dt>
                <dd>{shown.home}</dd>
              </div>
            </dl>
            <button
              type="button"
              className={s.button}
              onClick={() => {
                buy(open);
                card.current?.close();
              }}
            >
              Add for {pounds(shown.price)}
            </button>
          </div>
          <button
            type="button"
            className={s.round}
            aria-label="Close"
            onClick={() => card.current?.close()}
          >
            <X aria-hidden />
          </button>
        </div>
      </dialog>
    </section>
  );
}
