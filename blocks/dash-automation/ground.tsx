import { Minus, Plus } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";
import s from "./dash-automation.module.css";

const LEAST = 0.5;
const MOST = 1.5;

/** The ground the rule lies on: drag the empty part, zoom with the buttons. */
export function Ground({ children }: { children: ReactNode }) {
  const [look, setLook] = useState({ x: 0, y: 0, zoom: 1 });
  const [drags, setDrags] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  /** Some of the rule always stays in sight. */
  const held = (x: number, y: number, zoom: number) => {
    const w = (box.current?.clientWidth ?? 800) / 2;
    const h = (box.current?.clientHeight ?? 600) * 0.75;
    return {
      x: Math.max(-w, Math.min(w, x)),
      y: Math.max(-h * zoom, Math.min(h, y)),
      zoom: Math.max(LEAST, Math.min(MOST, zoom)),
    };
  };
  const zoom = (by: number) => setLook((l) => held(l.x, l.y, Math.round((l.zoom + by) * 10) / 10));

  const grab = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrags(true);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const d = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 60], ArrowDown: [0, -60] }[
      e.key
    ];
    if (e.key === "+") zoom(0.1);
    else if (e.key === "-") zoom(-0.1);
    else if (d) {
      e.preventDefault();
      setLook((l) => held(l.x + d[0], l.y + d[1], l.zoom));
    }
  };

  return (
    <div className={s.ground}>
      {/* biome-ignore lint/a11y/useSemanticElements: ground to move, not a part of a form */}
      <div
        ref={box}
        className={s.field}
        data-drags={drags}
        role="group"
        aria-label="The rule. Arrow keys move it, plus and minus zoom."
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the arrow keys move the ground
        tabIndex={0}
        onKeyDown={keys}
        onPointerDown={grab}
        onPointerMove={(e) =>
          drags && setLook((l) => held(l.x + e.movementX, l.y + e.movementY, l.zoom))
        }
        onPointerUp={() => setDrags(false)}
        onPointerCancel={() => setDrags(false)}
      >
        <div
          className={s.sheet}
          style={
            { "--x": `${look.x}px`, "--y": `${look.y}px`, "--zoom": look.zoom } as CSSProperties
          }
        >
          {children}
        </div>
      </div>
      <div className={s.zoom}>
        <button
          type="button"
          aria-label="Smaller"
          disabled={look.zoom <= LEAST}
          onClick={() => zoom(-0.1)}
        >
          <Minus size={19} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={`${Math.round(look.zoom * 100)}%, back to the start`}
          onClick={() => setLook({ x: 0, y: 0, zoom: 1 })}
        >
          {Math.round(look.zoom * 100)}%
        </button>
        <button
          type="button"
          aria-label="Larger"
          disabled={look.zoom >= MOST}
          onClick={() => zoom(0.1)}
        >
          <Plus size={19} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
