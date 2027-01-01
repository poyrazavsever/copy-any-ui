import { ArrowLeft, ArrowRight, Minus, Plus, X } from "lucide-react";
import { type CSSProperties, type PointerEvent, useEffect, useRef, useState } from "react";
import { Actions } from "./actions";
import s from "./dash-proofs.module.css";
import { pictureOf, pictures } from "./data";
import { Photo } from "./photo";
import type { Pair } from "./room";
import type { Choice } from "./use-choice";

const MOST = 4;
/** x and y are shares of the pane, so both pictures move alike whatever their size. */
type Look = { zoom: number; x: number; y: number };
const whole: Look = { zoom: 1, x: 0, y: 0 };

const held = ({ zoom, x, y }: Look): Look => {
  const z = Math.max(1, Math.min(MOST, zoom));
  const room = (z - 1) / 2;
  return {
    zoom: z,
    x: Math.max(-room, Math.min(room, x)),
    y: Math.max(-room, Math.min(room, y)),
  };
};

export function Compare({
  ids,
  choice,
  locked,
  onSet,
  onBack,
  onChoose,
  onDoubt,
}: {
  ids: Pair;
  choice: Choice;
  locked: boolean;
  onSet: (ids: Pair) => void;
  onBack: () => void;
  onChoose: (id: string, from?: Element | null) => void;
  onDoubt: (id: string) => void;
}) {
  const [look, setLook] = useState(whole);
  const [drags, setDrags] = useState(false);
  const panes = useRef<HTMLDivElement>(null);

  const zoomTo = (next: (zoom: number) => number) =>
    setLook((l) => {
      const zoom = Math.max(1, Math.min(MOST, next(l.zoom)));
      return held({ zoom, x: (l.x * zoom) / l.zoom, y: (l.y * zoom) / l.zoom });
    });

  useEffect(() => {
    const box = panes.current;
    // React listens to the wheel passively, and this one must keep the page still.
    const wheel = (e: WheelEvent) => {
      if (!(e.target as Element).closest("[data-pane]")) return;
      e.preventDefault();
      zoomTo((z) => z * Math.exp(-e.deltaY / 500));
    };
    const keys = (e: KeyboardEvent) => {
      if (e.key === "Escape") onBack();
      else if (e.key === "+" || e.key === "=") zoomTo((z) => z + 0.5);
      else if (e.key === "-") zoomTo((z) => z - 0.5);
    };
    box?.addEventListener("wheel", wheel, { passive: false });
    addEventListener("keydown", keys);
    return () => {
      box?.removeEventListener("wheel", wheel);
      removeEventListener("keydown", keys);
    };
  });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (!drags) return;
    const r = e.currentTarget.getBoundingClientRect();
    setLook((l) => held({ ...l, x: l.x + e.movementX / r.width, y: l.y + e.movementY / r.height }));
  };

  /** The next picture for one side; the other one is skipped. */
  const step = (side: 0 | 1, n: number) => {
    const other = ids[1 - side];
    let at = pictures.findIndex((p) => p.id === ids[side]);
    do at = (at + n + pictures.length) % pictures.length;
    while (pictures[at].id === other);
    const next: Pair = [...ids];
    next[side] = pictures[at].id;
    onSet(next);
  };

  return (
    <section className={s.two} aria-label="Two pictures side by side">
      <div className={s.panes} ref={panes}>
        {([0, 1] as const).map((side) => {
          const id = ids[side];
          const picture = pictureOf(id);
          return (
            <div key={side} className={s.half}>
              {/* biome-ignore lint/a11y/useSemanticElements: a picture, not a part of a form */}
              <div
                className={s.pane}
                data-pane={side}
                data-drags={drags}
                data-zoomed={look.zoom > 1}
                role="group"
                aria-label={`${picture.title}. Arrow keys move both pictures when they are enlarged.`}
                // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys move the picture
                tabIndex={0}
                style={
                  {
                    "--zoom": look.zoom,
                    "--x": `${look.x * 100}%`,
                    "--y": `${look.y * 100}%`,
                  } as CSSProperties
                }
                onKeyDown={(e) => {
                  const d = {
                    ArrowLeft: [0.08, 0],
                    ArrowRight: [-0.08, 0],
                    ArrowUp: [0, 0.08],
                    ArrowDown: [0, -0.08],
                  }[e.key];
                  if (!d) return;
                  e.preventDefault();
                  setLook((l) => held({ ...l, x: l.x + d[0] * l.zoom, y: l.y + d[1] * l.zoom }));
                }}
                onDoubleClick={() => setLook((l) => (l.zoom > 1 ? whole : { ...whole, zoom: 2 }))}
                onPointerDown={(e) => {
                  if (look.zoom === 1) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDrags(true);
                }}
                onPointerMove={move}
                onPointerUp={() => setDrags(false)}
                onPointerCancel={() => setDrags(false)}
              >
                <div className={s.fit}>
                  <Photo picture={picture} />
                </div>
              </div>
              <div className={s.under}>
                <button
                  type="button"
                  aria-label={`Another picture ${side ? "right" : "left"}, one back`}
                  onClick={() => step(side, -1)}
                >
                  <ArrowLeft size={20} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Another picture ${side ? "right" : "left"}, one on`}
                  onClick={() => step(side, 1)}
                >
                  <ArrowRight size={20} aria-hidden="true" />
                </button>
                <h2>{picture.title}</h2>
                <Actions
                  id={id}
                  choice={choice}
                  locked={locked}
                  onChoose={() =>
                    onChoose(
                      id,
                      panes.current?.querySelector(`[data-pane="${side}"] div`)?.firstElementChild,
                    )
                  }
                  onDoubt={() => onDoubt(id)}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className={s.zoom}>
        <button
          type="button"
          aria-label="Smaller"
          disabled={look.zoom === 1}
          onClick={() => zoomTo((z) => z - 0.5)}
        >
          <Minus size={20} aria-hidden="true" />
        </button>
        <output>{Math.round(look.zoom * 100)}%</output>
        <button
          type="button"
          aria-label="Larger"
          disabled={look.zoom === MOST}
          onClick={() => zoomTo((z) => z + 0.5)}
        >
          <Plus size={20} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Back to all pictures" onClick={onBack}>
          <X size={22} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
