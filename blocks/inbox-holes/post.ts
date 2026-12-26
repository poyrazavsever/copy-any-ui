export type HoleId = "today" | "waiting" | "bills" | "people" | "later" | "trips" | "keep" | "bin";
export type Paper = "white" | "blue" | "butter" | "mint";
export type StampName = "sun" | "leaf" | "pot" | "fish" | "kite";

export const holes: { id: HoleId; name: string }[] = [
  { id: "today", name: "Today" },
  { id: "waiting", name: "Waiting" },
  { id: "bills", name: "Bills" },
  { id: "people", name: "People" },
  { id: "later", name: "Read later" },
  { id: "trips", name: "Trips" },
  { id: "keep", name: "Keep" },
  { id: "bin", name: "Bin" },
];

export type Letter = {
  id: string;
  from: string;
  subject: string;
  when: string;
  time: string;
  paper: Paper;
  stamp: StampName;
  body: string[];
  /** Lines of a bill. They are added up on the page. */
  sum?: [what: string, cents: number][];
  sign: string;
  /** Where it already lies when the page opens. */
  lies?: HoleId;
};

const printer = "Halden Print";
const reader = "The Slow Reader";
const ferry = "Coastline Ferries";

export const letters: Letter[] = [
  {
    id: "ruth",
    from: "Ruth",
    subject: "Your grandfather’s bread knife",
    when: "3 March",
    time: "08:12",
    paper: "butter",
    stamp: "pot",
    body: [
      "I found it behind the flour bin. It has been there since the wedding, I think.",
      "It still cuts better than anything they sell now. Come and get it on Sunday, and bring an appetite. There will be soup, and there will be far too much of it.",
    ],
    sign: "Kisses, Ruth",
  },
  {
    id: "print-posters",
    from: printer,
    subject: "Invoice 2208, spring posters",
    when: "3 March",
    time: "08:40",
    paper: "white",
    stamp: "leaf",
    body: ["Your posters went out on Monday. Please pay within fourteen days."],
    sum: [
      ["300 posters, two colours", 28500],
      ["Trimming", 3600],
      ["Delivery by bicycle", 1200],
    ],
    sign: "Marit Halden",
  },
  {
    id: "dentist",
    from: "Dr. Okafor",
    subject: "Tuesday at 16:20",
    when: "3 March",
    time: "07:55",
    paper: "mint",
    stamp: "sun",
    body: [
      "This is a reminder of your check-up today at 16:20.",
      "The lift is out of order, so give yourself two extra minutes for the stairs.",
    ],
    sign: "The practice on Mill Street",
  },
  {
    id: "ferry-ticket",
    from: ferry,
    subject: "Your crossing on 21 March",
    when: "2 March",
    time: "17:30",
    paper: "blue",
    stamp: "fish",
    body: [
      "Two people, one cabin, no car. We sail at 22:15 and the gate closes half an hour before.",
      "Breakfast is served from six. The best window is on the left, by the coffee machine.",
    ],
    sign: "Coastline Ferries, Pier 4",
  },
  {
    id: "print-proof",
    from: printer,
    subject: "Invoice 2214, letterheads",
    when: "2 March",
    time: "15:05",
    paper: "white",
    stamp: "leaf",
    body: ["The second box is on us, because the first one got rained on."],
    sum: [
      ["1,000 letterheads", 14200],
      ["Second box", 0],
    ],
    sign: "Marit Halden",
  },
  {
    id: "tomas",
    from: "Tomas",
    subject: "Can I keep the ladder a bit longer?",
    when: "2 March",
    time: "13:18",
    paper: "mint",
    stamp: "kite",
    body: [
      "The ceiling is done but the hallway turned out to have opinions.",
      "Would Friday be all right? I will bring it back with the good brushes, and cake.",
    ],
    sign: "Tomas, third floor",
  },
  {
    id: "reader-march",
    from: reader,
    subject: "Four short books about water",
    when: "1 March",
    time: "09:00",
    paper: "butter",
    stamp: "kite",
    body: [
      "This month we read a diary kept in a lighthouse, a history of the bathtub, a novel set on one ferry, and forty pages on puddles.",
      "The one on puddles is the best of them.",
    ],
    sign: "The Slow Reader, issue 41",
  },
  {
    id: "print-paper",
    from: printer,
    subject: "Invoice 2219, sample book",
    when: "1 March",
    time: "11:26",
    paper: "white",
    stamp: "leaf",
    body: ["The grey one you liked is on page nine. We can hold it for you until April."],
    sum: [
      ["Paper sample book", 2400],
      ["Postage", 480],
    ],
    sign: "Marit Halden",
  },
  {
    id: "water",
    from: "House office",
    subject: "No water on Thursday morning",
    when: "1 March",
    time: "10:10",
    paper: "blue",
    stamp: "sun",
    body: [
      "A valve in the cellar is being replaced on Thursday from 9:00 to 11:30.",
      "Fill a kettle before you go to bed. You will thank yourself.",
    ],
    sign: "House office, ground floor",
  },
  {
    id: "noor",
    from: "Noor",
    subject: "It is a girl",
    when: "28 February",
    time: "06:03",
    paper: "white",
    stamp: "sun",
    body: [
      "Her name is Lale. She weighs as much as three bags of sugar and has the hair of a much older person.",
      "We are all fine and nobody has slept.",
    ],
    sign: "Noor, Emil and Lale",
    lies: "people",
  },
  {
    id: "power",
    from: "Northlight Power",
    subject: "Your bill for February",
    when: "28 February",
    time: "12:00",
    paper: "blue",
    stamp: "sun",
    body: ["You used a little less than last February. It is taken from your account on 10 March."],
    sum: [
      ["212 kWh", 5936],
      ["Meter", 850],
    ],
    sign: "Northlight Power",
    lies: "bills",
  },
  {
    id: "library",
    from: "City Library",
    subject: "The atlas you asked for",
    when: "27 February",
    time: "16:45",
    paper: "mint",
    stamp: "kite",
    body: [
      "There are two readers ahead of you. We expect it back on 9 March and will write again then.",
    ],
    sign: "The desk on the first floor",
    lies: "waiting",
  },
  {
    id: "reader-february",
    from: reader,
    subject: "An essay on doing one thing",
    when: "1 February",
    time: "09:00",
    paper: "butter",
    stamp: "kite",
    body: ["It takes eleven minutes to read. We suggest not doing anything else in that time."],
    sign: "The Slow Reader, issue 40",
    lies: "later",
  },
  {
    id: "ferry-times",
    from: ferry,
    subject: "Summer timetable",
    when: "26 February",
    time: "10:30",
    paper: "blue",
    stamp: "fish",
    body: ["From 1 June there is a second boat, at noon. It is slower and has a deck with chairs."],
    sign: "Coastline Ferries, Pier 4",
    lies: "trips",
  },
];

export const senders = [...new Set(letters.map((l) => l.from))];
export const money = (cents: number) =>
  `€${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
