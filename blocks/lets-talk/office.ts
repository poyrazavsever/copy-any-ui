/** Everything about the office in one place. Change it here. */

export const OFFICE = {
  name: "Oversow Gardens",
  address: ["The Old Pump House", "9 Millrace Lane, Wendlow"],
  phone: "01632 960 629",
  phoneHref: "tel:+441632960629",
  email: "hello@oversow.example",
  timeZone: "Europe/London",
};

/** Phone hours by weekday, Sunday first. Whole hours, 24 hour clock. */
export const PHONE: ({ from: number; to: number } | null)[] = [
  null,
  { from: 9, to: 17 },
  { from: 9, to: 17 },
  { from: 9, to: 17 },
  { from: 9, to: 17 },
  { from: 9, to: 13 },
  null,
];

/** Days the office is shut: bank holidays in England, 2027. Add the next year in December. */
export const SHUT = [
  "2027-01-01",
  "2027-03-26",
  "2027-03-29",
  "2027-05-03",
  "2027-05-31",
  "2027-08-30",
  "2027-12-27",
  "2027-12-28",
];

export const PLACES = ["a garden", "a courtyard", "a roof terrace", "a balcony", "a school yard"];

/** What people ask for, and who answers. */
export const WISHES = [
  {
    wish: "a new garden design",
    person: "Hiroko Lindell",
    job: "landscape architect",
  },
  {
    wish: "a planting plan",
    person: "Yusra Pellow",
    job: "planting designer",
  },
  {
    wish: "help with my trees",
    person: "Bram Quaye",
    job: "tree specialist",
  },
  {
    wish: "care all year round",
    person: "Bram Quaye",
    job: "head of garden care",
  },
];
