/** The lamp shop whose post the whole page answers, and the rules of its little inbox. */

export type Who = "you" | "mate";
export type Facts = { first: string; item: string; country: string; post: string; days: string };

export const MATE = "Yusra";

export type Shortcut = { code: string; label: string; text: string };

export const SHORTCUTS: Shortcut[] = [
  {
    code: "/back",
    label: "Returns",
    text: "Hello {first}, of course. Bring the {item} back within 30 days with the receipt and we refund you in full. An open box is fine.",
  },
  {
    code: "/post",
    label: "Posting",
    text: "Hello {first}, yes, we do. Posting the {item} to {country} costs {post} and takes {days} days.",
  },
  {
    code: "/open",
    label: "Opening hours",
    text: "Hello {first}, we are open Tuesday to Saturday, 10:00 to 18:00. On Sunday and Monday we are closed.",
  },
  {
    code: "/dent",
    label: "Damaged",
    text: "Hello {first}, I am sorry about the {item}. Send me one picture and a new part goes out this week.",
  },
];

/** Splits a saved reply into plain and filled-in pieces. */
export function pieces(text: string, facts: Facts) {
  let at = 0;
  return text.split(/(\{\w+\})/).map((part) => {
    const key = part.match(/^\{(\w+)\}$/)?.[1] as keyof Facts | undefined;
    const piece = { at, text: key ? facts[key] : part, filled: Boolean(key) };
    at += part.length || 0.5;
    return piece;
  });
}

export const fill = (text: string, facts: Facts) =>
  pieces(text, facts)
    .map((p) => p.text)
    .join("");

export type Conversation = {
  id: string;
  name: string;
  subject: string;
  text: string;
  time: string;
  facts: Facts;
  owner: Who | null;
  state: "new" | "answered" | "snoozed" | "stamped" | "gone";
  /** It was open when it was stamped, so it stays open while it folds. */
  tall: boolean;
  /** The colleague solves it after answering, instead of waiting for the customer. */
  short: boolean;
  draft: string;
  reply: { by: Who; text: string } | null;
  mateSays: string;
};

const blank = {
  owner: null,
  state: "new",
  tall: false,
  short: false,
  draft: "",
  reply: null,
} as const;

export const CONVERSATIONS: Conversation[] = [
  {
    ...blank,
    id: "caoimhe",
    name: "Caoimhe Walsh",
    subject: "Can I bring the green lamp back?",
    text: "I bought the green desk lamp on Saturday and it is too tall for my shelf. The box is open, but I have not used it. Can I bring it back?",
    time: "8:58",
    owner: "you",
    facts: {
      first: "Caoimhe",
      item: "green desk lamp",
      country: "Ireland",
      post: "£14",
      days: "three to five",
    },
    mateSays:
      "Hello Caoimhe, no problem at all. Bring it in with the receipt and we refund you in full.",
  },
  {
    ...blank,
    id: "nils",
    name: "Nils Aaltonen",
    subject: "Do you post to Finland?",
    text: "I am after the tall floor lamp in your window, the one with the linen shade. Do you post to Finland, and what does it cost?",
    time: "9:01",
    facts: {
      first: "Nils",
      item: "floor lamp",
      country: "Finland",
      post: "£18",
      days: "four to six",
    },
    mateSays:
      "Hello Nils, yes, we do. Posting the floor lamp to Finland costs £18. Shall I pack one?",
  },
  {
    ...blank,
    id: "temperance",
    name: "Temperance Osei",
    subject: "Are you open on Saturday?",
    text: "I would like to come and see the brass lamps this Saturday, around five. Will you still be open?",
    time: "9:04",
    owner: "mate",
    short: true,
    facts: {
      first: "Temperance",
      item: "brass lamp",
      country: "Scotland",
      post: "£6",
      days: "two",
    },
    mateSays:
      "Hello Temperance, yes, until six on Saturdays. The brass ones are at the back. See you then.",
  },
  {
    ...blank,
    id: "arash",
    name: "Arash Daneshvar",
    subject: "The shade came with a dent",
    text: "My parcel arrived this morning, thank you. The lamp is fine, but the shade has a dent the size of a coin. What do we do?",
    time: "9:07",
    facts: {
      first: "Arash",
      item: "dented shade",
      country: "Wales",
      post: "£6",
      days: "two",
    },
    mateSays:
      "Hello Arash, sorry about that. Send me one picture and a new shade goes out this week.",
  },
  {
    ...blank,
    id: "lucia",
    name: "Lucía Barrientos",
    subject: "Invoice for six wall lamps",
    text: "We bought six wall lamps for our restaurant last week. Could you send an invoice with the company name on it?",
    time: "9:11",
    facts: {
      first: "Lucía",
      item: "six wall lamps",
      country: "Spain",
      post: "£16",
      days: "four to six",
    },
    mateSays: "Hello Lucía, gladly. Send me the company name and address and you have it today.",
  },
];

export const SNOOZE = "14:00";
export const BEATS = 7;

export type Mate = { at: string | null; mode: "typing" | "sent" | "bump" | "idle"; beat: number };

export type Inbox = {
  list: Conversation[];
  open: string | null;
  mate: Mate;
  /** Conversations of yours the colleague has already walked past. */
  met: string[];
  /** How many more the colleague picks up without being asked. */
  picks: number;
  said: string;
};

export const START: Inbox = {
  list: CONVERSATIONS,
  open: "caoimhe",
  mate: { at: "temperance", mode: "typing", beat: 3 },
  met: [],
  picks: 1,
  said: "",
};

export type Act =
  | { type: "tick" }
  | { type: "open"; id: string }
  | { type: "assign"; id: string; to: Who | null }
  | { type: "draft"; id: string; text: string }
  | { type: "send"; id: string }
  | { type: "snooze"; id: string }
  | { type: "wake"; id: string }
  | { type: "solve"; id: string }
  | { type: "gone"; id: string }
  | { type: "reset" };

const idle: Mate = { at: null, mode: "idle", beat: 0 };

const change = (s: Inbox, id: string, to: Partial<Conversation>): Inbox => ({
  ...s,
  list: s.list.map((c) => (c.id === id ? { ...c, ...to } : c)),
});

const leave = (s: Inbox, id: string): Inbox => (s.mate.at === id ? { ...s, mate: idle } : s);

const nextFree = (s: Inbox, after: string) => {
  const from = s.list.findIndex((c) => c.id === after);
  return (
    [...s.list.slice(from + 1), ...s.list.slice(0, from)].find(
      (c) => c.state === "new" && c.owner !== "mate",
    )?.id ?? null
  );
};

/** Where the colleague goes next: what was handed over, a glance at yours, then a free one. */
function choose(s: Inbox): Inbox {
  const given = s.list.find((c) => c.owner === "mate" && c.state === "new");
  if (given) return { ...s, mate: { at: given.id, mode: "typing", beat: 0 } };
  if (!s.picks) return s;
  const yours = s.list.find((c) => c.id === s.open && c.state === "new" && !s.met.includes(c.id));
  if (yours)
    return { ...s, met: [...s.met, yours.id], mate: { at: yours.id, mode: "bump", beat: 0 } };
  const free = s.list.find((c) => c.state === "new" && !c.owner && c.id !== s.open);
  if (!free) return s;
  return {
    ...change(s, free.id, { owner: "mate" }),
    picks: s.picks - 1,
    mate: { at: free.id, mode: "typing", beat: 0 },
  };
}

function tick(s: Inbox): Inbox {
  const { at, mode, beat } = s.mate;
  const next = { ...s, mate: { ...s.mate, beat: beat + 1 } };
  if (mode === "idle") return beat < 1 ? next : choose(s);
  const c = s.list.find((x) => x.id === at);
  if (!c) return { ...s, mate: idle };
  if (mode === "bump") return beat < 2 ? next : choose({ ...s, mate: idle });
  if (mode === "typing") {
    if (beat < BEATS) return next;
    const reply = { by: "mate", text: c.mateSays } as const;
    return {
      ...change(s, c.id, { state: "answered", reply }),
      mate: { at, mode: "sent", beat: 0 },
    };
  }
  if (beat < 1) return next;
  if (!c.short || c.state !== "answered") return { ...s, mate: idle };
  return { ...change(s, c.id, { state: "stamped", tall: s.open === c.id }), mate: idle };
}

/** Nothing left for the colleague to do, so the clock can stop. */
export const resting = (s: Inbox) => s.mate.mode === "idle" && s.mate.beat > 0 && choose(s) === s;

export function inbox(s: Inbox, a: Act): Inbox {
  if (a.type === "tick") return tick(s);
  if (a.type === "reset") return { ...START, said: "All five conversations are back." };
  const c = s.list.find((x) => x.id === a.id);
  if (!c) return s;
  const who = c.name;
  switch (a.type) {
    case "open":
      return { ...s, open: s.open === a.id ? null : a.id };
    case "assign": {
      const next = change(s, a.id, { owner: a.to, short: a.to === "mate" });
      if (a.to === "mate") return { ...leave(next, a.id), said: `${who} is with ${MATE} now.` };
      return {
        ...leave(next, a.id),
        met: [...s.met, a.id],
        said: a.to ? `${who} is yours now.` : `Nobody has ${who} now.`,
      };
    }
    case "draft":
      return change(s, a.id, { draft: a.text, owner: "you" });
    case "send":
      return {
        ...change(s, a.id, {
          state: "answered",
          owner: "you",
          reply: { by: "you", text: c.draft.trim() },
          draft: "",
        }),
        said: `Your answer to ${who} is sent.`,
      };
    case "snooze":
      return {
        ...leave(change(s, a.id, { state: "snoozed" }), a.id),
        open: nextFree(s, a.id),
        said: `${who} comes back at ${SNOOZE}.`,
      };
    case "wake":
      return {
        ...change(s, a.id, { state: c.reply ? "answered" : "new" }),
        said: `${who} is back.`,
      };
    case "solve":
      return {
        ...leave(change(s, a.id, { state: "stamped", tall: s.open === a.id }), a.id),
        said: `${who} is solved.`,
      };
    case "gone": {
      const next = change(s, a.id, { state: "gone", tall: false });
      return s.open === a.id ? { ...next, open: nextFree(s, a.id) } : next;
    }
  }
}

/* ---------- the report ---------- */

/** One week of the shop: conversations by hour and minutes to the first answer. */
export const HOURS = [
  { hour: 8, count: 14, wait: 9, covered: 9 },
  { hour: 9, count: 22, wait: 11, covered: 11 },
  { hour: 10, count: 19, wait: 8, covered: 8 },
  { hour: 11, count: 16, wait: 10, covered: 10 },
  { hour: 12, count: 12, wait: 37, covered: 7 },
  { hour: 13, count: 15, wait: 41, covered: 9 },
  { hour: 14, count: 18, wait: 14, covered: 14 },
  { hour: 15, count: 13, wait: 9, covered: 9 },
  { hour: 16, count: 11, wait: 12, covered: 12 },
];

export const TOTAL = HOURS.reduce((n, h) => n + h.count, 0);

export const average = (key: "wait" | "covered") =>
  Math.round(HOURS.reduce((n, h) => n + h.count * h[key], 0) / TOTAL);

/* ---------- the price ---------- */

export const FULL = 8;
export const LATER = 6;
export const FIRST = 10;
export const monthly = (people: number) =>
  Math.min(people, FIRST) * FULL + Math.max(people - FIRST, 0) * LATER;
