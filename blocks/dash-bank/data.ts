export type AccountId = "everyday" | "holiday" | "rainy";
/** Balances are in pence, so nothing is ever lost in rounding. */
export type Balances = Record<AccountId, number>;

export const accounts: { id: AccountId; name: string; about: string }[] = [
  { id: "everyday", name: "Everyday", about: "Card and bills" },
  { id: "holiday", name: "Holiday", about: "Porto in September" },
  { id: "rainy", name: "Rainy day", about: "Savings" },
];
export const start: Balances = { everyday: 170260, holiday: 124000, rainy: 385000 };
export const nameOf = (id: AccountId) => accounts.find((a) => a.id === id)?.name ?? "";

export type Payment = {
  id: string;
  /** Day of May. */
  day: number;
  time?: string;
  name: string;
  kind: string;
  /** Pence, below zero when it went out. */
  amount: number;
  about: string;
  note?: string;
};

export const TODAY = 18;
export const PAYDAY = 28;
const WEEKDAYS = ["Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
export const dayName = (day: number) =>
  day === TODAY ? "Today" : day === TODAY - 1 ? "Yesterday" : `${WEEKDAYS[day % 7]} ${day} May`;

/** What is still to go out, and the pay that ends the month. */
export const coming: Payment[] = [
  {
    id: "c1",
    day: 20,
    name: "Bramble Mobile",
    kind: "Phone",
    amount: -1400,
    about: "Direct debit, every 20th",
  },
  {
    id: "c2",
    day: 21,
    name: "Council tax",
    kind: "Home",
    amount: -13200,
    about: "Direct debit, 2 of 10",
  },
  {
    id: "c3",
    day: 24,
    name: "Fenwater Energy",
    kind: "Home",
    amount: -8640,
    about: "Direct debit, every 24th",
  },
  {
    id: "c4",
    day: 26,
    name: "Lido membership",
    kind: "Sport",
    amount: -2900,
    about: "Direct debit, every 26th",
  },
  {
    id: "c5",
    day: 27,
    name: "Water",
    kind: "Home",
    amount: -3820,
    about: "Direct debit, every 27th",
  },
  {
    id: "c6",
    day: PAYDAY,
    name: "Pay from Hallam Joinery",
    kind: "Pay",
    amount: 248000,
    about: "Expected, same as last month",
  },
];

export const payments: Payment[] = [
  {
    id: "p1",
    day: 18,
    time: "12:42",
    name: "Soup & Salt",
    kind: "Eating out",
    amount: -890,
    about: "Card, Mill Arcade",
  },
  {
    id: "p2",
    day: 18,
    time: "8:05",
    name: "Tram ticket",
    kind: "Travel",
    amount: -260,
    about: "Phone, line 4",
  },
  {
    id: "p3",
    day: 17,
    time: "18:31",
    name: "Corner Greengrocer",
    kind: "Food",
    amount: -2315,
    about: "Card, Orchard Road",
  },
  {
    id: "p4",
    day: 17,
    time: "9:12",
    name: "Leyla Demir",
    kind: "Friends",
    amount: 2400,
    about: "Bank transfer",
    note: "Half of the concert tickets",
  },
  {
    id: "p5",
    day: 16,
    time: "13:20",
    name: "Garden centre",
    kind: "Home",
    amount: -3175,
    about: "Card, Ring Road",
  },
  {
    id: "p6",
    day: 15,
    time: "20:04",
    name: "Cinema Aurora",
    kind: "Going out",
    amount: -2250,
    about: "Card, two seats",
  },
  {
    id: "p7",
    day: 15,
    time: "11:38",
    name: "Weekend market",
    kind: "Food",
    amount: -1840,
    about: "Card, cheese stall",
  },
  {
    id: "p8",
    day: 14,
    time: "17:55",
    name: "Corner Greengrocer",
    kind: "Food",
    amount: -1690,
    about: "Card, Orchard Road",
  },
  {
    id: "p9",
    day: 13,
    time: "19:10",
    name: "Lantern Noodles",
    kind: "Eating out",
    amount: -2780,
    about: "Card, Canal Street",
  },
  {
    id: "p10",
    day: 12,
    time: "10:02",
    name: "Dentist",
    kind: "Health",
    amount: -2740,
    about: "Card, check-up",
  },
  {
    id: "p11",
    day: 11,
    time: "18:22",
    name: "Corner Greengrocer",
    kind: "Food",
    amount: -2960,
    about: "Card, Orchard Road",
  },
  {
    id: "p12",
    day: 10,
    time: "8:01",
    name: "Tram month card",
    kind: "Travel",
    amount: -6200,
    about: "Card, until 9 June",
  },
  {
    id: "p13",
    day: 8,
    time: "15:47",
    name: "Bike repair",
    kind: "Travel",
    amount: -4500,
    about: "Card, new chain and brakes",
  },
  {
    id: "p14",
    day: 7,
    time: "12:15",
    name: "Jumper sent back",
    kind: "Clothes",
    amount: 3900,
    about: "Refund to your card",
  },
  {
    id: "p15",
    day: 5,
    time: "18:40",
    name: "Corner Greengrocer",
    kind: "Food",
    amount: -3420,
    about: "Card, Orchard Road",
  },
  {
    id: "p16",
    day: 4,
    time: "7:30",
    name: "Home insurance",
    kind: "Home",
    amount: -1985,
    about: "Direct debit, every 4th",
  },
  {
    id: "p17",
    day: 3,
    time: "16:20",
    name: "Birthday present",
    kind: "Gifts",
    amount: -3500,
    about: "Card, bookshop",
  },
  {
    id: "p18",
    day: 1,
    time: "6:00",
    name: "Rent",
    kind: "Home",
    amount: -78000,
    about: "Standing order, every 1st",
  },
];

export const bills = coming.filter((p) => p.amount < 0);
export const billsTotal = -bills.reduce((a, p) => a + p.amount, 0);

export const pounds = (pence: number) =>
  `£${(Math.abs(pence) / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const signed = (pence: number) => `${pence > 0 ? "+" : "\u2212"}${pounds(pence)}`;
