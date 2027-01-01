import { PIECES, type PieceId, pounds } from "./data";

/** What can stand under a sentence. Each kind has its own component. */
export type Show =
  | { kind: "row"; pieces: PieceId[] }
  | { kind: "compare"; pieces: [PieceId, PieceId] }
  | { kind: "fit"; piece: PieceId }
  | { kind: "table"; chair: PieceId }
  | { kind: "delivery" }
  | { kind: "steps"; steps: { title: string; text: string }[] }
  | { kind: "nothing" };

export type Answer = { say: string; show: Show };

export const QUESTIONS = [
  "Which chairs are good to read in?",
  "Hoop or Burrow for a small room?",
  "Will the Loft fit beside my door?",
  "How many chairs go round my table?",
  "When could it be here?",
  "How do I clean a wool seat?",
];

const ids = Object.keys(PIECES) as PieceId[];

const compared = (a: PieceId, b: PieceId) => {
  const [small, large] =
    PIECES[a].width <= PIECES[b].width ? [PIECES[a], PIECES[b]] : [PIECES[b], PIECES[a]];
  const saved = large.width - small.width;
  const price = large.price - small.price;
  const cost =
    price > 0
      ? ` and costs ${pounds(price)} less`
      : price < 0
        ? ` but costs ${pounds(-price)} more`
        : "";
  return saved
    ? `${small.name}. It is ${saved} cm narrower${cost}.`
    : `Either. Both are ${small.width} cm wide.`;
};

const scripted = (question: string): Answer => {
  const q = question.toLowerCase();
  const named = ids.filter((id) => q.includes(PIECES[id].name.toLowerCase()));

  if (/clean|wash|stain|spill|care/.test(q))
    return {
      say: "Gently, and soon. Wool forgives a spill that is blotted at once.",
      show: {
        kind: "steps",
        steps: [
          {
            title: "Blot",
            text: "Press a dry cloth on the spot. Do not rub.",
          },
          {
            title: "Dab",
            text: "Cool water and a drop of wool soap, from the edge to the middle.",
          },
          {
            title: "Wait",
            text: "Let it dry by itself, away from the radiator.",
          },
        ],
      },
    };
  if (named.length > 1)
    return {
      say: compared(named[0], named[1]),
      show: { kind: "compare", pieces: [named[0], named[1]] },
    };
  if (/when|deliver|arrive|be here|how long/.test(q))
    return {
      say: "From Thursday. We carry it to the room you want it in, for £45.",
      show: { kind: "delivery" },
    };
  if (/table|round|dinner|dining/.test(q))
    return {
      say: "One chair for every 60 cm of edge. Tell me how wide the table is.",
      show: { kind: "table", chair: "ladle" },
    };
  if (named.length || /fit|measure|space|wide|narrow/.test(q)) {
    const piece = named[0] ?? "loft";
    return {
      say: `${PIECES[piece].name} is ${PIECES[piece].width} cm wide. Set the width of your spot and look.`,
      show: { kind: "fit", piece },
    };
  }
  if (/stool|kitchen|counter|bar\b/.test(q))
    return {
      say: "For the kitchen there are three, and the stool is the quick one.",
      show: { kind: "row", pieces: ["notch", "ladle", "ferrow"] },
    };
  if (/chair|read|seat|sofa|sit/.test(q))
    return {
      say: "Four to sink into. Burrow turns to the window, Loft has room for a cup on its arm.",
      show: { kind: "row", pieces: ["hoop", "burrow", "cobble", "loft"] },
    };
  return {
    say: "I do not know that one yet. Ask me about chairs, sizes, tables, delivery or care.",
    show: { kind: "nothing" },
  };
};

/**
 * The one place to connect a real model. Send `question` to your server, let
 * the model answer in the shape of `Answer`, and pass `signal` on so that the
 * stop button ends the request. Until then the answers are fixed.
 */
export async function ask(question: string, signal: AbortSignal): Promise<Answer> {
  await new Promise((done) => setTimeout(done, 420));
  signal.throwIfAborted();
  return scripted(question);
}

export const scriptedAnswer = scripted;
