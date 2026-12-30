/* Everything about the job in one place: change it here and the whole page follows. */

export const bakery = {
  name: "Hob Lane Bakery",
  address: "12 Hob Lane, Calderwick",
  phone: "01632 960 451",
};

export const pay = {
  hourly: 14,
  /** Added to every hour worked before 6:00. */
  early: 3.5,
  /** Added to every Saturday shift. */
  saturday: 20,
  hoursPerShift: 8,
  earlyHoursPerShift: 3,
  holidayWeeks: 5.6,
};

export const perShift = pay.hourly * pay.hoursPerShift + pay.early * pay.earlyHoursPerShift;

const pence = (n: number) => Math.round(n * 100) / 100;

/** An average month: a year of 52 weeks divided by twelve. */
export function month(shifts: number, saturdays: number) {
  const weeks = 52 / 12;
  const basic = pence(shifts * pay.hoursPerShift * pay.hourly * weeks);
  const early = pence(shifts * pay.earlyHoursPerShift * pay.early * weeks);
  const saturday = pence(saturdays * pay.saturday * weeks);
  return { basic, early, saturday, total: pence(basic + early + saturday) };
}

export const pounds = (n: number) => `£${n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;

export const good = [
  "You are home before lunch, every day.",
  "Sunday and Monday off, always.",
  "Real dough, shaped by hand, no frozen boxes.",
  "Bread for you and yours, as much as you can eat.",
];

export const hard = [
  "The alarm rings at two. You never quite love it.",
  "Flour sacks weigh 16 kilos and arrive on Thursdays.",
  "July next to the oven is very, very warm.",
  "Friday nights out end early. Saturday is our big day.",
];

export const team = [
  { initials: "NB", name: "Nuno", job: "Owner, does the books" },
  { initials: "BP", name: "Bronagh", job: "First baker" },
  { initials: "CT", name: "Cuong", job: "Buns and pastry" },
  { initials: "FS", name: "Fatou", job: "Runs the shop" },
];

export type Stop = { at: number; title: string; text: string };

const at = (hour: number, minute = 0) => hour * 60 + minute;

export const START = at(3);
export const END = at(11);
export const FIRST_VIEW = at(4, 30);

export const stops: Stop[] = [
  {
    at: START,
    title: "Lights on, ovens up",
    text: "You, Bronagh, the radio and a pot of coffee. The dough has rested since yesterday.",
  },
  {
    at: at(3, 20),
    title: "Shaping",
    text: "120 loaves by hand between the two of you. This is the heart of the job.",
  },
  {
    at: at(4),
    title: "First loaves in",
    text: "Forty minutes in the oven, forty loaves at a time. You learn to go by the colour.",
  },
  {
    at: at(4, 40),
    title: "First loaves out",
    text: "They crackle while they cool. Round two goes in, then round three.",
  },
  {
    at: at(6),
    title: "Breakfast",
    text: "Half an hour, sitting down, paid. The end of a warm loaf is yours.",
  },
  {
    at: at(6, 30),
    title: "Rolls and buns",
    text: "Cuong bakes, you fill the trays, Fatou fills the shelves.",
  },
  {
    at: at(7),
    title: "Doors open",
    text: "There is usually a queue. You will hear what people say about your bread.",
  },
  {
    at: at(8),
    title: "Tomorrow’s dough",
    text: "Weigh, mix, fold, label, and into the cold room until morning.",
  },
  {
    at: at(10, 15),
    title: "Clean down",
    text: "Benches, mixers, floor. Everybody does it, Nuno too.",
  },
  {
    at: END,
    title: "Home",
    text: "Take a loaf with you. The rest of the day is yours.",
  },
];
