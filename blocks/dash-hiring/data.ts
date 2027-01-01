export type Stage = "new" | "talk" | "trial" | "offer" | "no";
export type Person = {
  id: string;
  name: string;
  work: string;
  start: string;
  stage: Stage;
  answers: [string, string, string];
};
export type Note = { id: number; person: string; by: string; text: string };

export const JOB = "Workshop lead";
export const ME = "Ottilie";

export const STAGES: { id: Stage; label: string; next?: Stage; go?: string }[] = [
  { id: "new", label: "New", next: "talk", go: "Invite to a talk" },
  { id: "talk", label: "First talk", next: "trial", go: "Invite to a workshop day" },
  { id: "trial", label: "Workshop day", next: "offer", go: "Make an offer" },
  { id: "offer", label: "Offer" },
  { id: "no", label: "Said no" },
];

export const QUESTIONS = [
  "The brakes squeal again two days after our service. What do you do?",
  "How do you teach somebody to true a wheel?",
  "What would you change in our workshop first?",
];

export const people: Person[] = [
  {
    id: "lb",
    name: "Lucienne Barre",
    work: "Runs the evening shift at a repair co-op",
    start: "3 May",
    stage: "new",
    answers: [
      "Ask for the bike back the same day and ride it myself. Then pads, rotor and alignment, in that order, at no cost.",
      "With an old wheel nobody needs. Quarter turns only, and they say aloud what they expect before they turn.",
      "One board where every job has a name and a day. I counted three places for job cards on your photos.",
    ],
  },
  {
    id: "hq",
    name: "Hamid Qasemi",
    work: "Frame builder, teaches a brazing class",
    start: "17 May",
    stage: "new",
    answers: [
      "Say sorry first. Then clean the rotor, check the pads for oil and bed them in properly while the customer waits.",
      "I draw the wheel as a clock. Left spokes pull left, right spokes pull right. After that it is patience.",
      "The light over the truing stand. Good work needs to see a tenth of a millimetre.",
    ],
  },
  {
    id: "sp",
    name: "Saskia Pruitt",
    work: "Service desk and workshop, cargo bikes",
    start: "1 May",
    stage: "new",
    answers: [
      "Call before they call again. I would send a loan bike and look at the caliper bolts, they are often the reason.",
      "Side by side on two stands. I do one spoke, they do one spoke. It takes an afternoon.",
      "Parts for the ten most common jobs within reach, the rest in the back.",
    ],
  },
  {
    id: "ev",
    name: "Emeka Vance",
    work: "Race mechanic for a youth team",
    start: "1 June",
    stage: "new",
    answers: [
      "Check what we wrote down at the service. If nobody noted the pad, that is the first thing to mend.",
      "Start with the ear. A plucked spoke tells you if it is loose long before the gauge does.",
      "Ten quiet minutes at the end of the day to set up the first job of tomorrow.",
    ],
  },
  {
    id: "yo",
    name: "Yuki Oda",
    work: "Three years in e-bike service",
    start: "3 May",
    stage: "new",
    answers: [
      "Invite them in, listen to the noise together, and explain each step. New pads if there is any oil.",
      "A short film on the phone first, then one wheel together, then one alone, and I check it.",
      "A charging shelf for e-bike batteries, away from the bench and the door.",
    ],
  },
  {
    id: "gn",
    name: "Gideon Nkemelu",
    work: "Workshop lead in a hire fleet of 200 bikes",
    start: "10 May",
    stage: "talk",
    answers: [
      "Take it in at once and note it as our fault until we know better. Then look for the cause, not for the noise.",
      "I give them my worst wheel and an hour. We look at the result together and talk about one thing only.",
      "Fewer bikes on the floor. What is not being worked on today should hang on the wall.",
    ],
  },
  {
    id: "rt",
    name: "Runa Thorvald",
    work: "Wheel builder, own small workshop",
    start: "3 May",
    stage: "talk",
    answers: [
      "Ride it, hear it, then sand the pads and clean the rotor. If it comes back a third time I change both.",
      "Tension first, straightness second. Most people learn it the other way round and never get a round wheel.",
      "I would ask the two of you who work there. They know it better than a visitor.",
    ],
  },
  {
    id: "pc",
    name: "Paolo Cattaneo",
    work: "Mechanic and parts buyer",
    start: "24 May",
    stage: "talk",
    answers: [
      "Look at which pads we fitted. I have seen whole boxes that squeal, and then you must ring more than one person.",
      "On a front wheel without a disc. It is even on both sides and forgives a lot.",
      "The order list. One person orders, on one day, and nothing is bought twice.",
    ],
  },
  {
    id: "zm",
    name: "Zofia Maas",
    work: "Led a team of four in a city workshop",
    start: "3 May",
    stage: "trial",
    answers: [
      "I ring them, fetch the bike if they cannot come, and show them what it was. Then the team hears about it on Monday.",
      "By letting them fail a little. I stay close, keep my hands in my pockets and ask what they see.",
      "A fixed hour for walk-ins, so that the big repairs are not cut into pieces.",
    ],
  },
  {
    id: "cd",
    name: "Cormac Daly",
    work: "Touring bikes, twelve years at the bench",
    start: "1 May",
    stage: "trial",
    answers: [
      "Fix it while they have a coffee next door. It is mostly dirt on the rotor and takes twenty minutes.",
      "Slowly. One spoke, half a turn, look again. I made a small card with five rules for it.",
      "Your stands are too low. Backs matter, and it costs nothing to raise them.",
    ],
  },
  {
    id: "na",
    name: "Nilufar Azimova",
    work: "Workshop lead, family and cargo bikes",
    start: "17 May",
    stage: "offer",
    answers: [
      "Thank them for coming back to us. I check the whole brake again, and another pair of eyes checks me.",
      "With a wheel they will ride themselves. Nobody forgets that lesson.",
      "A short talk every morning, standing up. Who has what, and who needs a hand.",
    ],
  },
];

export const notes: Note[] = [
  {
    id: 1,
    person: "gn",
    by: "Bram",
    text: "Calm on the phone. Asked good questions about the team.",
  },
  { id: 2, person: "gn", by: "Ottilie", text: "Would like to see the workshop on a busy day." },
  { id: 3, person: "zm", by: "Bram", text: "Found the loose cone before I had said a word." },
  { id: 4, person: "cd", by: "Bram", text: "Lovely hands. Less keen on planning the week." },
  {
    id: 5,
    person: "na",
    by: "Ottilie",
    text: "Offer went out on Wednesday, answer by Friday 9 April.",
  },
  { id: 6, person: "rt", by: "Ottilie", text: "Wants four days a week. That would work for us." },
];

/** Free times for a talk in the week of 5 April 2027. */
export const DAYS = ["Tue 6 April", "Wed 7 April", "Thu 8 April"];
export const TIMES = ["9:30", "13:00", "16:30"];
export const slotId = (day: number, time: number) => `${day}-${time}`;
export const slotText = (slot: string) => `${DAYS[Number(slot[0])]}, ${TIMES[Number(slot[2])]}`;
export const booked: Record<string, string> = { "0-1": "rt", "1-0": "pc", "2-2": "zm" };

export const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .join("");
export const first = (name: string) => name.split(" ")[0];
export const byId = (all: Person[], id: string) => all.find((p) => p.id === id) ?? all[0];

export const noLetter = (p: Person) =>
  `Dear ${first(p.name)},

thank you for your answers and for the time you put into them. We have decided to go on with other people for this job.

We liked reading how you would teach somebody to true a wheel. If you agree, we keep your name and write when another place opens.

All the best
${ME}`;
