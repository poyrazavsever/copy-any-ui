export const items = {
  lantern: {
    name: "Storm lantern",
    note: "Filled to the brim, and I have nothing to light it with. Somebody here must smoke.",
  },
  matches: {
    name: "Matches",
    note: "From the bar by the harbour. Dry, for once. I should not waste them.",
  },
  rope: {
    name: "Rope",
    note: "Nine metres, a little tarred. Long enough for the wall, if only it would hold on to something.",
  },
  compass: {
    name: "My mother’s compass",
    note: "It is off by six degrees and always was. She said you get used to it.",
  },
  "key-bow": {
    name: "Half a key",
    note: "The pretty half. It was in the sand under the jetty, so the rest cannot be far.",
  },
  feather: {
    name: "Jay feather",
    note: "Caught on the fence by the wood. The tip is still sharp enough to write with.",
  },
  hook: {
    name: "Iron hook",
    note: "Heavy, and rusty only on the outside. Useless without something to throw it by.",
  },
  pear: {
    name: "Pear",
    note: "Lunch. Not evidence. I keep telling myself that.",
  },
  ink: {
    name: "Ink",
    note: "Blue-black, two thirds full. The pencil is no good for letters, Ines cannot read it.",
  },
  "key-bit": {
    name: "The other half",
    note: "Teeth and all. A bit of wire would hold it for one turn, maybe two.",
  },
  "lantern-lit": {
    name: "Lit lantern",
    note: "There. You can see the whole stair now, and I rather wish you could not.",
    undo: "Blow it out",
    parts: ["lantern", "matches"],
  },
  grapple: {
    name: "Hook on a rope",
    note: "Three turns and a hitch. It took me two tries to land it on the gallery rail.",
    undo: "Untie it",
    parts: ["hook", "rope"],
  },
  quill: {
    name: "Pen and ink",
    note: "Scratchy, but it writes. Dear Ines, you were right about the light.",
    undo: "Put the feather away",
    parts: ["ink", "feather"],
  },
  key: {
    name: "Mended key",
    note: "Wound with the red wire from the fuse box. Turn it slowly, and to the left.",
    undo: "Take the wire off",
    parts: ["key-bow", "key-bit"],
  },
} as const satisfies Record<
  string,
  { name: string; note: string; undo?: string; parts?: readonly [string, string] }
>;

export type ItemId = keyof typeof items;
export type MadeId = "lantern-lit" | "grapple" | "quill" | "key";
export type Cell = ItemId | null;

export const made: MadeId[] = ["lantern-lit", "key", "grapple", "quill"];
export const art = (id: string) => `/blocks/game-backpack/${id}.webp`;

/** What two things make together, whichever one is dropped on the other. */
export function fit(a: ItemId, b: ItemId): MadeId | undefined {
  return made.find((id) => {
    const [x, y] = items[id].parts;
    return (x === a && y === b) || (x === b && y === a);
  });
}

export const start: Cell[] = [
  ...(["lantern", "rope", "compass", "matches"] as const),
  ...(["key-bow", "feather", "hook", "pear"] as const),
  ...(["ink", null, "key-bit", null] as const),
  ...([null, null, null, null] as const),
];
