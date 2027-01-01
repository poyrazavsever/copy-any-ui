export type Source = "anywhere" | "the website" | "the market stall";
export type Unit = "hours" | "days" | "weeks";
export type Step =
  | { id: string; kind: "write"; what: string; to: string; text: string }
  | { id: string; kind: "wait"; many: number; unit: Unit }
  | { id: string; kind: "pack"; what: string }
  | { id: string; kind: "mark"; as: string };
export type Kind = Step["kind"];
export type Test = { about: "amount" | "plants" | "new"; amount: number; plants: number };
/** The steps before the fork and the two arms behind it. */
export type Arm = "before" | "yes" | "no";
export type Rule = { source: Source; test: Test; arms: Record<Arm, Step[]> };
export type Order = {
  id: string;
  who: string;
  what: string;
  amount: number;
  plants: number;
  isNew: boolean;
  source: Exclude<Source, "anywhere">;
};
export type Run = { id: number; who: string; text: string; when: string };

export const TRIGGER = "trigger";
export const FORK = "fork";

export const words = {
  source: ["anywhere", "the website", "the market stall"] as Source[],
  write: ["a thank you", "a planting note", "a question", "a voucher"],
  to: ["the customer", "the packers"],
  unit: ["hours", "days", "weeks"] as Unit[],
  pack: ["a packet of seeds", "a small succulent", "a handwritten card"],
  mark: ["fragile", "a gift", "urgent"],
};

const texts: Record<string, string> = {
  "a thank you":
    "Thank you for the big order. We packed it ourselves this morning, and it travels upright.",
  "a planting note": "Give it a day in its pot before you move it, and one good glass of water.",
  "a question": "Your plant is with you for two days now. How does it look?",
  "a voucher": "Here are €5 for your next plant.",
};
export const textFor = (what: string) => texts[what] ?? "";

export const fresh = (kind: Kind, id: string): Step => {
  if (kind === "write")
    return {
      id,
      kind,
      what: "a planting note",
      to: "the customer",
      text: textFor("a planting note"),
    };
  if (kind === "wait") return { id, kind, many: 1, unit: "days" };
  if (kind === "pack") return { id, kind, what: "a handwritten card" };
  return { id, kind, as: "fragile" };
};

export const firstRule: Rule = {
  source: "anywhere",
  test: { about: "amount", amount: 80, plants: 3 },
  arms: {
    before: [],
    yes: [
      {
        id: "s1",
        kind: "write",
        what: "a thank you",
        to: "the customer",
        text: textFor("a thank you"),
      },
      { id: "s2", kind: "pack", what: "a packet of seeds" },
    ],
    no: [
      { id: "s3", kind: "wait", many: 2, unit: "days" },
      {
        id: "s4",
        kind: "write",
        what: "a question",
        to: "the customer",
        text: textFor("a question"),
      },
    ],
  },
};

export const orders: Order[] = [
  {
    id: "2041",
    who: "Yusra",
    what: "two monsteras and a pot",
    amount: 112,
    plants: 2,
    isNew: false,
    source: "the website",
  },
  {
    id: "2042",
    who: "Anselm",
    what: "one fern",
    amount: 24,
    plants: 1,
    isNew: true,
    source: "the website",
  },
  {
    id: "2043",
    who: "Mirela",
    what: "five pots of herbs",
    amount: 46,
    plants: 5,
    isNew: false,
    source: "the market stall",
  },
];

export const firstRuns: Run[] = [
  { id: 3, who: "Joost, €95", text: "Thank you written, seeds packed", when: "11:20" },
  { id: 2, who: "Nadja, €31", text: "Waited 2 days, question written", when: "09:05" },
  { id: 1, who: "Tarik, €140", text: "Thank you written, seeds packed", when: "Yesterday" },
];

const units = (n: number, unit: Unit) => `${n} ${n === 1 ? unit.slice(0, -1) : unit}`;
const bare = (what: string) => what.replace(/^an? (packet of |small |handwritten )?/, "");

/** The step as the sentence that stands on its block. */
export const sentence = (x: Step) => {
  if (x.kind === "write") return `Write ${x.what} to ${x.to}`;
  if (x.kind === "wait") return `Wait ${units(x.many, x.unit)}`;
  if (x.kind === "pack") return `Put ${x.what} in the parcel`;
  return `Mark the parcel as ${x.as}`;
};
/** The same step after it ran, for the log. */
const done = (x: Step) => {
  if (x.kind === "write") return `${bare(x.what)} written`;
  if (x.kind === "wait") return `waited ${units(x.many, x.unit)}`;
  if (x.kind === "pack") return `${bare(x.what)} packed`;
  return `marked as ${x.as}`;
};

export const triggerSentence = (source: Source) =>
  source === "anywhere" ? "When an order comes in" : `When an order comes in from ${source}`;
export const testSentence = (t: Test) =>
  t.about === "amount"
    ? `If it is over €${t.amount}`
    : t.about === "plants"
      ? `If it has more than ${t.plants} ${t.plants === 1 ? "plant" : "plants"}`
      : "If the customer is new";

const passes = (t: Test, o: Order) =>
  t.about === "amount" ? o.amount > t.amount : t.about === "plants" ? o.plants > t.plants : o.isNew;

/** What the rule does with an order: the way through the steps and one line for the log. */
export const follow = (rule: Rule, o: Order) => {
  if (rule.source !== "anywhere" && rule.source !== o.source)
    return { way: [], text: `Not started, it came from ${o.source}` };
  const arm: Arm = passes(rule.test, o) ? "yes" : "no";
  const steps = [...rule.arms.before, ...rule.arms[arm]];
  const text = steps.map(done).join(", ") || "Nothing to do";
  return {
    way: [
      TRIGGER,
      ...rule.arms.before.map((x) => x.id),
      FORK,
      ...rule.arms[arm].map((x) => x.id),
      `end-${arm}`,
    ],
    text: text[0].toUpperCase() + text.slice(1),
  };
};
