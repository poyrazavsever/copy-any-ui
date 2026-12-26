/* The whole CV, and what each reader gets to see of it. */

export type Reading = "short" | "full" | "studio";
export const readings: { id: Reading; name: string; line: string }[] = [
  {
    id: "short",
    name: "A quick look",
    line: "Nine years a bookbinder, six years a designer of screens",
  },
  {
    id: "full",
    name: "Everything",
    line: "First I bound books, now I design the screens people read on",
  },
  {
    id: "studio",
    name: "A studio job",
    line: "I design screens like good books: they open flat and stay open",
  },
];

export const person = {
  name: "Nell Askew",
  email: "nell@askew.example",
  phone: "01632 960178",
  tel: "+441632960178",
  town: "Bristol",
};

type Per<T> = Partial<Record<Reading, T>>;
type Job = {
  id: string;
  from: number;
  to?: number;
  role: string;
  place: string;
  text: Per<string>;
};

export const work: Job[] = [
  {
    id: "plumb",
    from: 2023,
    role: "Lead interface designer",
    place: "Plumb Street Studio",
    text: {
      short: "Reading apps for public libraries, with a team of four.",
      full: "Leads four designers on reading apps for public libraries. Borrowing a book took nine screens and now takes four.",
      studio:
        "Leads four designers, runs the client meetings and still draws every day. Wrote the design system that five library apps share.",
    },
  },
  {
    id: "harbour",
    from: 2020,
    to: 2023,
    role: "Interface designer",
    place: "Tidewell Ferries",
    text: {
      short: "Timetables and tickets for eleven small harbours.",
      full: "Drew a timetable that works without a signal, and all the icons in it. Tested it on deck, in the rain.",
      studio:
        "Only designer among seven engineers. Built prototypes in code, tested them on deck in the rain and shipped every two weeks.",
    },
  },
  {
    id: "north",
    from: 2015,
    to: 2020,
    role: "Master bookbinder",
    place: "North Quay Bindery",
    text: {
      short: "Repairs and short runs, at a bench of three.",
      full: "Ran a bench of three. Repaired twelve hundred books for two county archives and bound short runs for printers nearby.",
    },
  },
  {
    id: "cold",
    from: 2011,
    to: 2015,
    role: "Apprentice bookbinder",
    place: "Coldwater & Daughters",
    text: {
      full: "Learned to sew, pare leather and finish by hand. Sharpened a great many knives.",
    },
  },
];

type Note = { id: string; what: string; where: string; in: Reading[] };
export const school: Note[] = [
  {
    id: "diploma",
    what: "Diploma in interaction design",
    where: "Severn Evening School, 2018 to 2020",
    in: ["short", "full", "studio"],
  },
  {
    id: "trade",
    what: "Apprenticeship in hand binding",
    where: "Coldwater & Daughters, 2011 to 2015",
    in: ["full"],
  },
];
export const talks: Note[] = [
  {
    id: "spine",
    what: "What a spine knows about menus",
    where: "Small Screens Day, 2025",
    in: ["full", "studio"],
  },
  { id: "flat", what: "Open flat", where: "Paper and Pixel, 2024", in: ["full"] },
  {
    id: "mend",
    what: "Mend it before you redesign it",
    where: "Tidewell Design Week, 2022",
    in: ["full", "studio"],
  },
];

export const skills: { name: string; in: Reading[] }[] = [
  { name: "Interface design", in: ["short", "full", "studio"] },
  { name: "Design systems", in: ["short", "full", "studio"] },
  { name: "Prototypes in code", in: ["full", "studio"] },
  { name: "Typography", in: ["short", "full", "studio"] },
  { name: "Testing with readers", in: ["full", "studio"] },
  { name: "Leading a small team", in: ["studio"] },
  { name: "Estimates that hold", in: ["studio"] },
  { name: "Sewing and rounding", in: ["full"] },
  { name: "Leather and gold", in: ["full"] },
];

export const offer: Per<string> = {
  studio: "Free from March 2027, four days a week, in Bristol or from home.",
};
