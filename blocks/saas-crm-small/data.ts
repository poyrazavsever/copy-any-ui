/** The page plays on Monday 8 March 2027, at a roofing firm of five. */

export type CallId = "lindqvist" | "sarkar" | "pryce" | "marsh" | "adeyinka" | "reyes";

export type Outcome = {
  label: string;
  /** What gets written on the customer's card. */
  note: string;
  /** The next step, and the day in DAYS it lands on. */
  next: string;
  day: number;
  /** What happens to the money that waits for a yes. */
  deal: "open" | "won" | "lost";
};

export type Call = {
  id: CallId;
  /** The sentence in front of, and after, the surname. */
  before: string;
  surname: string;
  after: string;
  name: string;
  why: string;
  worth: number;
  worthNote: string;
  /** Counts as waiting for a yes. */
  quoted: boolean;
  phone: string;
  outcomes: Outcome[];
};

export const DAYS = [
  { short: "Tue", date: 9, long: "Tuesday 9 March" },
  { short: "Wed", date: 10, long: "Wednesday 10 March" },
  { short: "Thu", date: 11, long: "Thursday 11 March" },
  { short: "Fri", date: 12, long: "Friday 12 March" },
  { short: "Mon", date: 15, long: "Monday 15 March" },
];

/** Already in the diary before the first call. */
export const BOOKED = [
  { day: 1, surname: "Holm", next: "Fit the flashing" },
  { day: 3, surname: "Nakata", next: "Measure the loft" },
];

const noAnswer = (time: string, day: number): Outcome => ({
  label: "No answer",
  note: `Rang at ${time}, no answer.`,
  next: "Try again",
  day,
  deal: "open",
});

export const CALLS: Call[] = [
  {
    id: "lindqvist",
    before: "Call Mrs ",
    surname: "Lindqvist",
    after: " back.",
    name: "Mrs Lindqvist",
    why: "You promised her a price for the porch roof by today.",
    worth: 3400,
    worthNote: "quote",
    quoted: true,
    phone: "01632 960921",
    outcomes: [
      {
        label: "She said yes",
        note: "Yes to £3,400. Start after Easter.",
        next: "Order the slates",
        day: 2,
        deal: "won",
      },
      {
        label: "Wants to think",
        note: "Likes it. Talks to her son first.",
        next: "Ask again",
        day: 3,
        deal: "open",
      },
      noAnswer("8:10", 0),
    ],
  },
  {
    id: "sarkar",
    before: "Ask Mr ",
    surname: "Sarkar",
    after: " for a yes.",
    name: "Mr Sarkar",
    why: "Your price for the flat roof went out nine days ago. Silence.",
    worth: 12600,
    worthNote: "quote",
    quoted: true,
    phone: "01632 960922",
    outcomes: [
      {
        label: "Still deciding",
        note: "Compares two prices. Ours is one.",
        next: "Ask again",
        day: 3,
        deal: "open",
      },
      {
        label: "He said yes",
        note: "Yes to £12,600, before the summer.",
        next: "Send the contract",
        day: 1,
        deal: "won",
      },
      {
        label: "He said no",
        note: "Went with his neighbour's firm.",
        next: "Send a kind line",
        day: 0,
        deal: "lost",
      },
    ],
  },
  {
    id: "pryce",
    before: "Give Gwen ",
    surname: "Pryce",
    after: " a date.",
    name: "Gwen Pryce",
    why: "She signs for Bell Court as soon as she knows when you start.",
    worth: 8250,
    worthNote: "quote",
    quoted: true,
    phone: "01632 960923",
    outcomes: [
      {
        label: "She signed",
        note: "Monday 12 April suits her. Signed.",
        next: "Book scaffolding",
        day: 1,
        deal: "won",
      },
      {
        label: "Wants it earlier",
        note: "Hopes for March. Told her I would ask.",
        next: "Talk to Joost",
        day: 0,
        deal: "open",
      },
      noAnswer("8:30", 0),
    ],
  },
  {
    id: "marsh",
    before: "Ring Ottoline ",
    surname: "Marsh",
    after: ".",
    name: "Ottoline Marsh",
    why: "She left a message at 7:40. Water comes in at the dormer.",
    worth: 0,
    worthNote: "no price yet",
    quoted: false,
    phone: "01632 960924",
    outcomes: [
      {
        label: "Go and look",
        note: "The bucket holds. Home after two.",
        next: "Visit at 14:30",
        day: 0,
        deal: "open",
      },
      {
        label: "It has stopped",
        note: "Dry since eight. Still wants a look.",
        next: "Visit at 10:00",
        day: 2,
        deal: "open",
      },
      noAnswer("8:40", 0),
    ],
  },
  {
    id: "adeyinka",
    before: "Thank Femi ",
    surname: "Adeyinka",
    after: ".",
    name: "Femi Adeyinka",
    why: "The new gutters are up. Now the garage wants some too.",
    worth: 1150,
    worthNote: "quote",
    quoted: true,
    phone: "01632 960925",
    outcomes: [
      {
        label: "Said yes",
        note: "Yes to £1,150. Same gutters, in black.",
        next: "Fit the gutters",
        day: 4,
        deal: "won",
      },
      {
        label: "Wants to think",
        note: "Decides after the weekend.",
        next: "Ask again",
        day: 4,
        deal: "open",
      },
      noAnswer("8:50", 1),
    ],
  },
  {
    id: "reyes",
    before: "Remind Joaquín ",
    surname: "Reyes",
    after: ".",
    name: "Joaquín Reyes",
    why: "Invoice 1182 for the chimney was due last Tuesday.",
    worth: 1980,
    worthNote: "owed",
    quoted: false,
    phone: "01632 960926",
    outcomes: [
      {
        label: "Pays on Friday",
        note: "Forgot. Pays when he is paid, on Friday.",
        next: "Check the bank",
        day: 4,
        deal: "open",
      },
      {
        label: "Has paid",
        note: "Sent it this morning, he says.",
        next: "Check the bank",
        day: 0,
        deal: "open",
      },
      noAnswer("8:55", 1),
    ],
  },
];

export const byId = (id: CallId) => CALLS.find((c) => c.id === id) as Call;

export const pounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;

/** The porch, typed once: quote, job and invoice all read these lines. */
export const LINES = [
  {
    what: "Slates, battens and felt",
    amount: "4.8 m²",
    price: 1310,
    who: "Halima orders",
    when: "Thu 11 March",
  },
  { what: "Lead flashing", amount: "3.2 m", price: 390, who: "Joost", when: "Tue 6 April" },
  {
    what: "Labour, two roofers",
    amount: "2 days",
    price: 1700,
    who: "Joost and Nuala",
    when: "Tue 6, Wed 7 April",
  },
];

export const NET = LINES.reduce((sum, l) => sum + l.price, 0);
export const VAT = NET * 0.2;
