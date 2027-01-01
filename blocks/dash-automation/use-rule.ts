import { useEffect, useRef, useState } from "react";
import { type Arm, FORK, firstRule, fresh, type Kind, type Rule, type Step } from "./data";
import type { Growing } from "./plan";

const arms: Arm[] = ["before", "yes", "no"];
const GROW = 320;

/** The place of a step: its arm and its number there. */
export const find = (rule: Rule, id: string) => {
  const arm = arms.find((a) => rule.arms[a].some((x) => x.id === id));
  return arm && { arm, at: rule.arms[arm].findIndex((x) => x.id === id) };
};

/** Up from the first step of an arm leads before the fork, down from there into the left arm. */
const target = (rule: Rule, id: string, way: -1 | 1) => {
  const from = find(rule, id);
  if (!from) return null;
  const at = from.at + way;
  if (at >= 0 && at < rule.arms[from.arm].length) return { arm: from.arm, at };
  if (from.arm === "before") return way > 0 ? { arm: "yes" as Arm, at: 0 } : null;
  return way < 0 ? { arm: "before" as Arm, at: rule.arms.before.length } : null;
};

export function useRule() {
  const [rule, setRule] = useState<Rule>(firstRule);
  const [chosen, setChosen] = useState<string>(firstRule.arms.yes[0].id);
  const [growing, setGrowing] = useState<Growing>(null);
  const number = useRef(10);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Opens or closes the room of one step; the blocks below and the lines follow. */
  const grow = (id: string, opens: boolean, then?: () => void) => {
    cancelAnimationFrame(frame.current);
    const end = () => {
      setGrowing(null);
      then?.();
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return end();
    const start = performance.now();
    setGrowing({ id, share: opens ? 0 : 1 });
    const step = (t: number) => {
      const p = Math.max(0, Math.min(1, (t - start) / GROW));
      if (p === 1) return end();
      const eased = 1 - (1 - p) ** 3;
      setGrowing({ id, share: opens ? eased : 1 - eased });
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  const without = (r: Rule, id: string): Rule => ({
    ...r,
    arms: {
      before: r.arms.before.filter((x) => x.id !== id),
      yes: r.arms.yes.filter((x) => x.id !== id),
      no: r.arms.no.filter((x) => x.id !== id),
    },
  });
  const inserted = (r: Rule, arm: Arm, at: number, step: Step): Rule => ({
    ...r,
    arms: { ...r.arms, [arm]: r.arms[arm].toSpliced(at, 0, step) },
  });

  return {
    rule,
    chosen,
    growing,
    setRule,
    choose: setChosen,
    step: arms.flatMap((a) => rule.arms[a]).find((x) => x.id === chosen),
    add: (arm: Arm, at: number, kind: Kind) => {
      number.current += 1;
      const step = fresh(kind, `s${number.current}`);
      setRule((r) => inserted(r, arm, at, step));
      setChosen(step.id);
      grow(step.id, true);
    },
    change: (step: Step) => {
      const swap = (list: Step[]) => list.map((x) => (x.id === step.id ? step : x));
      setRule((r) => ({
        ...r,
        arms: { before: swap(r.arms.before), yes: swap(r.arms.yes), no: swap(r.arms.no) },
      }));
    },
    remove: (id: string) => {
      const from = find(rule, id);
      const list = from ? rule.arms[from.arm] : [];
      const next = from && (list[from.at + 1] ?? list[from.at - 1]);
      setChosen(next?.id ?? FORK);
      grow(id, false, () => setRule((r) => without(r, id)));
    },
    canMove: (id: string, way: -1 | 1) => target(rule, id, way) !== null,
    move: (id: string, way: -1 | 1) =>
      setRule((r) => {
        const from = find(r, id);
        const to = target(r, id, way);
        if (!from || !to) return r;
        return inserted(without(r, id), to.arm, to.at, r.arms[from.arm][from.at]);
      }),
  };
}
export type RuleBook = ReturnType<typeof useRule>;
