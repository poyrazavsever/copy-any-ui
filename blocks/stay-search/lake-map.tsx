import { Maximize, Minus, Plus } from "lucide-react";
import type { RefObject } from "react";
import { type Cabin, type CabinId, pounds } from "./data";
import { Land, NAMES } from "./map";
import s from "./stay-search.module.css";
import type { useView } from "./use-view";

const px = (p: { x: number; y: number }) => ({
  transform: `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`,
});

export function LakeMap({
  box,
  view,
  cabins,
  lit,
  chosen,
  onLight,
  onChoose,
}: {
  box: RefObject<HTMLDivElement | null>;
  view: ReturnType<typeof useView>;
  cabins: { cabin: Cabin; fits: boolean }[];
  lit: CabinId | null;
  chosen: CabinId | null;
  onLight: (id: CabinId | null) => void;
  onChoose: (id: CabinId, pin: HTMLElement) => void;
}) {
  return (
    <section aria-label="Map" className={s.mapArea}>
      {/* biome-ignore lint/a11y/useSemanticElements: a map you move with the arrow keys */}
      <div
        aria-label="Map of Lake Tarnholt. Arrow keys move it, plus and minus zoom."
        className={s.map}
        ref={box}
        role="group"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: it takes the keys named in its label
        tabIndex={0}
        {...view.handlers}
      >
        <div className={s.world} style={{ transform: view.transform }}>
          <Land />
        </div>
        {NAMES.map((n) => (
          <span
            aria-hidden="true"
            className={s.place}
            data-water={n.water || undefined}
            key={n.name}
            style={px(view.place(n.x, n.y))}
          >
            {n.name}
          </span>
        ))}
        {cabins.map(({ cabin, fits }) => (
          <div
            className={s.spot}
            data-front={lit === cabin.id || chosen === cabin.id || undefined}
            key={cabin.id}
            style={px(view.place(cabin.x, cabin.y))}
          >
            {fits ? (
              <button
                aria-label={`${cabin.name}, ${pounds(cabin.price)} a night`}
                aria-pressed={chosen === cabin.id}
                className={s.pin}
                data-lit={lit === cabin.id || undefined}
                data-pin={cabin.id}
                onBlur={() => onLight(null)}
                onClick={(e) => onChoose(cabin.id, e.currentTarget)}
                onFocus={() => onLight(cabin.id)}
                onPointerEnter={() => onLight(cabin.id)}
                onPointerLeave={() => onLight(null)}
                tabIndex={view.sees(cabin.x, cabin.y) ? 0 : -1}
                type="button"
              >
                {pounds(cabin.price)}
              </button>
            ) : (
              <i aria-hidden="true" className={s.gone} />
            )}
          </div>
        ))}
      </div>
      <div className={s.zoom}>
        <button
          aria-label="Zoom in"
          disabled={view.atMost}
          onClick={() => view.zoomBy(1.6)}
          type="button"
        >
          <Plus aria-hidden="true" size={20} />
        </button>
        <button
          aria-label="Zoom out"
          disabled={view.zoom <= 1}
          onClick={() => view.zoomBy(1 / 1.6)}
          type="button"
        >
          <Minus aria-hidden="true" size={20} />
        </button>
        <button aria-label="Show the whole lake" onClick={view.showAll} type="button">
          <Maximize aria-hidden="true" size={18} />
        </button>
      </div>
    </section>
  );
}
