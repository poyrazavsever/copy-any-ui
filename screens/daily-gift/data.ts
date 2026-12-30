/** Coins you have before today's box is opened. */
export const COINS = 340;

/** What each day of the week gives. */
export const WEEK = [
  { day: "Monday", letter: "M", coins: 10 },
  { day: "Tuesday", letter: "T", coins: 15 },
  { day: "Wednesday", letter: "W", coins: 20 },
  { day: "Thursday", letter: "T", coins: 30 },
  { day: "Friday", letter: "F", coins: 50 },
  { day: "Saturday", letter: "S", coins: 60 },
  { day: "Sunday", letter: "S", coins: 99 },
];
/** Friday. The days before it are collected. */
export const TODAY = 4;

export type Good = { id: string; name: string; about: string; price: number; picture: number };

export const FRIEND_BOX: Good = {
  id: "friend",
  name: "A box for a friend",
  about: "It lands on their phone tomorrow.",
  price: 200,
  picture: require("./pictures/shut.webp"),
};

export const TOYS: Good[] = [
  {
    id: "acorn",
    name: "Lucky acorn",
    about: "Rattles a little",
    price: 120,
    picture: require("./pictures/acorn.webp"),
  },
  {
    id: "top",
    name: "Spinning top",
    about: "Spins for a minute",
    price: 260,
    picture: require("./pictures/top.webp"),
  },
  {
    id: "bell",
    name: "Brass bell",
    about: "Rings when you win",
    price: 420,
    picture: require("./pictures/bell.webp"),
  },
];
