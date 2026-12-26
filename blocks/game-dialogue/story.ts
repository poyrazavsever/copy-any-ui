/*
 * One night at the ferry. The whole scene lives here: change the words, the order and the gestures
 * without touching the puppets. A gesture in braces starts with the word after it: "{nod}Yes." is
 * played by the speaker, "{fox:laugh}" or "{heron:turn}" by the one named.
 */
import type { Gesture } from "./gestures";
import type { Who } from "./rig";

export type Tone = "Kind" | "Wry" | "Blunt" | "Honest" | "Curious";
export type Fact = "sail";
export type EndingId = "mended" | "button" | "swim";

export interface Choice {
  text: string;
  tone: Tone;
  to: string;
  /** Closed until the player has learned this. */
  needs?: Fact;
  hint?: string;
  /** Gone once the player has learned this. */
  until?: Fact;
}

export interface Beat {
  who: Who;
  text: string;
  learn?: Fact;
  choices?: Choice[];
  next?: string;
  end?: EndingId;
}

export const cast: Record<Who, { name: string; job: string }> = {
  heron: { name: "Halloran", job: "ferryman" },
  fox: { name: "Pinnie", job: "tailor" },
};

const ask: Choice[] = [
  {
    text: "{show}I have needle and thread. {heron:lean}Give me the sail.",
    tone: "Kind",
    to: "mend",
    needs: "sail",
    hint: "Find out why the boats stopped",
  },
  { text: "{point}Take my silver button and row me.", tone: "Blunt", to: "row" },
];
const why: Choice = {
  text: "{think}Why did the boats stop?",
  tone: "Curious",
  to: "sail",
  until: "sail",
};

export const beats: Record<string, Beat> = {
  start: {
    who: "heron",
    text: "{nod}Last boat was an hour ago. {shrug}You may look at the river for free.",
    choices: [
      { text: "{lean}Your lantern was still lit. {bow}I hoped.", tone: "Kind", to: "hope" },
      { text: "{shrug}I have looked. {heron:laugh}It is wet.", tone: "Wry", to: "laugh" },
      { text: "{point}I can pay. {heron:turn}Name it.", tone: "Blunt", to: "price" },
    ],
  },
  hope: {
    who: "heron",
    text: "{lift}It is lit for the moths. {sad}They have nowhere else to be.",
    next: "why",
  },
  laugh: {
    who: "heron",
    text: "{laugh}Ha! Wet. {fox:laugh}Forty years, and nobody warned me.",
    next: "why",
  },
  price: {
    who: "heron",
    text: "{turn}Everyone can pay. {fox:startle}Put the purse away, it frightens the fish.",
    next: "why",
  },
  why: {
    who: "heron",
    text: "{face}So. {lean}What is worth crossing for at night?",
    choices: [
      { text: "{show}A wedding coat. {bow}It is due at sunrise.", tone: "Honest", to: "coat" },
      { text: "{turn}Tailor's business.", tone: "Blunt", to: "business" },
      why,
    ],
  },
  business: {
    who: "heron",
    text: "{turn}Then it can wait on tailor's time. {yawn}The boat sleeps.",
    choices: [
      {
        text: "{sad}It is a wedding coat. {heron:face}I was ashamed to be late.",
        tone: "Honest",
        to: "coat",
      },
      { text: "{point}Then I will swim.", tone: "Blunt", to: "dare" },
    ],
  },
  coat: {
    who: "heron",
    text: "{lean}A coat. With buttons and everything? {point}Show me a sleeve.",
    choices: [
      {
        text: "{show}Here. {heron:lean}Mind the left cuff, it is still thinking.",
        tone: "Wry",
        to: "sleeve",
      },
      why,
    ],
  },
  sleeve: {
    who: "heron",
    text: "{nod}Good stitches. Small ones. {sad}My mother sewed like that.",
    choices: [...ask, why],
  },
  sail: {
    who: "heron",
    learn: "sail",
    text: "{sail}The sail tore at noon. {fox:lean}I tied it with a sock. {turn}It is not a proud sight.",
    choices: [...ask, { text: "{point}Then I will swim.", tone: "Blunt", to: "dare" }],
  },
  dare: {
    who: "heron",
    text: "{startle}Foxes swim like furniture. {shrug}I have seen it.",
    choices: [...ask, { text: "{point}Watch me.", tone: "Blunt", to: "reeds" }],
  },
  mend: {
    who: "heron",
    text: "{startle}You would do that? {lean}At this hour?",
    next: "stitch",
  },
  stitch: {
    who: "fox",
    text: "{lean}Hold the lantern lower. {sew}There. And there.",
    next: "proud",
  },
  proud: {
    who: "heron",
    text: "{lift}Look at it. Better than new. {bow}Get in, tailor. No charge.",
    end: "mended",
  },
  row: {
    who: "heron",
    text: "{turn}A button is a button. {point}Sit still and do not hum.",
    end: "button",
  },
  reeds: {
    who: "heron",
    text: "{lift}Mind the reeds! {sad}I will keep the lantern lit anyway.",
    end: "swim",
  },
};

export const endings: Record<EndingId, { name: string; text: string }> = {
  mended: {
    name: "The mended sail",
    text: "The coat was on time. The ferry has run at night ever since, for moths and tailors.",
  },
  button: {
    name: "One silver button",
    text: "Nobody spoke and nobody hummed. The coat was on time, one button short.",
  },
  swim: {
    name: "The cold way over",
    text: "The coat arrived wet and so did you. All the way across, there was a light behind you.",
  },
};

export interface Word {
  text: string;
  cues: { who: Who; play: Gesture }[];
}

/** Splits a line into words and hangs each gesture on the word it starts with. */
export function read(line: string, speaker: Who): Word[] {
  return line.split(" ").map((raw) => {
    const cues: Word["cues"] = [];
    const text = raw.replace(/\{(?:(heron|fox):)?(\w+)\}/g, (_, who, play) => {
      cues.push({ who: (who as Who) ?? speaker, play: play as Gesture });
      return "";
    });
    return { text, cues };
  });
}

export const plain = (line: string) => line.replace(/\{[^}]*\}/g, "");
