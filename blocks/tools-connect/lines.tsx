import { type CSSProperties, useEffect, useRef } from "react";
import type { Tool } from "./data";
import { linePath, parcelFrames, pointAt, type Shape, type Way } from "./geometry";
import { leaves, TRAVEL } from "./timing";
import s from "./tools-connect.module.css";

const SHAPES: Shape[] = ["wide", "stacked"];
const WAYS: Way[] = ["over", "back"];

type Props = {
  /** The three tools on this side. */
  tools: Tool[];
  /** True for the side where the panel comes before the tiles. */
  flipped: boolean;
  shown: Tool;
  isOn: (tool: Tool) => boolean;
  /** Goes up by one each time parcels are sent; 0 is the resting picture. */
  run: number;
  /** Ways whose first parcel has arrived. */
  arrived: Record<Way, boolean>;
};

/** The gap between tiles and panel: quiet lines, the live pair and its parcels. */
export function Lines({ tools, flipped, shown, isOn, run, arrived }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const slot = tools.indexOf(shown);
  const live = slot >= 0 && isOn(shown);

  useEffect(() => {
    if (!live || run === 0 || !box.current) return;
    const flights: Animation[] = [];
    for (const el of box.current.querySelectorAll<HTMLElement>("[data-parcel]")) {
      const way = el.dataset.parcel as Way;
      const shape = el.dataset.shape as Shape;
      flights.push(
        el.animate(parcelFrames(slot, way, shape, flipped), {
          delay: leaves(way, Number(el.dataset.index)),
          duration: TRAVEL,
        }),
      );
    }
    return () => {
      for (const flight of flights) flight.cancel();
    };
  }, [live, run, slot, flipped]);

  const place = (way: Way, shape: Shape, t: number) => {
    const { x, y } = pointAt(t, slot, way, shape, flipped);
    return { left: `${x}%`, top: `${y}%` } as CSSProperties;
  };

  return (
    <div aria-hidden="true" className={s.gap} data-flipped={flipped || undefined} ref={box}>
      {SHAPES.map((shape) => (
        <div className={s.layer} data-shape={shape} key={shape}>
          <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
            {tools.map((tool, i) =>
              isOn(tool) && tool !== shown ? (
                <path className={s.quiet} d={linePath(i, "rest", shape, flipped)} key={tool.id} />
              ) : null,
            )}
          </svg>
          {live && (
            <svg
              aria-hidden="true"
              className={s.live}
              data-draw={run > 0 || undefined}
              key={`${shown.id}-${run}`}
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              {WAYS.map((way) => (
                <path d={linePath(slot, way, shape, flipped)} data-way={way} key={way} />
              ))}
            </svg>
          )}
          {live &&
            WAYS.map((way) => (
              <span key={way}>
                <i
                  className={s.port}
                  data-way={way}
                  style={place(way, shape, way === "over" ? 1 : 0)}
                />
                <i
                  className={s.parcel}
                  data-rest={arrived[way] ? "in" : "out"}
                  data-way={way}
                  style={place(way, shape, way === "over" ? 0 : 1)}
                />
                {shown[way].map((text, i) => (
                  <i
                    className={s.parcel}
                    data-index={i}
                    data-parcel={way}
                    data-shape={shape}
                    data-way={way}
                    key={text}
                  />
                ))}
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}
