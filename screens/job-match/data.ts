export type Shift = "Early" | "Daytime" | "Late" | "Night";
export type MarkName = "loaf" | "joint" | "cross" | "road" | "leaf" | "bowl" | "wheel" | "roof";

export type Job = {
  id: string;
  role: string;
  employer: string;
  mark: MarkName;
  /** Euros an hour. */
  pay: number;
  shift: Shift;
  from: string;
  to: string;
  week: string;
  km: number;
  /** A normal day, as somebody who works there tells it. */
  day: { time: string; what: string }[];
  asks: string[];
};

/** Where an application stands. */
export const STEPS = ["Sent", "Read", "Meet", "Answer"];

export type Application = {
  job: string;
  /** Index in STEPS. */
  step: number;
  note: string;
  /** Sent while the app was open: its bar fills as you watch. */
  fresh?: boolean;
  meet?: { day: string; time: string; where: string };
};

export const SHIFTS: Shift[] = ["Early", "Daytime", "Late", "Night"];
export const DISTANCES = [2, 5, 15];

// Sample data: replace these with your own jobs and applications.
export const JOBS: Job[] = [
  {
    id: "baker",
    role: "Baker",
    employer: "Fennel & Rye",
    mark: "loaf",
    pay: 19.5,
    shift: "Early",
    from: "4:00",
    to: "12:00",
    week: "Four days, 32 hours",
    km: 1.2,
    day: [
      { time: "4:00", what: "Ovens on, first dough out of the cold room" },
      { time: "5:30", what: "Shape two hundred loaves with Greta" },
      { time: "8:00", what: "Breakfast together, bread is free" },
      { time: "9:00", what: "Rolls, then the dough for tomorrow" },
      { time: "12:00", what: "Floor swept, home" },
    ],
    asks: ["Two years at an oven", "Fine with sour dough and early trams", "No papers needed"],
  },
  {
    id: "driver",
    role: "Bus driver",
    employer: "Northline Buses",
    mark: "road",
    pay: 21,
    shift: "Daytime",
    from: "6:30",
    to: "14:30",
    week: "Five days, 40 hours",
    km: 4.8,
    day: [
      { time: "6:30", what: "Walk round the bus, check lights and doors" },
      { time: "7:00", what: "Line 14, school children first" },
      { time: "10:30", what: "Break at the harbour stop" },
      { time: "11:15", what: "Two more rounds, much quieter" },
      { time: "14:30", what: "Hand over the keys at the depot" },
    ],
    asks: ["A bus licence, or the will to get one", "Clean driving record", "Patience"],
  },
  {
    id: "nurse",
    role: "Night nurse",
    employer: "Lindenfeld Clinic",
    mark: "cross",
    pay: 27.4,
    shift: "Night",
    from: "21:00",
    to: "7:00",
    week: "Three nights, 30 hours",
    km: 3.1,
    day: [
      { time: "21:00", what: "Handover, eleven beds between two of you" },
      { time: "22:00", what: "Evening medicine, lights down" },
      { time: "1:30", what: "Warm meal, taken in turns" },
      { time: "5:30", what: "First round, notes for the day team" },
      { time: "7:00", what: "Handover and home" },
    ],
    asks: ["Registered nurse", "One year on a ward", "Nights by choice"],
  },
  {
    id: "joiner",
    role: "Joiner",
    employer: "Oakhand Workshop",
    mark: "joint",
    pay: 22.8,
    shift: "Daytime",
    from: "7:00",
    to: "15:30",
    week: "Five days, 39 hours",
    km: 6.5,
    day: [
      { time: "7:00", what: "Coffee and the drawings for the day" },
      { time: "7:30", what: "Cut and plane, mostly oak and ash" },
      { time: "12:00", what: "Lunch in the yard" },
      { time: "12:45", what: "Glue up, fit doors, sand" },
      { time: "15:30", what: "Machines off, benches clear" },
    ],
    asks: ["Finished training as a joiner", "Reads a drawing", "Driving licence is a plus"],
  },
  {
    id: "cook",
    role: "School cook",
    employer: "Elmtree School",
    mark: "bowl",
    pay: 18.2,
    shift: "Daytime",
    from: "7:30",
    to: "14:00",
    week: "Five days, 30 hours",
    km: 0.9,
    day: [
      { time: "7:30", what: "Delivery in, vegetables washed" },
      { time: "9:00", what: "Soup and one main for 180" },
      { time: "11:45", what: "Serve the small ones, then the loud ones" },
      { time: "13:15", what: "Clean down with Hedda" },
      { time: "14:00", what: "Done, holidays are free" },
    ],
    asks: ["Has cooked for more than fifty", "Food hygiene certificate", "Likes children"],
  },
  {
    id: "mechanic",
    role: "Bike mechanic",
    employer: "Spoke & Sons",
    mark: "wheel",
    pay: 18.9,
    shift: "Late",
    from: "12:00",
    to: "20:00",
    week: "Four days, 32 hours",
    km: 2.4,
    day: [
      { time: "12:00", what: "Look through what came in overnight" },
      { time: "12:30", what: "Brakes, chains, a wheel or two" },
      { time: "16:00", what: "Counter, when people come from work" },
      { time: "18:30", what: "Finish the bikes promised for tonight" },
      { time: "20:00", what: "Shutters down" },
    ],
    asks: ["Can true a wheel", "Friendly at the counter", "Own hands, our tools"],
  },
  {
    id: "gardener",
    role: "Gardener",
    employer: "Town Green",
    mark: "leaf",
    pay: 17.6,
    shift: "Early",
    from: "6:00",
    to: "13:00",
    week: "Five days, 35 hours",
    km: 5.7,
    day: [
      { time: "6:00", what: "Load the cart at the nursery" },
      { time: "6:30", what: "Water while it is cool" },
      { time: "9:30", what: "Break under the big plane tree" },
      { time: "10:00", what: "Prune, plant, talk to passers-by" },
      { time: "13:00", what: "Tools cleaned, finished" },
    ],
    asks: ["Knows a weed when it shows", "Works outside all year", "Training on the job"],
  },
  {
    id: "carer",
    role: "Home carer",
    employer: "Four Doors Care",
    mark: "roof",
    pay: 18.4,
    shift: "Late",
    from: "15:00",
    to: "21:30",
    week: "Four days, 26 hours",
    km: 1.8,
    day: [
      { time: "15:00", what: "First door, tea and a short walk" },
      { time: "17:00", what: "Second and third door, supper" },
      { time: "18:30", what: "Half an hour for yourself, paid" },
      { time: "19:00", what: "Fourth door, help to bed" },
      { time: "21:30", what: "Notes in the app, home" },
    ],
    asks: ["Kind and on time", "Care course, or start one with us", "Bike or car"],
  },
];

export const SENT: Application[] = [
  {
    job: "driver",
    step: 2,
    note: "They want to meet you",
    meet: { day: "Thursday", time: "10:30", where: "Depot, gate 2. Ask for Ruben." },
  },
  { job: "cook", step: 1, note: "Read yesterday" },
  { job: "joiner", step: 0, note: "Sent on Monday" },
];

export const euros = (amount: number) => `€${amount.toFixed(2)}`;
