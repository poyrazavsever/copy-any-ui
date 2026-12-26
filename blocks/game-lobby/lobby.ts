/* Everything the lobby knows, in one place. Connect your own server by sending these actions. */
import { type AnimalId, animalIds } from "./animals";

export type Player = { name: string; animal: AnimalId; ready: boolean; aboard: boolean };
export type Message = { id: number; name: string; text: string };
export type ModeId = "hide" | "soup" | "lantern";
export type MapId = "harbour" | "orchard" | "rooftops";
export type Rules = { mode: ModeId; rounds: number; map: MapId };
export type Lobby = {
  code: string;
  /** Eight seats in the order of the poles. You sit on the first one. */
  seats: (Player | null)[];
  rules: Rules;
  messages: Message[];
  phase: "wait" | "count" | "go" | "round";
  count: number;
};

export const ME = 0;
export const FEWEST = 2;
export const animalNames: Record<AnimalId, string> = {
  hare: "Hare",
  heron: "Heron",
  pig: "Pig",
  snail: "Snail",
  goat: "Goat",
  whale: "Whale",
  tortoise: "Tortoise",
  hedgehog: "Hedgehog",
};
export const modes: { id: ModeId; name: string; how: string; minutes: number }[] = [
  {
    id: "hide",
    name: "Hide and honk",
    how: "One seeks. The rest must honk now and then.",
    minutes: 4,
  },
  {
    id: "soup",
    name: "Soup run",
    how: "Carry a full bowl home. Arrive with the most soup.",
    minutes: 3,
  },
  {
    id: "lantern",
    name: "Last lantern",
    how: "Keep yours lit and blow at all the others.",
    minutes: 5,
  },
];
export const maps: { id: MapId; name: string; at: string }[] = [
  { id: "harbour", name: "Harbour", at: "in the harbour" },
  { id: "orchard", name: "Orchard", at: "in the orchard" },
  { id: "rooftops", name: "Rooftops", at: "on the rooftops" },
];
export const phrases = ["Hello!", "Two minutes, tea", "Come on, hop on", "Best of luck"];
export const ROUNDS = [1, 9] as const;

const player = (name: string, animal: AnimalId, ready: boolean): Player => ({
  name,
  animal,
  ready,
  aboard: true,
});

export const first: Lobby = {
  code: "PLUM-47",
  seats: [
    player("You", "hare", false),
    player("Odette", "whale", true),
    null,
    player("Bram", "pig", true),
    null,
    player("Suki", "heron", false),
    null,
    player("Theo", "tortoise", true),
  ],
  rules: { mode: "hide", rounds: 5, map: "harbour" },
  messages: [
    { id: 1, name: "Odette", text: "I call the whale. Always." },
    { id: 2, name: "Bram", text: "Best of luck" },
  ],
  phase: "wait",
  count: 0,
};

export type Action =
  | { type: "join"; seat: number; name: string; animal: AnimalId }
  | { type: "aboard"; seat: number }
  | { type: "leave"; seat: number }
  | { type: "animal"; seat: number; animal: AnimalId }
  | { type: "ready"; seat: number; ready: boolean }
  | { type: "rules"; change: Partial<Rules> }
  | { type: "say"; name: string; text: string }
  | { type: "tick" }
  | { type: "round" }
  | { type: "back" };

export const taken = (l: Lobby, animal: AnimalId) => l.seats.find((p) => p?.animal === animal);
export const freeAnimal = (l: Lobby) => animalIds.find((a) => !taken(l, a));
export const aboard = (l: Lobby) => l.seats.filter((p): p is Player => p?.aboard === true);
export const length = (r: Rules) => r.rounds * (modes.find((m) => m.id === r.mode)?.minutes ?? 0);

/** A countdown runs only while everybody who is in the room sits on the ride and is ready. */
function check(l: Lobby): Lobby {
  if (l.phase === "go" || l.phase === "round") return l;
  const all = l.seats.filter((p): p is Player => p !== null);
  const set = all.length >= FEWEST && all.every((p) => p.ready && p.aboard);
  if (set && l.phase === "wait") return { ...l, phase: "count", count: 5 };
  if (!set && l.phase === "count") return { ...l, phase: "wait", count: 0 };
  return l;
}

export function reduce(l: Lobby, a: Action): Lobby {
  const seat = (i: number, change: Partial<Player> | null) =>
    l.seats.map((p, n) => (n !== i ? p : change && p ? { ...p, ...change } : change ? p : null));
  const open = l.phase === "wait" || l.phase === "count";
  switch (a.type) {
    case "join":
      if (!open || l.seats[a.seat] || taken(l, a.animal)) return l;
      return check({
        ...l,
        seats: l.seats.map((p, i) =>
          i === a.seat ? { name: a.name, animal: a.animal, ready: false, aboard: false } : p,
        ),
      });
    case "aboard":
      return check({ ...l, seats: seat(a.seat, { aboard: true }) });
    case "leave":
      return check({ ...l, seats: seat(a.seat, null) });
    case "animal":
      return !open || taken(l, a.animal) ? l : { ...l, seats: seat(a.seat, { animal: a.animal }) };
    case "ready":
      return open ? check({ ...l, seats: seat(a.seat, { ready: a.ready }) }) : l;
    case "rules":
      return open ? { ...l, rules: { ...l.rules, ...a.change } } : l;
    case "say": {
      const id = (l.messages.at(-1)?.id ?? 0) + 1;
      return { ...l, messages: [...l.messages, { id, name: a.name, text: a.text }].slice(-30) };
    }
    case "tick":
      if (l.phase !== "count") return l;
      return l.count > 1 ? { ...l, count: l.count - 1 } : { ...l, phase: "go", count: 0 };
    case "round":
      return l.phase === "go" ? { ...l, phase: "round" } : l;
    case "back":
      return { ...l, phase: "wait", seats: l.seats.map((p) => p && { ...p, ready: false }) };
  }
}
