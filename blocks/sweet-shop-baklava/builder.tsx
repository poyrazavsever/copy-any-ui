"use client";

import { Minus, Plus } from "lucide-react";
import { type CSSProperties, type MouseEvent, useEffect, useRef } from "react";
import { type RibbonId, useBox } from "./box-state";
import { KINDS, money, piecePrice, SIZES, sizeOf, weight } from "./data";
import { Piece } from "./pieces";
import s from "./sweet-shop-baklava.module.css";

const CELL = { w: 100, h: 112 };
const VIEW = { w: 1080, h: 530 };
const RIM = 24;

const RIBBONS: { id: RibbonId; name: string }[] = [
  { id: "pink", name: "Pink" },
  { id: "white", name: "White" },
  { id: "honey", name: "Honey" },
];

function BoxDrawing() {
  const { size, items, lid, ribbon, card, places, glint, act } = useBox();
  const svg = useRef<SVGSVGElement>(null);
  const { cols, rows, zoom } = sizeOf(size);
  const w = cols * CELL.w;
  const h = rows * CELL.h;

  // The syrup glint: a wave of light over the pieces, once per turn.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const played: Animation[] = [];
    for (const g of svg.current?.querySelectorAll<SVGGElement>("[data-piece]") ?? []) {
      if (glint.only !== undefined && g.dataset.piece !== String(glint.only)) continue;
      const step = glint.only === undefined ? Number(g.dataset.step) * 62 : 0;
      const run = g
        .querySelector("[data-shine]")
        ?.animate([{ opacity: 0 }, { opacity: 0.6, offset: 0.3 }, { opacity: 0 }], {
          duration: 460,
          delay: glint.wait + step,
          easing: "ease-out",
        });
      if (run) played.push(run);
    }
    return () => {
      for (const run of played) run.cancel();
    };
  }, [glint]);

  const take = (e: MouseEvent<SVGSVGElement>) => {
    const piece = (e.target as Element).closest<SVGGElement>("[data-piece]");
    if (piece && !lid) act({ do: "take", id: Number(piece.dataset.piece) });
  };

  const summary = KINDS.map((k) => ({ k, n: items.filter((i) => i.kind === k.id).length }))
    .filter(({ n }) => n)
    .map(({ k, n }) => `${n} ${n === 1 ? k.name.toLowerCase() : k.plural}`)
    .join(", ");

  return (
    <div className={s.box} data-lid={lid || undefined} data-ribbon={ribbon}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the minus buttons on the counter do the same by keyboard */}
      <svg
        ref={svg}
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={`Gift box from above, ${items.length} of ${places} places taken${summary ? `: ${summary}` : ""}${lid ? ". The lid is on" : ""}`}
        onClick={take}
      >
        <g
          key={size}
          transform={`translate(${(VIEW.w - w * zoom) / 2} ${(VIEW.h - 14 - h * zoom) / 2}) scale(${zoom})`}
        >
          <clipPath id="bk-inside">
            <rect x="0" y="0" width={w} height={h} rx="4" />
          </clipPath>
          <rect
            x={-RIM + 10}
            y={-RIM + 18}
            width={w + RIM * 2}
            height={h + RIM * 2}
            rx="8"
            className={s.cartonShade}
          />
          <rect
            x={-RIM}
            y={-RIM}
            width={w + RIM * 2}
            height={h + RIM * 2}
            rx="8"
            className={s.rim}
          />
          <path
            d={`M${6 - RIM} ${6 - RIM}H${w + RIM - 6}L${w} 0H0V${h}L${6 - RIM} ${h + RIM - 6}Z`}
            className={s.wall}
          />
          <rect x="0" y="0" width={w} height={h} rx="4" className={s.paper} />

          <g clipPath="url(#bk-inside)">
            {Array.from({ length: places - items.length }, (_, n) => {
              const i = items.length + n;
              const x = (i % cols) * CELL.w;
              const y = Math.floor(i / cols) * CELL.h;
              return (
                <rect
                  key={`${x} ${y}`}
                  x={x + 12}
                  y={y + 12}
                  width={CELL.w - 24}
                  height={CELL.h - 24}
                  rx="4"
                  className={s.place}
                />
              );
            })}
            {items.map((item, i) => {
              const col = i % cols;
              const row = Math.floor(i / cols);
              return (
                <g
                  key={item.id}
                  data-piece={item.id}
                  data-step={col + row}
                  className={s.seat}
                  style={{
                    transform: `translate(${col * CELL.w + 50}px, ${row * CELL.h + 54}px)`,
                  }}
                >
                  <g
                    className={s.slide}
                    style={
                      {
                        "--from": item.settle ? "42px" : `${(cols - col) * CELL.w + 60}px`,
                        "--wait": `${item.wait}ms`,
                      } as CSSProperties
                    }
                  >
                    <Piece kind={item.kind} turned={col % 2 === 1} shine={s.shine} />
                  </g>
                </g>
              );
            })}
          </g>

          <g className={s.lid} style={{ transformOrigin: `${w / 2}px ${h / 2}px` }}>
            <rect
              x={-RIM - 6}
              y={-RIM - 6}
              width={w + RIM * 2 + 12}
              height={h + RIM * 2 + 12}
              rx="10"
              className={s.lidTop}
            />
            <path
              d={`M${4 - RIM} ${h + RIM - 4}V${4 - RIM}H${w + RIM - 4}`}
              className={s.lidEdge}
            />
            <rect
              x={w * 0.3 - 20}
              y={-RIM - 6}
              width="40"
              height={h + RIM * 2 + 12}
              className={s.band}
            />
            <rect
              x={-RIM - 6}
              y={h * 0.5 - 20}
              width={w + RIM * 2 + 12}
              height="40"
              className={s.band}
            />
            <g transform={`translate(${w * 0.3} ${h * 0.5})`}>
              <path d="M-6 0L-74 92L-46 88L-34 112L16 8Z" className={s.bandDark} />
              <path d="M6 0L60 98L74 74L100 78L18-4Z" className={s.bandDark} />
              <path d="M0 0C-26-64-118-82-126-30C-132 18-54 26 0 0Z" className={s.band} />
              <path d="M0 0C26-64 118-82 126-30C132 18 54 26 0 0Z" className={s.band} />
              <path d="M-16-6C-40-40-92-52-98-28C-100-8-56 0-16-6Z" className={s.bandDark} />
              <path d="M16-6C40-40 92-52 98-28C100-8 56 0 16-6Z" className={s.bandDark} />
              <rect x="-19" y="-21" width="38" height="40" rx="9" className={s.band} />
              <path d="M-7-14V12M6-14V12" className={s.fold} />
            </g>
          </g>
        </g>
      </svg>
      <p className={s.card} aria-hidden={!lid}>
        {card.trim() || "No words, just sweets"}
      </p>
    </div>
  );
}

export function Builder() {
  const { size, items, lid, ribbon, card, places, grams, price, say, count, act } = useBox();
  const left = places - items.length;
  const state = left === 0 ? "Full box" : `${left} ${left === 1 ? "place" : "places"} left`;

  return (
    <div className={s.builder}>
      <div className={s.setup}>
        {lid ? (
          <>
            <fieldset className={s.choice}>
              <legend>Ribbon</legend>
              {RIBBONS.map((r) => (
                <label key={r.id}>
                  <input
                    type="radio"
                    name="ribbon"
                    checked={ribbon === r.id}
                    onChange={() => act({ do: "ribbon", ribbon: r.id })}
                  />
                  <span>{r.name}</span>
                </label>
              ))}
            </fieldset>
            <label className={s.words}>
              On the card
              <input
                value={card}
                maxLength={44}
                onChange={(e) => act({ do: "card", card: e.target.value })}
              />
            </label>
          </>
        ) : (
          <>
            <p>
              Lay the pieces you like in the box. You pay by weight. Lid, ribbon and card are free.
            </p>
            <fieldset className={s.choice}>
              <legend>Box, by pieces</legend>
              {SIZES.map((z) => (
                <label key={z.id}>
                  <input
                    type="radio"
                    name="size"
                    checked={size === z.id}
                    onChange={() => act({ do: "size", size: z.id })}
                  />
                  <span>
                    {z.name} {z.cols * z.rows}
                  </span>
                </label>
              ))}
            </fieldset>
          </>
        )}
      </div>

      <div className={s.stage}>
        <BoxDrawing />
        <p className={s.mini} aria-hidden="true">
          <span>{state}</span>
          <span>{weight(grams)}</span>
          <b>{money(price)}</b>
        </p>
      </div>

      <ul className={s.counter} aria-label="The counter">
        {KINDS.map((k) => (
          <li key={k.id}>
            <svg viewBox="-54 -58 112 124" aria-hidden="true">
              <Piece kind={k.id} />
            </svg>
            <div className={s.label}>
              <h2>{k.name}</h2>
              <p>
                <b>{money(piecePrice(k))}</b> {k.grams} g
              </p>
              <p>£{k.kilo} a kilo</p>
            </div>
            <div className={s.stepper}>
              <button
                type="button"
                aria-label={`Take out one ${k.name.toLowerCase()}`}
                disabled={!count(k.id)}
                onClick={() => act({ do: "less", kind: k.id })}
              >
                <Minus size={18} aria-hidden="true" />
              </button>
              <span>{count(k.id)}</span>
              <button
                type="button"
                aria-label={`Lay in one ${k.name.toLowerCase()}`}
                disabled={!left}
                onClick={() => act({ do: "add", kind: k.id })}
              >
                <Plus size={18} aria-hidden="true" />
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className={s.bill}>
        <dl>
          <div>
            <dt>{state}</dt>
            <dd>{weight(grams)}</dd>
          </div>
          <div>
            <dt>Price</dt>
            <dd>{money(price)}</dd>
          </div>
        </dl>
        <div className={s.buttons}>
          {lid ? (
            <>
              <a className={s.main} href="#send">
                Send this box
              </a>
              <button
                type="button"
                className={s.quiet}
                onClick={() => act({ do: "lid", on: false })}
              >
                Open it again
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={s.main}
                disabled={!items.length}
                onClick={() => act({ do: "lid", on: true })}
              >
                Close and tie it
              </button>
              <button
                type="button"
                className={s.quiet}
                onClick={() => act({ do: left ? "fill" : "empty" })}
              >
                {left ? "Fill the rest" : "Empty it"}
              </button>
            </>
          )}
        </div>
        <p className={s.srOnly} aria-live="polite">
          {say ? `${say} ${weight(grams)}, ${money(price)}.` : ""}
        </p>
      </div>
    </div>
  );
}
