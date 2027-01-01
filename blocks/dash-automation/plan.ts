import { type Arm, FORK, type Rule, type Step, TRIGGER } from "./data";

/* Places every block and every line of the rule. Two drawings: a fork with two arms, and one column for phones. */

export type Place = { id: string; x: number; y: number; w: number | null; h: number; show: number };
export type Link = {
  from: string;
  to: string;
  d: string;
  /** Where a new step can come in. */
  plus: { arm: Arm; at: number; x: number; y: number };
};
export type Plan = {
  places: Place[];
  links: Link[];
  labels: { arm: "yes" | "no"; x: number; y: number }[];
  ends: { id: string; x: number; y: number }[];
  width: number;
  height: number;
};
/** A step that is just coming or going takes only a part of its room. */
export type Growing = { id: string; share: number } | null;

const BLOCK = 86;
const SMALL = 54;
const GAP = 62;
const R = 18;

const tallOf = (x: Step) => (x.kind === "wait" ? SMALL : BLOCK);

const arrange = (rule: Rule, growing: Growing, column: boolean): Plan => {
  const W = 300;
  const ARM = 176;
  const mid = column ? 64 : 2 * ARM;
  const plan: Plan = { places: [], links: [], labels: [], ends: [], width: 4 * ARM, height: 0 };
  const share = (id: string) => (growing?.id === id ? growing.share : 1);

  const block = (id: string, axis: number, y: number, h: number) =>
    plan.places.push({
      id,
      x: column ? 34 : axis - W / 2,
      y,
      w: column ? null : W,
      h,
      show: share(id),
    });

  /** Draws the steps of one arm from `y` down. `first` is the line that leads into the arm. */
  const run = (
    arm: Arm,
    axis: number,
    from: string,
    first: (to: number) => string,
    start: number,
    bend: number,
  ) => {
    let last = from;
    let y = start;
    let d = first;
    let top = bend;
    rule.arms[arm].forEach((step, at) => {
      const part = share(step.id);
      const h = tallOf(step);
      plan.links.push({
        from: last,
        to: step.id,
        d: d(y),
        plus: { arm, at, x: axis, y: (top + y) / 2 },
      });
      block(step.id, axis, y, h);
      const bottom = y + h * part;
      last = step.id;
      top = bottom;
      d = (to) => `M${axis} ${bottom}V${to}`;
      y = bottom + GAP * part;
    });
    return { last, y, d, top, at: rule.arms[arm].length };
  };
  const close = (arm: "yes" | "no", axis: number, r: ReturnType<typeof run>) => {
    const id = `end-${arm}`;
    plan.links.push({
      from: r.last,
      to: id,
      d: r.d(r.y),
      plus: { arm, at: r.at, x: axis, y: (r.top + r.y) / 2 },
    });
    plan.ends.push({ id, x: axis, y: r.y });
    return r.y + 20;
  };

  block(TRIGGER, mid, 0, BLOCK);
  const trunk = run("before", mid, TRIGGER, (to) => `M${mid} ${BLOCK}V${to}`, BLOCK + GAP, BLOCK);
  const fork = trunk.y;
  plan.links.push({
    from: trunk.last,
    to: FORK,
    d: trunk.d(fork),
    plus: { arm: "before", at: trunk.at, x: mid, y: (trunk.top + fork) / 2 },
  });
  block(FORK, mid, fork, BLOCK);
  const under = fork + BLOCK;

  if (column) {
    // "Yes" goes straight on, "No" runs down the left side and comes in below.
    plan.labels.push({ arm: "yes", x: mid + 20, y: under + 14 });
    const yes = run("yes", mid, FORK, (to) => `M${mid} ${under}V${to}`, under + 96, under + 32);
    const turn = close("yes", mid, yes) + 44;
    plan.labels.push({ arm: "no", x: mid + 20, y: turn - 30 });
    const side = fork + BLOCK / 2;
    const no = run(
      "no",
      mid,
      FORK,
      (to) =>
        `M34 ${side}H${10 + R}Q10 ${side} 10 ${side + R}V${turn - R}Q10 ${turn} ${10 + R} ${turn}H${mid - R}Q${mid} ${turn} ${mid} ${turn + R}V${to}`,
      turn + 76,
      turn + 14,
    );
    plan.height = close("no", mid, no);
    return plan;
  }

  const turn = under + 48;
  const arms = (["yes", "no"] as const).map((arm) => {
    const axis = arm === "yes" ? ARM : 3 * ARM;
    const way = arm === "yes" ? -1 : 1;
    plan.labels.push({ arm, x: mid + way * (ARM / 2), y: turn - 32 });
    const r = run(
      arm,
      axis,
      FORK,
      (to) =>
        `M${mid} ${under}V${turn - R}Q${mid} ${turn} ${mid + way * R} ${turn}H${axis - way * R}Q${axis} ${turn} ${axis} ${turn + R}V${to}`,
      turn + 78,
      turn + 12,
    );
    return close(arm, axis, r);
  });
  plan.height = Math.max(...arms);
  return plan;
};

export const fork = (rule: Rule, growing: Growing) => arrange(rule, growing, false);
export const column = (rule: Rule, growing: Growing) => arrange(rule, growing, true);
