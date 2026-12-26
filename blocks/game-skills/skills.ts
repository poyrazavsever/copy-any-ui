/*
 * Everything a game needs to know about the tree. Change the list and the tree on the wall follows:
 * a skill hangs at column x and wire y, and its shoot starts at the skill it needs.
 */

export type BranchId = "root" | "blade" | "weather";
export type StatId = "health" | "armour" | "damage" | "water";

export type Skill = {
  id: string;
  branch: BranchId;
  name: string;
  /** What it does, in one sentence. */
  effect: string;
  cost: 1 | 2 | 3;
  needs: string | null;
  gives?: Partial<Record<StatId, number>>;
  /** Column from -3 (left) to 3, wire from 0 (lowest) to 4. */
  x: number;
  y: number;
  /** Where the name goes, so that no shoot runs through it. */
  label: "right" | "below" | "corner";
};

export const POINTS = 12;

export const branches: { id: BranchId; name: string }[] = [
  { id: "root", name: "Root" },
  { id: "blade", name: "Blade" },
  { id: "weather", name: "Weather" },
];

export const stats: { id: StatId; name: string; base: number }[] = [
  { id: "health", name: "Health", base: 80 },
  { id: "armour", name: "Armour", base: 0 },
  { id: "damage", name: "Damage", base: 12 },
  { id: "water", name: "Water", base: 40 },
];

const skill = (
  id: string,
  branch: BranchId,
  [x, y]: [number, number],
  label: Skill["label"],
  needs: string | null,
  cost: Skill["cost"],
  name: string,
  effect: string,
  gives?: Skill["gives"],
): Skill => ({ id, branch, x, y, label, needs, cost, name, effect, gives });

export const skills: Skill[] = [
  skill(
    "taproot",
    "root",
    [-1.5, 0],
    "below",
    null,
    1,
    "Taproot",
    "You start every day with 20 more health.",
    { health: 20 },
  ),
  skill(
    "bark",
    "root",
    [-3, 1],
    "right",
    "taproot",
    1,
    "Bark",
    "Every hit you take is 4 points softer.",
    { armour: 4 },
  ),
  skill(
    "compost",
    "root",
    [-3, 2],
    "right",
    "bark",
    2,
    "Compost",
    "Each pest you beat gives back 6 health.",
  ),
  skill(
    "oak",
    "root",
    [-3, 3],
    "right",
    "compost",
    3,
    "Oak",
    "Nothing can knock you over any more.",
    { health: 40, armour: 6 },
  ),
  skill("sap", "root", [-1, 1], "below", null, 1, "Sap", "Stand still and heal 2 health a second."),
  skill(
    "thorns",
    "root",
    [-2, 2],
    "right",
    "sap",
    2,
    "Thorns",
    "Whoever hits you takes 8 damage in return.",
  ),
  skill(
    "regrow",
    "root",
    [-2, 3],
    "right",
    "thorns",
    3,
    "Regrow",
    "Once a day you fall and get up again with 30 health.",
  ),

  skill("hoe", "blade", [0, 2], "corner", null, 1, "Hoe", "Your hoe hits 4 points harder.", {
    damage: 4,
  }),
  skill("handle", "blade", [0, 3], "right", "hoe", 1, "Reach", "Hit pests from two steps away."),
  skill(
    "harvest",
    "blade",
    [0, 4],
    "right",
    "handle",
    3,
    "Harvest",
    "Every fifth swing goes all the way round for double damage.",
  ),
  skill("snip", "blade", [-1, 3], "right", "hoe", 1, "Snip", "You swing a fifth faster."),
  skill(
    "twice",
    "blade",
    [-1, 4],
    "right",
    "snip",
    2,
    "Echo",
    "A second cut follows every first one for half the damage.",
  ),
  skill("spade", "blade", [1, 3], "right", "hoe", 1, "Spade", "A heavier swing, 6 points harder.", {
    damage: 6,
  }),
  skill(
    "dig",
    "blade",
    [1, 4],
    "right",
    "spade",
    2,
    "Dig",
    "Your swing stuns a pest for one second.",
    { damage: 8 },
  ),

  skill("dew", "weather", [1.5, 0], "below", null, 1, "Dew", "Carry 15 more water.", { water: 15 }),
  skill(
    "wind",
    "weather",
    [3, 1],
    "right",
    "dew",
    1,
    "Tailwind",
    "Walk 15 percent faster on any path.",
  ),
  skill(
    "hail",
    "weather",
    [3, 2],
    "right",
    "wind",
    2,
    "Hail",
    "A short shower, 5 damage to everything in it. Uses 12 water.",
  ),
  skill(
    "summer",
    "weather",
    [3, 3],
    "right",
    "hail",
    3,
    "Summer",
    "All the weather you make lasts twice as long.",
    { water: 40 },
  ),
  skill(
    "drizzle",
    "weather",
    [1, 1],
    "below",
    null,
    1,
    "Drizzle",
    "Wet pests move a third slower. Uses 10 water.",
  ),
  skill(
    "fog",
    "weather",
    [2, 2],
    "right",
    "drizzle",
    2,
    "Fog",
    "Nothing sees you for 4 seconds. Uses 15 water.",
  ),
  skill(
    "thunder",
    "weather",
    [2, 3],
    "right",
    "fog",
    3,
    "Thunder",
    "Strikes the three nearest pests for 40. Uses 35 water.",
  ),
];

export const byId = Object.fromEntries(skills.map((k) => [k.id, k])) as Record<string, Skill>;

export type Build = string[];

/** The two builds a new player finds. Nine points are spent in the first, eleven in the second. */
export const starters: [Build, Build] = [
  ["taproot", "bark", "sap", "hoe", "handle", "snip", "dew", "wind", "drizzle"],
  ["dew", "wind", "drizzle", "fog", "thunder", "hoe", "spade", "taproot"],
];

export const spent = (b: Build) => b.reduce((n, id) => n + byId[id].cost, 0);
export const left = (b: Build) => POINTS - spent(b);

/** The skill and everything below it that has not grown yet, lowest first. */
export function pathTo(b: Build, id: string): Build {
  const path: Build = [];
  for (let k: Skill | null = byId[id]; k && !b.includes(k.id); k = k.needs ? byId[k.needs] : null)
    path.unshift(k.id);
  return path;
}

export const canGrow = (b: Build, id: string) => {
  const path = pathTo(b, id);
  return path.length > 0 && spent(path) <= left(b);
};

export const grow = (b: Build, id: string): Build =>
  canGrow(b, id) ? [...b, ...pathTo(b, id)] : b;

/** Everything that falls when this one is cut: the skill and all that grew on top of it. */
export function cutFrom(b: Build, id: string): Build {
  const cut = b.includes(id) ? [id] : [];
  for (const c of cut) cut.push(...b.filter((o) => byId[o].needs === c));
  return cut;
}

export const prune = (b: Build, id: string): Build => {
  const cut = cutFrom(b, id);
  return b.filter((o) => !cut.includes(o));
};

export const total = (b: Build, stat: StatId) =>
  b.reduce(
    (n, id) => n + (byId[id].gives?.[stat] ?? 0),
    stats.find((o) => o.id === stat)?.base ?? 0,
  );

/** A saved build can be old or damaged: keep only what still makes sense. */
export function repair(saved: unknown): Build | null {
  if (!Array.isArray(saved)) return null;
  let b: Build = [];
  for (const id of saved)
    if (
      typeof id === "string" &&
      byId[id] &&
      (byId[id].needs === null || b.includes(byId[id].needs))
    )
      if (!b.includes(id) && byId[id].cost <= left(b)) b = [...b, id];
  return b;
}
