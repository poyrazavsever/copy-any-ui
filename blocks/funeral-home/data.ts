export const HOUSE = "Averill & Nakata";
export const PHONE = "01632 960264";
export const TEL = "tel:+441632960264";

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export type Step = { title: string; text: string };

export const SITUATIONS: { id: string; tab: string; steps: Step[] }[] = [
  {
    id: "home",
    tab: "At home",
    steps: [
      {
        title: "Tell a doctor",
        text: "If the death was expected, call the GP surgery, or 111 when it is closed. If it was not expected, call 999 and leave everything as it is.",
      },
      {
        title: "Take the time you need",
        text: "A doctor, nurse or paramedic comes to confirm the death. You can sit with the person for as long as you like.",
      },
      {
        title: "Call us when you are ready",
        text: "Once the death is confirmed, two of us come, by day or at night. If a coroner is involved, we explain what changes.",
      },
    ],
  },
  {
    id: "hospital",
    tab: "In hospital",
    steps: [
      {
        title: "Nothing is urgent tonight",
        text: "The staff look after the person who has died. You can ask to spend time with them, and then go home.",
      },
      {
        title: "Ask for the bereavement office",
        text: "They tell you when the medical certificate is ready and how to collect belongings. In a care home or hospice, ask the manager.",
      },
      {
        title: "Call us, today or tomorrow",
        text: "We speak to the hospital and bring the person into our care as soon as they can leave.",
      },
    ],
  },
  {
    id: "abroad",
    tab: "Abroad",
    steps: [
      {
        title: "Call the nearest British embassy",
        text: "Or a consulate, or the Foreign Office in London, at any hour. A tour guide or hotel can help you find the number.",
      },
      {
        title: "Call the travel insurer",
        text: "Do this before you pay for anything. Many policies cover the journey home, and some insurers choose who arranges it.",
      },
      {
        title: "Call us from wherever you are",
        text: "The death is registered in that country first. We work with a funeral director there and tell you which papers to bring.",
      },
    ],
  },
];

export const FUNERALS = [
  { name: "Cremation, no ceremony", short: "No ceremony" },
  { name: "Cremation with a ceremony", short: "Cremation" },
  { name: "Burial with a ceremony", short: "Burial" },
];

export type Line = { label: string; note?: string; cost: [number, number, number] };

export const OURS: Line[] = [
  {
    label: "Bringing the person into our care",
    note: "Any hour, within 30 miles",
    cost: [240, 240, 240],
  },
  { label: "Looking after them until the day", cost: [310, 310, 310] },
  { label: "Arrangements and paperwork", cost: [260, 620, 620] },
  {
    label: "A plain coffin",
    note: "Pine veneer. Others cost more, a few cost less",
    cost: [195, 340, 340],
  },
  { label: "Hearse and four people to carry", cost: [0, 480, 480] },
];

export const OTHERS: Line[] = [
  { label: "The crematorium", cost: [495, 945, 0] },
  { label: "The grave and the burial", note: "Town cemetery, for residents", cost: [0, 0, 1980] },
  { label: "The person who leads the ceremony", cost: [0, 230, 230] },
];

export const sum = (lines: Line[], i: number) => lines.reduce((t, l) => t + (l.cost[i] ?? 0), 0);

export const WAYS = [
  {
    name: "In a ceremony hall",
    text: "The crematorium has room for ninety people and gives you forty minutes. There is a screen for photographs and a line for people who can only watch from far away.",
  },
  {
    name: "At the graveside",
    text: "Everything happens outdoors, in about three quarters of an hour. We bring umbrellas and a few chairs.",
  },
  {
    name: "In a natural burial ground",
    text: "A meadow or a wood, with a coffin that breaks down in the soil. There is often no headstone, only a tree or a place on a map.",
  },
  {
    name: "At home first",
    text: "The person can often spend a day or a night at home before the funeral. We tell you honestly when that is not advisable.",
  },
  {
    name: "Without us there",
    text: "A cremation with nobody present, then a gathering of your own on a day that suits you, with or without the ashes.",
  },
];

/** The ceremony planner */
export const PLACES = [
  { id: "hall", label: "Crematorium", slot: 40 },
  { id: "grave", label: "At the graveside", slot: 45 },
  { id: "natural", label: "Natural burial ground", slot: 0 },
  { id: "other", label: "Somewhere else", slot: 0 },
];

export const LEADERS = ["Family or a friend", "A celebrant", "A faith leader", "Not sure yet"];
export const FLOWERS = ["Flowers", "Donations", "Both", "Not sure yet"];

/** Minutes for people to come in, sit down and leave again. */
export const MOVING = 10;

export const PARTS = [
  { id: "arrive", label: "Music as people arrive", minutes: 4, ask: "Which music?", on: true },
  { id: "welcome", label: "Welcome", minutes: 3, ask: "Who speaks?", on: true },
  { id: "life", label: "Words about their life", minutes: 10, ask: "Who speaks?", on: true },
  {
    id: "reading",
    label: "A poem or a reading",
    minutes: 3,
    ask: "Which one, and who reads?",
    on: false,
  },
  { id: "song", label: "Something sung together", minutes: 4, ask: "Which song?", on: false },
  { id: "quiet", label: "A quiet moment", minutes: 2, ask: "In silence, or with music?", on: true },
  { id: "goodbye", label: "The goodbye", minutes: 3, ask: "What is said or done?", on: true },
  { id: "leave", label: "Music as people leave", minutes: 3, ask: "Which music?", on: true },
];

export const PAPERS: { when: string; items: { id: string; title: string; text: string }[] }[] = [
  {
    when: "Before the funeral",
    items: [
      {
        id: "examiner",
        title: "Speak to the medical examiner's office",
        text: "They call you about the cause of death. You can ask anything, and raise any worry about the care.",
      },
      {
        id: "register",
        title: "Register the death",
        text: "Within five days of the certificate reaching the registrar, unless a coroner is involved. Book a time first.",
      },
      {
        id: "copies",
        title: "Buy a few certified copies",
        text: "Banks, insurers and pension providers may each ask for one. The registrar charges for every copy.",
      },
      {
        id: "green",
        title: "Give us the green form",
        text: "The registrar hands it to you or sends it to us. The burial or cremation needs it.",
      },
    ],
  },
  {
    when: "It can wait a little",
    items: [
      {
        id: "once",
        title: "Use Tell Us Once",
        text: "One free government service that informs tax, pensions, passport and driving licence offices. The registrar explains it.",
      },
      {
        id: "will",
        title: "Look for a will",
        text: "Try the papers at home, the solicitor and the bank. It may also hold wishes about the funeral.",
      },
      {
        id: "bank",
        title: "Tell the bank and the insurers",
        text: "Ask the bank whether it can pay the funeral bill directly from the account. Many do.",
      },
      {
        id: "probate",
        title: "Find out if you need probate",
        text: "Not every estate does. The bank or a solicitor can tell you what applies.",
      },
    ],
  },
];

export const GROUPS = [
  {
    day: "Tuesday",
    time: "18:30 to 20:00",
    name: "Evening circle",
    text: "For anyone, however long ago it was. You can talk or only listen.",
  },
  {
    day: "Thursday",
    time: "10:30 to 12:00",
    name: "After losing a partner",
    text: "Coffee at our long table. Most people come alone the first time.",
  },
  {
    day: "Saturday",
    time: "10:00 to 11:30",
    name: "Children and their grown-ups",
    text: "Ages five to twelve. Drawing, building, and questions of every kind.",
  },
  {
    day: "Sunday",
    time: "14:00 to 15:30",
    name: "A walk along the shore",
    text: "Two flat miles from our front door, in most weathers.",
  },
];
