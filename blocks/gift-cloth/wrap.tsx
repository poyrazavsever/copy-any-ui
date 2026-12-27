"use client";

import { ArrowRight, Check } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type ClothId, cloths } from "./cloths";
import s from "./gift-cloth.module.css";
import type { ShapeId } from "./shapes";
import { Table } from "./table";

const gifts: { id: ShapeId; name: string; price: number }[] = [
  { id: "box", name: "Four cups", price: 48 },
  { id: "bottle", name: "Oil bottle", price: 36 },
  { id: "bowl", name: "Big bowl", price: 64 },
];
const LONG = 90;
const euro = (n: number) => `€${n}`;

export function Wrap() {
  const [gift, setGift] = useState<ShapeId>("box");
  const [cloth, setCloth] = useState<ClothId>("arches");
  const [note, setNote] = useState("Happy new kitchen! First coffee is on us.");
  const [sent, setSent] = useState(false);
  const done = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const was = useRef(false);

  const present = gifts.find((g) => g.id === gift) ?? gifts[0];
  const chosen = cloths.find((c) => c.id === cloth) ?? cloths[0];
  const total = present.price + chosen.price;

  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
    else if (was.current) form.current?.querySelector("button")?.focus({ preventScroll: true });
    was.current = sent;
  }, [sent]);

  /* On a phone the table is above the choices: bring it back so that the folding can be seen. */
  const table = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: after every new choice
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!matchMedia("(max-width: 1000px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    table.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  }, [gift, cloth]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <>
      <div className={s.stage} ref={table}>
        <h1>Wrapped in one&nbsp;cloth</h1>
        <Table
          shape={gift}
          cloth={chosen}
          alt={`${present.name} wrapped in the ${chosen.color} cloth, tied with a knot on top`}
        />
        <p className={s.card} data-empty={!note.trim()} aria-hidden="true">
          {note.trim() || "No card"}
        </p>
      </div>

      {sent ? (
        <div className={s.done} ref={done} tabIndex={-1} role="status">
          <span className={s.tick}>
            <Check aria-hidden />
          </span>
          <h2>It will leave wrapped</h2>
          <p>
            {present.name} in the {chosen.color} cloth{note.trim() ? ", with your card" : ""}.{" "}
            {euro(total)} on your order.
          </p>
          <button type="button" onClick={() => setSent(false)}>
            Change the wrapping
          </button>
        </div>
      ) : (
        <form className={s.form} onSubmit={submit} ref={form}>
          <p className={s.lead}>
            No paper, no tape. We fold a square of cotton round your present and tie it. The cloth
            is theirs to keep.
          </p>
          <fieldset>
            <legend>Present</legend>
            <div className={s.gifts}>
              {gifts.map((g) => (
                <label key={g.id}>
                  <input
                    type="radio"
                    name="gift"
                    checked={gift === g.id}
                    onChange={() => setGift(g.id)}
                  />
                  <span>
                    {g.name}
                    <small>{euro(g.price)}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Cloth</legend>
            <div className={s.cloths}>
              {cloths.map((c) => (
                <label key={c.id}>
                  <input
                    type="radio"
                    name="cloth"
                    checked={cloth === c.id}
                    onChange={() => setCloth(c.id)}
                    aria-label={`${c.name}, ${c.color}, ${euro(c.price)}`}
                  />
                  <svg viewBox="0 0 60 60" aria-hidden="true">
                    <rect width="60" height="60" style={{ fill: `var(${c.ground})` }} />
                    {c.marks.map((m) => (
                      <path key={m.fill} d={m.d} style={{ fill: `var(${m.fill})` }} />
                    ))}
                  </svg>
                  <span>
                    {c.name}
                    <small>{euro(c.price)}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className={s.note}>
            <span>
              Card <small>Free, {LONG - note.length} letters left</small>
            </span>
            <textarea
              rows={2}
              maxLength={LONG}
              value={note}
              onChange={(event) => setNote(event.target.value.replace(/\n/g, " "))}
              placeholder="Leave it empty for no card"
            />
          </label>
          <div className={s.sum}>
            <p>
              <output>{euro(total)}</output>
              <small>
                {present.name} {euro(present.price)}, cloth {euro(chosen.price)}
              </small>
            </p>
            <button type="submit">
              Add to order
              <ArrowRight aria-hidden />
            </button>
          </div>
        </form>
      )}
    </>
  );
}
