"use client";

import {
  type CSSProperties,
  createContext,
  type ReactNode,
  use,
  useCallback,
  useMemo,
  useState,
} from "react";
import { byId, DRAWINGS, type Drawing, type Step, TONES } from "./drawings";
import s from "./tattoo-studio.module.css";

export type Placed = { id: string; cm: number; turn: number };

type Studio = {
  placed: Placed;
  setPlaced: (next: Placed) => void;
  /** Puts another drawing on the arm; goes up by one so the needle starts again. */
  pick: (id: string) => void;
  round: number;
  again: () => void;
  tone: number;
  setTone: (tone: number) => void;
  /** True when the drawing is wider than the side of the arm you can see. */
  over: boolean;
  setOver: (over: boolean) => void;
};

const Context = createContext<Studio | null>(null);

export function useStudio() {
  const studio = use(Context);
  if (!studio) throw new Error("useStudio needs a StudioRoot around it");
  return studio;
}

const first = DRAWINGS[0];

export function StudioRoot({ theme, children }: { theme: CSSProperties; children: ReactNode }) {
  const [placed, setPlaced] = useState<Placed>({
    id: first.id,
    cm: first.start,
    turn: first.turn,
  });
  const [round, setRound] = useState(0);
  const [tone, setTone] = useState(1);
  const [over, setOver] = useState(false);

  const again = useCallback(() => setRound((r) => r + 1), []);
  const pick = useCallback((id: string) => {
    const d = byId(id);
    setPlaced({ id, cm: d.start, turn: d.turn });
    setRound((r) => r + 1);
  }, []);

  const value = useMemo(
    () => ({ placed, setPlaced, pick, round, again, tone, setTone, over, setOver }),
    [placed, pick, round, again, tone, over],
  );
  const { skin, shade, ink } = TONES[tone];

  return (
    <Context value={value}>
      <div
        className={s.root}
        id="top"
        style={
          { ...theme, "--skin": skin, "--skin-shade": shade, "--skin-ink": ink } as CSSProperties
        }
      >
        <svg className={s.sprite} aria-hidden="true">
          {DRAWINGS.map((d) => (
            <symbol key={d.id} id={`sennight-${d.id}`} overflow="visible">
              <Steps steps={d.steps} />
            </symbol>
          ))}
        </svg>
        {children}
      </div>
    </Context>
  );
}

/** The marks of a drawing. --w is the line width and --dot the dot size, in drawing units. */
export function Steps({ steps }: { steps: Step[] }) {
  return steps.map((step) =>
    step.kind === "fill" ? (
      <path key={step.key} d={step.d} fill="currentColor" fillRule="evenodd" />
    ) : (
      <path
        key={step.key}
        d={step.d}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeWidth: step.kind === "line" ? "var(--w)" : `calc(var(--dot) * ${step.size})`,
        }}
      />
    ),
  );
}

const WEIGHT = { fine: 1, black: 1.9, dots: 1 };

/** A drawing as a picture. `weight` thickens the marks for small sizes. */
export function Flash({
  drawing,
  weight = 1,
  className,
  square = false,
}: {
  drawing: Drawing;
  weight?: number;
  className?: string;
  square?: boolean;
}) {
  const [w, h] = square ? [106, 106] : [drawing.box[0] + 6, drawing.box[1] + 6];
  return (
    <svg
      className={className}
      viewBox={`${-w / 2} ${-h / 2} ${w} ${h}`}
      aria-hidden="true"
      style={{ "--w": WEIGHT[drawing.style] * weight, "--dot": 1.35 * weight } as CSSProperties}
    >
      <use href={`#sennight-${drawing.id}`} />
    </svg>
  );
}

/** A flash drawing you can press: it goes on the arm at the top of the page. */
export function TryOn({
  drawing,
  className,
  children,
}: {
  drawing: Drawing;
  className?: string;
  children: ReactNode;
}) {
  const { pick } = useStudio();
  return (
    <button
      type="button"
      className={className}
      aria-label={`Try ${drawing.name} on the arm`}
      onClick={() => {
        pick(drawing.id);
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
        document
          .getElementById("arm")
          ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      }}
    >
      {children}
    </button>
  );
}
