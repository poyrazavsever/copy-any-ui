"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { forms } from "./forms";
import s from "./museum.module.css";
import { useLens } from "./use-lens";

export function Collection() {
  const [picked, setPicked] = useState(2);
  const canvas = useRef<HTMLCanvasElement>(null);
  const frame = useRef<HTMLButtonElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const { lens, live, turn } = useLens({ canvas, frame, form: forms[picked].id });
  const form = forms[picked];

  const pick = (i: number) => {
    setPicked(i);
    lens.current?.show(forms[i].id);
  };
  const keys = (e: KeyboardEvent) => {
    const last = forms.length - 1;
    const to = {
      ArrowDown: picked === last ? 0 : picked + 1,
      ArrowRight: picked === last ? 0 : picked + 1,
      ArrowUp: picked === 0 ? last : picked - 1,
      ArrowLeft: picked === 0 ? last : picked - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    pick(to);
    tabs.current[to]?.focus();
  };

  return (
    <section className={s.collection} id="collection" aria-labelledby="collection-title">
      <h2 id="collection-title">Six ways to build a skeleton</h2>

      <div className={s.stage}>
        <img key={form.id} src={form.still} alt="" hidden={live} />
        <canvas ref={canvas} className={s.canvas} data-live={live || undefined} />
        <button
          ref={frame}
          type="button"
          className={s.stageFrame}
          aria-label={`${form.name}. Drag it or use the arrow keys to turn it.`}
          {...turn}
        />
      </div>

      <div
        className={s.names}
        role="tablist"
        aria-label="The collection"
        aria-orientation="vertical"
        onKeyDown={keys}
      >
        {forms.map((f, i) => (
          <button
            key={f.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`form-${f.id}`}
            aria-selected={i === picked}
            aria-controls="form-facts"
            tabIndex={i === picked ? 0 : -1}
            onClick={() => pick(i)}
          >
            <span>{f.name}</span>
            <span>{f.size}</span>
          </button>
        ))}
      </div>

      <div className={s.facts} id="form-facts" role="tabpanel" aria-labelledby={`form-${form.id}`}>
        <p>{form.text}</p>
        <dl>
          <div>
            <dt>Made of</dt>
            <dd>{form.made}</dd>
          </div>
          <div>
            <dt>On show in</dt>
            <dd>Room {picked + 1}</dd>
          </div>
        </dl>
        <p className={s.key}>The coral part is where the living cell sits.</p>
      </div>
    </section>
  );
}
