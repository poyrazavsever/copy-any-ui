export type PersonId = "noor" | "callum" | "yuki" | "beatriz" | "olu" | "signe";
export type ReactionId = "yes" | "love" | "seen" | "done";

export type Person = { name: string; job: string; tone: string };

export type Message = {
  id: string;
  who: PersonId;
  day: string;
  time: string;
  text: string;
  reactions?: Partial<Record<ReactionId, PersonId[]>>;
  replies?: Message[];
  drawing?: boolean;
  file?: { name: string; size: string };
};

export type Decision = { message: string; sentence: string };

export type Channel = {
  id: string;
  about: string;
  messages: Message[];
  /** Id of the first message you have not read. */
  unread?: string;
  decided: Decision[];
};

export const ME: PersonId = "signe";

export const PEOPLE: Record<PersonId, Person> = {
  noor: { name: "Noor Haddad", job: "Set design", tone: "var(--tone-1)" },
  callum: { name: "Callum Reyes", job: "Carpentry", tone: "var(--tone-2)" },
  yuki: { name: "Yuki Arai", job: "Paint", tone: "var(--tone-3)" },
  beatriz: {
    name: "Beatriz Lemos",
    job: "Stage manager",
    tone: "var(--tone-4)",
  },
  olu: { name: "Olu Adeyemi", job: "Lights", tone: "var(--tone-5)" },
  signe: { name: "Signe Dahl", job: "Props", tone: "var(--tone-6)" },
};

export const REACTIONS: Record<ReactionId, string> = {
  yes: "Yes",
  love: "Love it",
  seen: "Seen",
  done: "Done",
};

const MON = "Monday 1 March";
const TUE = "Tuesday 2 March";

export const CHANNELS: Channel[] = [
  {
    id: "set",
    about: "The wall, the stair, the floor",
    unread: "s6",
    decided: [{ message: "s5", sentence: "Get-in is Wednesday 10 March at 8:00." }],
    messages: [
      {
        id: "s1",
        who: "noor",
        day: MON,
        time: "9:12",
        text: "The director wants the harbour wall higher. I have taken it from 3.6 to 4.2 metres.",
      },
      {
        id: "s2",
        who: "callum",
        day: MON,
        time: "9:20",
        text: "4.2 will not go through the dock door in one piece. The door is 3.9 high.",
      },
      {
        id: "s3",
        who: "callum",
        day: MON,
        time: "9:21",
        text: "We can split it at 2.4 and hide the joint behind the shelf.",
        reactions: { yes: ["noor", "beatriz"] },
      },
      {
        id: "s4",
        who: "noor",
        day: MON,
        time: "10:05",
        text: "That works. New drawing, with the joint where you want it.",
        drawing: true,
        reactions: { love: ["yuki", "signe"], seen: ["callum"] },
        replies: [
          {
            id: "s4a",
            who: "yuki",
            day: MON,
            time: "10:18",
            text: "Do I paint across the joint or mask it?",
          },
          {
            id: "s4b",
            who: "callum",
            day: MON,
            time: "10:31",
            text: "Mask it. We bolt the wall together on the 10th and you close the line on stage.",
            reactions: { yes: ["yuki"] },
          },
          {
            id: "s4c",
            who: "noor",
            day: MON,
            time: "10:40",
            text: "I will leave you a litre of the blue for that.",
          },
        ],
      },
      {
        id: "s5",
        who: "beatriz",
        day: TUE,
        time: "8:40",
        text: "Dock times are in. Get-in is Wednesday 10 March at 8:00. The dock is ours until noon.",
        reactions: { seen: ["noor", "callum", "yuki", "olu"] },
      },
      {
        id: "s6",
        who: "callum",
        day: TUE,
        time: "9:31",
        text: "Cut list for the wall is done. Can somebody check the stair? It eats 11 sheets.",
        file: { name: "Cut list, harbour wall.pdf", size: "4 pages, 380 KB" },
      },
      {
        id: "s7",
        who: "olu",
        day: TUE,
        time: "9:44",
        text: "@Signe does the round window open? I need 40 centimetres behind it for a lamp.",
      },
    ],
  },
  {
    id: "lights",
    about: "Rig, cues, lamps in the set",
    unread: "l4",
    decided: [{ message: "l2", sentence: "The moon stays cold, everything else is warm." }],
    messages: [
      {
        id: "l1",
        who: "olu",
        day: MON,
        time: "11:02",
        text: "I counted 42 lamps for the rig. We own 36, so six are on hire from the 9th.",
      },
      {
        id: "l2",
        who: "noor",
        day: MON,
        time: "11:20",
        text: "One thing to hold on to. The moon stays cold, everything else is warm.",
        reactions: { love: ["olu"] },
      },
      {
        id: "l3",
        who: "olu",
        day: MON,
        time: "11:24",
        text: "Good rule. Then the window lamp is the only blue one in the show.",
        replies: [
          {
            id: "l3a",
            who: "yuki",
            day: MON,
            time: "11:50",
            text: "Tell me which blue. I will mix the glass paint to it.",
          },
        ],
      },
      {
        id: "l4",
        who: "beatriz",
        day: TUE,
        time: "8:15",
        text: "Focus session is Thursday 11 March, 14:00 to 18:00. Nobody on the floor without a helmet, please.",
      },
    ],
  },
  {
    id: "props",
    about: "Everything hands touch",
    decided: [],
    messages: [
      {
        id: "p1",
        who: "signe",
        day: MON,
        time: "13:10",
        text: "The ledger for act two is bound. 120 blank pages, so he can write in it every night.",
        reactions: { love: ["beatriz", "noor"] },
      },
      {
        id: "p2",
        who: "beatriz",
        day: MON,
        time: "13:32",
        text: "Lovely. He throws it in scene five, will it survive 24 shows?",
      },
      {
        id: "p3",
        who: "signe",
        day: MON,
        time: "13:40",
        text: "No. I am making two, and a light one for the throw.",
        reactions: { yes: ["beatriz"] },
      },
      {
        id: "p4",
        who: "callum",
        day: TUE,
        time: "8:05",
        text: "There is an old brass bell in the wood store. Anybody against putting it by the door?",
      },
    ],
  },
  {
    id: "tour",
    about: "Van, ramps, other stages",
    decided: [{ message: "t2", sentence: "Nothing longer than 4.1 metres goes on tour." }],
    messages: [
      {
        id: "t1",
        who: "beatriz",
        day: MON,
        time: "15:00",
        text: "Three other stages have said yes for April. The smallest is 7 metres wide.",
      },
      {
        id: "t2",
        who: "callum",
        day: MON,
        time: "15:12",
        text: "The van is 4.3 inside. Nothing longer than 4.1 metres goes on tour.",
        reactions: { seen: ["noor", "signe"] },
      },
      {
        id: "t3",
        who: "noor",
        day: MON,
        time: "15:30",
        text: "Then the floor comes in three strips. I will draw the joints this week.",
      },
    ],
  },
];

/** A message in the pieces that can be decided on. */
export const sentencesOf = (text: string) => text.split(/(?<=[.?!])\s+/);
export const firstName = (id: PersonId) => PEOPLE[id].name.split(" ")[0];
