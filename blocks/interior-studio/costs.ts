export const LEVELS = [
  { name: "Refresh", metre: 260, text: "Paint, light, curtains and loose furniture" },
  { name: "Refit", metre: 720, text: "New floor, fitted cupboards and all of the above" },
  { name: "Rebuild", metre: 1480, text: "Walls, pipes and wiring moved, then everything else" },
];

/** Our own work: drawings, orders and being there. */
export const FEE_METRE = 90;
export const FEE_LEAST = 1800;

export const PARTS = [
  { share: 30, when: "when you say yes to the plan" },
  { share: 50, when: "when the orders go out" },
  { share: 20, when: "when the last lamp hangs" },
];

export const euros = (v: number) => `€${v.toLocaleString("en-GB")}`;

export function guide(metres: number, level: number) {
  const work = metres * LEVELS[level].metre;
  const fee = Math.max(FEE_LEAST, metres * FEE_METRE);
  const total = work + fee;
  const first = Math.round((total * PARTS[0].share) / 100);
  const second = Math.round((total * PARTS[1].share) / 100);
  return { work, fee, total, parts: [first, second, total - first - second] };
}
