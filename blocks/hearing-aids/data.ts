/** Everything the page counts with lives here, so prices and hours agree from top to bottom. */
export type Tone = "shell" | "tide";
export type Ears = "one" | "both";
export type ExtraId = "charger" | "home";

export const TONES: { id: Tone; name: string; note: string }[] = [
  { id: "shell", name: "Shell", note: "pale, for light hair" },
  { id: "tide", name: "Tide", note: "deep, for dark hair" },
];

export const PRICE: Record<Ears, number> = { one: 1190, both: 1980 };

export const EXTRAS: { id: ExtraId; name: string; note: string; price: number }[] = [
  { id: "charger", name: "Travel charger", note: "Folds flat, holds three charges", price: 65 },
  { id: "home", name: "Fitting at home", note: "We come to your kitchen table", price: 45 },
];

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export const total = (ears: Ears, extras: ExtraId[]) =>
  PRICE[ears] + EXTRAS.filter((e) => extras.includes(e.id)).reduce((sum, e) => sum + e.price, 0);

/** A full charge is 30 hours of wear. An hour of calls or music costs as much as 2.5 of them. */
export const CHARGE = 30;
export const STREAM_COST = 2.5;
export const DAY_START = 7;
export const DAY_HOURS = 16;
export const MAX_STREAM = 6;
/** The hours that fill up with calls and music, in the order they do. */
const STREAM_ORDER = [19, 20, 12, 8, 18, 13];

export function batteryDay(streamed: number) {
  const busy = STREAM_ORDER.slice(0, streamed);
  let left = CHARGE;
  const hours = Array.from({ length: DAY_HOURS }, (_, i) => {
    const hour = DAY_START + i;
    const streaming = busy.includes(hour);
    left -= streaming ? STREAM_COST : 1;
    return { hour, streaming, left: Math.round((left / CHARGE) * 100) };
  });
  return { hours, bedtime: Math.round((left / CHARGE) * 100), spare: Math.floor(left) };
}

export type PlaceId = "room" | "cafe" | "street";
export type Place = {
  id: PlaceId;
  name: string;
  /** Share of the noise that always stays, however far the dial is turned. */
  floor: number;
  note: string;
  noises: { name: string; reach: number }[];
};

export const PLACES: Place[] = [
  {
    id: "room",
    name: "Quiet room",
    floor: 0.1,
    note: "Little to hold back. Most people leave the dial low at home.",
    noises: [
      { name: "Fridge", reach: 240 },
      { name: "Clock", reach: 170 },
      { name: "", reach: 0 },
    ],
  },
  {
    id: "cafe",
    name: "Café",
    floor: 0.12,
    note: "Noise from all sides. This is where the dial has most to do.",
    noises: [
      { name: "Coffee machine", reach: 520 },
      { name: "Plates", reach: 400 },
      { name: "Other tables", reach: 470 },
    ],
  },
  {
    id: "street",
    name: "Street",
    floor: 0.42,
    note: "Some traffic always stays, even at ten. You need to hear a car coming.",
    noises: [
      { name: "Traffic", reach: 560 },
      { name: "Bus stop", reach: 380 },
      { name: "Drill", reach: 450 },
    ],
  },
];

export const TRIAL = [
  {
    from: 1,
    to: 7,
    name: "At home",
    text: "Start with a few hours a day. Paper rustles, taps run loud and your own voice may sound odd. That is normal in the first week.",
  },
  {
    from: 8,
    to: 21,
    name: "Out and about",
    text: "Take them to the shop, the bus, a friend's kitchen. Write down what is too sharp or too soft.",
  },
  {
    from: 22,
    to: 45,
    name: "Fine tuning",
    text: "Bring your notes back. We adjust the sound to your list, as often as it takes, and it costs nothing.",
  },
  {
    from: 46,
    to: 60,
    name: "Keep or return",
    text: "Not for you? Bring them back by day 60 and we return the full price, extras included.",
  },
];

export const FITTING = [
  {
    minutes: 10,
    name: "We talk",
    text: "Where do you lose the thread? Who do you want to hear?",
  },
  {
    minutes: 25,
    name: "We look and test",
    text: "A look inside both ears, then soft tones and words in a quiet booth. You see the result on paper.",
  },
  {
    minutes: 15,
    name: "We fit",
    text: "The right wire length, the right soft tip, and the sound set to your test.",
  },
  {
    minutes: 10,
    name: "We walk",
    text: "Once around the block together, past real traffic.",
  },
];

export const SHOPS = [
  { id: "stenwick", name: "Stenwick", street: "14 Chapel Rise" },
  { id: "hallowby", name: "Hallowby", street: "3 Weir Street" },
  { id: "orlbridge", name: "Orlbridge", street: "61 Long Acre Road" },
];

export const QUESTIONS = [
  {
    q: "Do I need one or two?",
    a: "It depends on your test. If both ears hear less, two usually make it easier to tell where a sound comes from. If one ear is fine, we will say so and sell you one.",
  },
  {
    q: "Could I get hearing aids for free?",
    a: "Possibly. In the UK the NHS lends hearing aids free of charge, batteries and repairs included. Ask your doctor for a hearing test. We are happy to check or compare, even if you then choose theirs.",
  },
  {
    q: "How many years do they last?",
    a: "Plan for about five. The guarantee covers repairs for the first four, and after that we can replace the battery for £70 a side.",
  },
  {
    q: "Can I wear them with glasses, or in the rain?",
    a: "Yes to both. They sit behind the arm of your glasses, and rain or sweat is fine. Take them out to swim, shower or sleep.",
  },
  {
    q: "Will I hear as I did at twenty?",
    a: "No, and nobody should tell you so. A hearing aid makes sounds louder and speech easier to pick out. It does not repair hearing, and it takes some weeks to get used to.",
  },
];
