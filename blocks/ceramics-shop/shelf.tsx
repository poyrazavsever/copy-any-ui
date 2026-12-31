"use client";

import { X } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { useBag } from "./bag";
import s from "./ceramics-shop.module.css";
import { arrange, FILTERS, PIECES, pounds } from "./pieces";

export function Shelf() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("new");
  const [chosen, setChosen] = useState("");
  const { count, put, open } = useBag();
  const detail = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  const has = FILTERS.find((f) => f.id === filter)?.has ?? FILTERS[0].has;
  const list = PIECES.filter(has);
  const { places, shelves, end } = arrange(list, chosen);
  const piece = PIECES.find((p) => p.id === chosen);
  const inBag = piece ? (count[piece.id] ?? 0) : 0;

  useEffect(() => {
    if (!chosen || !matchMedia("(max-width: 1000px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    detail.current?.scrollIntoView({ block: "end", behavior: calm ? "auto" : "smooth" });
  }, [chosen]);

  const back = () => {
    const id = chosen;
    setChosen("");
    stage.current?.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)?.focus();
  };

  return (
    <section
      className={s.hero}
      data-chosen={Boolean(piece)}
      onKeyDown={(e) => e.key === "Escape" && chosen && back()}
      aria-labelledby="top-title"
    >
      <div className={s.heroTop}>
        <h1 id="top-title">Still warm</h1>
        <fieldset className={s.filter}>
          <legend className={s.hidden}>Show</legend>
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === filter}
              onClick={() => {
                setFilter(f.id);
                setChosen("");
              }}
            >
              {f.name}
            </button>
          ))}
        </fieldset>
      </div>

      <div className={s.stage} ref={stage} style={{ "--end": end } as CSSProperties}>
        <div className={s.plane}>
          {shelves.map((y) => (
            <i key={y} className={s.board} style={{ "--y": y } as CSSProperties} />
          ))}
          <ul>
            {PIECES.map((p) => {
              const at = places[p.id];
              const on = p.id === chosen;
              return (
                <li
                  key={p.id}
                  className={s.piece}
                  data-on={on}
                  data-gone={!at}
                  style={
                    {
                      "--w": p.w,
                      "--h": p.h,
                      "--x": at?.x ?? 50,
                      "--y": at?.y ?? 0,
                      "--k": at?.k ?? 0.6,
                      "--mx": at?.mx ?? 26,
                      "--my": at?.my ?? 39,
                      "--mk": at?.mk ?? 0.6,
                    } as CSSProperties
                  }
                >
                  <button
                    type="button"
                    data-id={p.id}
                    aria-pressed={on}
                    disabled={!at}
                    onClick={() => (on ? back() : setChosen(p.id))}
                  >
                    {/* biome-ignore lint/performance/noImgElement: plain local webp */}
                    <img src={p.src} alt={p.alt} />
                    <span className={s.tag}>
                      <b>{p.name}</b>
                      <span>{pounds(p.price)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={s.detail} ref={detail} aria-live="polite">
          {piece && (
            <div key={piece.id}>
              <div className={s.what}>
                <h2>{piece.name}</h2>
                <p>{piece.note}</p>
              </div>
              <dl>
                <div>
                  <dt>Height</dt>
                  <dd>{piece.h} cm</dd>
                </div>
                <div>
                  <dt>Holds</dt>
                  <dd>{piece.holds}</dd>
                </div>
                <div>
                  <dt>Left</dt>
                  <dd>
                    {piece.left - inBag} of {piece.made}
                  </dd>
                </div>
              </dl>
              <div className={s.buy}>
                <button
                  type="button"
                  className={s.solid}
                  onClick={() => (inBag === piece.left ? open() : put(piece.id, 1))}
                >
                  {inBag === piece.left
                    ? "All in your bag"
                    : inBag
                      ? `Add another, ${pounds(piece.price)}`
                      : `Add to bag, ${pounds(piece.price)}`}
                </button>
                <button type="button" className={s.back} onClick={back}>
                  <X size={18} aria-hidden="true" />
                  Back on the shelf
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const GRID = [0, 10, 20, 30, 40];

/** Piece and hand share one scale: a unit of the drawing is a centimetre. */
export function Sizes() {
  const [id, setId] = useState("dot");
  const piece = PIECES.find((p) => p.id === id) ?? PIECES[2];
  const hands = piece.h / 18;
  return (
    <section className={s.sizes} aria-labelledby="sizes-title">
      <div className={s.sizesText}>
        <h2 id="sizes-title">Bigger than you think</h2>
        <p>
          The hand is 18 cm from wrist to fingertip. {piece.name} is {piece.h} cm,{" "}
          {hands < 0.9
            ? "shorter than the hand"
            : hands < 1.1
              ? "about the same"
              : `${hands.toFixed(1)} hands high`}
          .
        </p>
        <fieldset>
          <legend className={s.hidden}>Compare with a hand</legend>
          {PIECES.map((p) => (
            <button key={p.id} type="button" aria-pressed={p.id === id} onClick={() => setId(p.id)}>
              {p.name}
            </button>
          ))}
        </fieldset>
      </div>
      <div className={s.ruler}>
        {GRID.map((g) => (
          <i key={g} style={{ "--g": g } as CSSProperties}>
            <span>{g === 0 ? "0 cm" : g}</span>
          </i>
        ))}
        <svg viewBox="0 0 11 18" className={s.hand} aria-hidden="true">
          <g strokeLinecap="round" strokeLinejoin="round" fill="none" stroke="currentColor">
            <path d="M2.75 10 2.2 4.1" strokeWidth="1.55" />
            <path d="M4.75 9.6 4.6 1.75" strokeWidth="1.7" />
            <path d="M6.75 9.6 7 0.95" strokeWidth="1.75" />
            <path d="M8.6 10 9.35 2.3" strokeWidth="1.65" />
          </g>
          <path
            transform="matrix(-1 0 0 1 11.4 0)"
            fill="currentColor"
            d="M9.45 9.2v3.2c0 2-.7 3-1 4.1l-.2 1.5H3.6l-.1-1.4C3.2 15.200 2.200 14.300 1.500 13L-.6 9.900c-.5-.8-.3-1.500.3-1.800.6-.3 1.200 0 1.700.6l1.500 1.700V8.800Z"
          />
        </svg>
        {/* biome-ignore lint/performance/noImgElement: plain local webp */}
        <img
          key={piece.id}
          src={piece.src}
          alt={piece.alt}
          style={{ "--w": piece.w, "--h": piece.h } as CSSProperties}
        />
      </div>
    </section>
  );
}

export function KilnForm() {
  const [sent, setSent] = useState("");
  if (sent)
    return (
      <p className={s.kilnDone} role="status">
        Good. {sent} gets one email on Saturday at eleven, with pictures.
      </p>
    );
  return (
    <form
      className={s.kilnForm}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(String(new FormData(e.currentTarget).get("email")));
      }}
    >
      <label htmlFor="kiln-email">One email when the door opens</label>
      <div>
        <input id="kiln-email" name="email" type="email" required placeholder="you@home.example" />
        <button type="submit">Tell me</button>
      </div>
    </form>
  );
}
