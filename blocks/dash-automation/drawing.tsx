import { Check, Plus } from "lucide-react";
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./dash-automation.module.css";
import {
  type Arm,
  FORK,
  type Kind,
  type Rule,
  sentence,
  TRIGGER,
  testSentence,
  triggerSentence,
} from "./data";
import type { Plan } from "./plan";
import type { Walk } from "./use-test";

const kinds: { kind: Kind; name: string }[] = [
  { kind: "write", name: "Write something" },
  { kind: "wait", name: "Wait a while" },
  { kind: "pack", name: "Put something in" },
  { kind: "mark", name: "Mark the parcel" },
];

/** The rule as blocks and lines, drawn after one of the two plans. */
export function Drawing({
  rule,
  plan,
  chosen,
  walk,
  follows = false,
  onChoose,
  onAdd,
}: {
  rule: Rule;
  plan: Plan;
  chosen: string;
  walk: Walk | null;
  /** The page scrolls along with the light. For phones, where the rule is longer than the screen. */
  follows?: boolean;
  onChoose: (id: string) => void;
  onAdd: (arm: Arm, at: number, kind: Kind) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const way = useRef<SVGPathElement>(null);
  const light = useRef<SVGGElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const steps = Object.values(rule.arms).flat();
  const ticked = new Set(walk?.way.slice(0, walk.at));
  const lineOf = (from: string, to: string) =>
    plan.links.find((l) => l.from === from && l.to === to);
  const now = walk && !walk.over ? lineOf(walk.way[walk.at - 1], walk.way[walk.at]) : undefined;
  const passed = (walk?.way.slice(1, walk.at) ?? []).flatMap((to, i) => {
    const line = lineOf(walk?.way[i] ?? "", to);
    return line ? [line] : [];
  });

  // The light sits on the real line, so it takes every corner with it.
  useLayoutEffect(() => {
    if (!way.current || !light.current || !walk) return;
    const p = way.current.getPointAtLength(way.current.getTotalLength() * walk.share);
    light.current.setAttribute("transform", `translate(${p.x} ${p.y})`);
  });

  const next = now?.to;
  useEffect(() => {
    const block = next && box.current?.querySelector(`[data-id="${next}"]`);
    if (!follows || !block) return;
    const r = block.getBoundingClientRect();
    if (r.height && (r.bottom > innerHeight - 70 || r.top < 0))
      block.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [follows, next]);

  useEffect(() => {
    if (!adding) return;
    menu.current?.querySelector("button")?.focus({ preventScroll: true });
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent ? e.key === "Escape" : !menu.current?.contains(e.target as Node)
      )
        setAdding(null);
    };
    addEventListener("pointerdown", close);
    addEventListener("keydown", close);
    return () => {
      removeEventListener("pointerdown", close);
      removeEventListener("keydown", close);
    };
  }, [adding]);

  const text = (id: string) => {
    if (id === TRIGGER) return triggerSentence(rule.source);
    if (id === FORK) return testSentence(rule.test);
    const step = steps.find((x) => x.id === id);
    return step ? sentence(step) : "";
  };
  const kindOf = (id: string) =>
    id === TRIGGER || id === FORK ? id : steps.find((x) => x.id === id)?.kind;

  return (
    <div
      ref={box}
      className={s.drawing}
      style={{ "--w": `${plan.width}px`, height: plan.height } as CSSProperties}
    >
      <svg className={s.lines} aria-hidden="true">
        {plan.links.map((l) => (
          <path key={`${l.from} ${l.to}`} d={l.d} />
        ))}
        {passed.map((l) => (
          <path key={`${l.from} ${l.to} lit`} className={s.lit} d={l.d} />
        ))}
        {now && (
          <path
            ref={way}
            className={s.lit}
            d={now.d}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - (walk?.share ?? 0)}
          />
        )}
        {plan.ends.map((e) => (
          <circle
            key={e.id}
            data-id={e.id}
            cx={e.x}
            cy={e.y + 7}
            r={7}
            data-lit={ticked.has(e.id)}
          />
        ))}
      </svg>

      {plan.labels.map((l) => (
        <span key={l.arm} className={s.label} data-arm={l.arm} style={{ left: l.x, top: l.y }}>
          {l.arm === "yes" ? "Yes" : "No"}
        </span>
      ))}

      <ol>
        {plan.places.map((p) => (
          <li
            key={p.id}
            data-id={p.id}
            style={{
              left: p.x,
              top: p.y,
              width: p.w ?? undefined,
              right: p.w ? undefined : 0,
              height: p.h,
              opacity: p.show,
              transform: p.show < 1 ? `scale(${0.7 + 0.3 * p.show})` : undefined,
            }}
          >
            <button
              type="button"
              className={s.block}
              data-kind={kindOf(p.id)}
              data-ticked={ticked.has(p.id)}
              aria-pressed={p.id === chosen}
              onClick={() => onChoose(p.id)}
            >
              {text(p.id)}
              <span className={s.tick}>
                <Check size={17} strokeWidth={3} aria-hidden="true" />
                {ticked.has(p.id) && <span className={s.hidden}>, done</span>}
              </span>
            </button>
          </li>
        ))}
      </ol>

      {/* Above the lines, under the menu */}
      <svg className={s.lines} data-top="true" aria-hidden="true">
        {now && (
          <g ref={light}>
            <circle className={s.glow} r={15} />
            <circle className={s.light} r={8} />
          </g>
        )}
      </svg>

      {plan.links.map((l) => {
        const key = `${l.plus.arm} ${l.plus.at}`;
        return (
          <div
            key={key}
            className={s.add}
            data-open={adding === key}
            style={{ left: l.plus.x, top: l.plus.y }}
          >
            <button
              type="button"
              aria-label={`Add a step after: ${text(l.from)}${l.from === FORK ? `, ${l.plus.arm}` : ""}`}
              aria-expanded={adding === key}
              onClick={() => setAdding(adding === key ? null : key)}
            >
              <Plus size={16} strokeWidth={2.6} aria-hidden="true" />
            </button>
            {adding === key && (
              <div className={s.kinds} ref={menu}>
                {kinds.map(({ kind, name }) => (
                  <button
                    key={kind}
                    type="button"
                    data-kind={kind}
                    onClick={() => {
                      setAdding(null);
                      onAdd(l.plus.arm, l.plus.at, kind);
                    }}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
