export type BodyId = "city" | "hatch" | "saloon" | "estate" | "tall" | "carrier";
export type Fuel = "petrol" | "diesel" | "hybrid" | "electric";
export type Gearbox = "manual" | "automatic";
export type Area = "body" | "inside" | "engine" | "wheels" | "under";

/** x and y are drawing units: the middle of the car is x 0, the ground is y 0. */
export type Fault = { text: string; area: Area; x: number; y: number };

export type Car = {
  id: string;
  body: BodyId;
  name: string;
  year: number;
  paint: string;
  fuel: Fuel;
  gearbox: Gearbox;
  seats: 4 | 5 | 7;
  miles: number;
  owners: number;
  mot: string;
  price: number;
  /** Miles per gallon, or miles per kWh for the electric ones, as we measured them. */
  economy: number;
  /** Vehicle tax, pounds a year. */
  tax: number;
  faults: Fault[];
};

/** Sorted by price. The yard and the list both use this order. */
export const CARS: Car[] = [
  {
    id: "hatch-2015",
    body: "hatch",
    name: "Small hatch",
    year: 2015,
    paint: "#98a5b0",
    fuel: "diesel",
    gearbox: "manual",
    seats: 5,
    miles: 88400,
    owners: 3,
    mot: "May 2027",
    price: 3950,
    economy: 58,
    tax: 35,
    faults: [
      { text: "Clutch bites high. A year left in it, perhaps", area: "engine", x: 96, y: -62 },
      { text: "Rust bubble on the rear arch", area: "under", x: -160, y: -58 },
      { text: "Radio code lost, so no radio", area: "inside", x: 28, y: -98 },
    ],
  },
  {
    id: "estate-2016",
    body: "estate",
    name: "Estate",
    year: 2016,
    paint: "#3c6a52",
    fuel: "petrol",
    gearbox: "manual",
    seats: 5,
    miles: 74900,
    owners: 2,
    mot: "August 2027",
    price: 5850,
    economy: 42,
    tax: 170,
    faults: [
      {
        text: "A dog lived in the boot. Cleaned twice, still dog",
        area: "inside",
        x: -170,
        y: -118,
      },
      { text: "Roof rail has lost an end cap", area: "body", x: -24, y: -152 },
    ],
  },
  {
    id: "carrier-2016",
    body: "carrier",
    name: "People carrier",
    year: 2016,
    paint: "#5688ae",
    fuel: "diesel",
    gearbox: "manual",
    seats: 7,
    miles: 96200,
    owners: 3,
    mot: "April 2027",
    price: 6250,
    economy: 47,
    tax: 165,
    faults: [
      { text: "Crayon on the ceiling, third row", area: "inside", x: -176, y: -154 },
      { text: "Mirror casing cracked, glass is fine", area: "body", x: 62, y: -110 },
      { text: "Air conditioning needs gas, about £70", area: "inside", x: 160, y: -82 },
    ],
  },
  {
    id: "city-2018",
    body: "city",
    name: "City car",
    year: 2018,
    paint: "#efc243",
    fuel: "petrol",
    gearbox: "manual",
    seats: 4,
    miles: 31200,
    owners: 1,
    mot: "September 2027",
    price: 6450,
    economy: 54,
    tax: 200,
    faults: [
      { text: "Dent in the driver's door, the size of a plum", area: "body", x: -18, y: -66 },
    ],
  },
  {
    id: "saloon-2017",
    body: "saloon",
    name: "Saloon",
    year: 2017,
    paint: "#465360",
    fuel: "diesel",
    gearbox: "automatic",
    seats: 5,
    miles: 112300,
    owners: 2,
    mot: "June 2027",
    price: 6750,
    economy: 52,
    tax: 200,
    faults: [
      { text: "Driver's seat worn through at the edge", area: "inside", x: -14, y: -108 },
      { text: "Long scratch on the rear door", area: "body", x: -70, y: -68 },
    ],
  },
  {
    id: "hatch-2019",
    body: "hatch",
    name: "Small hatch",
    year: 2019,
    paint: "#2c5fa6",
    fuel: "petrol",
    gearbox: "manual",
    seats: 5,
    miles: 42600,
    owners: 2,
    mot: "October 2027",
    price: 7995,
    economy: 50,
    tax: 200,
    faults: [
      { text: "Stone chips along the bonnet edge", area: "body", x: 164, y: -84 },
      { text: "Rear speaker crackles at anything loud", area: "inside", x: -132, y: -112 },
    ],
  },
  {
    id: "city-2021",
    body: "city",
    name: "City car",
    year: 2021,
    paint: "#f6f8f9",
    fuel: "electric",
    gearbox: "automatic",
    seats: 4,
    miles: 18900,
    owners: 1,
    mot: "July 2027",
    price: 8950,
    economy: 4.1,
    tax: 200,
    faults: [
      { text: "Goes 105 miles on a charge, 80 in frost", area: "engine", x: -10, y: -34 },
      { text: "Front bumper corner scuffed", area: "body", x: 170, y: -46 },
    ],
  },
  {
    id: "tall-2018",
    body: "tall",
    name: "Tall family car",
    year: 2018,
    paint: "#c3ac83",
    fuel: "petrol",
    gearbox: "manual",
    seats: 5,
    miles: 58300,
    owners: 2,
    mot: "March 2027",
    price: 9450,
    economy: 40,
    tax: 200,
    faults: [
      { text: "Rear wiper stops halfway up", area: "inside", x: -206, y: -126 },
      { text: "Scrape on the front arch, gatepost", area: "body", x: 98, y: -72 },
    ],
  },
  {
    id: "estate-2019",
    body: "estate",
    name: "Estate",
    year: 2019,
    paint: "#e3e8ec",
    fuel: "hybrid",
    gearbox: "automatic",
    seats: 5,
    miles: 69500,
    owners: 2,
    mot: "November 2027",
    price: 10900,
    economy: 55,
    tax: 200,
    faults: [
      { text: "Dent on the tailgate edge", area: "body", x: -226, y: -64 },
      { text: "Front tyres at 3 mm, so a pair within the year", area: "wheels", x: 144, y: -8 },
    ],
  },
  {
    id: "saloon-2020",
    body: "saloon",
    name: "Saloon",
    year: 2020,
    paint: "#1d6268",
    fuel: "hybrid",
    gearbox: "automatic",
    seats: 5,
    miles: 51700,
    owners: 1,
    mot: "August 2027",
    price: 14750,
    economy: 57,
    tax: 200,
    faults: [
      { text: "Rear wheel kerbed all the way round", area: "wheels", x: -138, y: -14 },
      { text: "Boot lid repainted, a shade off in sunlight", area: "body", x: -208, y: -94 },
    ],
  },
  {
    id: "carrier-2020",
    body: "carrier",
    name: "People carrier",
    year: 2020,
    paint: "#653f58",
    fuel: "petrol",
    gearbox: "automatic",
    seats: 7,
    miles: 47100,
    owners: 1,
    mot: "December 2027",
    price: 15400,
    economy: 38,
    tax: 200,
    faults: [
      { text: "Dent in the rear door, a scooter did it", area: "body", x: -58, y: -72 },
      { text: "Seven seats, five floor mats", area: "inside", x: 4, y: -44 },
    ],
  },
  {
    id: "tall-2021",
    body: "tall",
    name: "Tall family car",
    year: 2021,
    paint: "#223d66",
    fuel: "electric",
    gearbox: "automatic",
    seats: 5,
    miles: 36800,
    owners: 1,
    mot: "September 2027",
    price: 17900,
    economy: 3.5,
    tax: 200,
    faults: [
      { text: "Goes 190 miles on a charge, not the 245 promised", area: "engine", x: -4, y: -46 },
      { text: "Windscreen chip, filled, still visible", area: "body", x: 50, y: -130 },
    ],
  },
];

export const byId = (id: string) => CARS.find((c) => c.id === id) ?? CARS[0];
export const title = (c: Car) => `${c.name}, ${c.year}`;
/** For the middle of a sentence: "the 2018 city car". */
export const inText = (c: Car) => `${c.year} ${c.name.toLowerCase()}`;
export const number = (n: number) => n.toLocaleString("en-GB");
export const pounds = (n: number) => `£${Math.round(n).toLocaleString("en-GB")}`;
export const pence = (n: number) =>
  `£${n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const ownersText = (n: number) => (n === 1 ? "1 owner" : `${n} owners`);

/** The sixty checks, in five groups. The points add up to 60. */
export const CHECKS: { area: Area; name: string; points: number; text: string }[] = [
  {
    area: "body",
    name: "Body and glass",
    points: 14,
    text: "Every panel by eye and paint gauge, every light, every pane.",
  },
  {
    area: "engine",
    name: "Engine and gearbox",
    points: 13,
    text: "Cold start, warm start, leaks, belts, battery health, all the gears.",
  },
  {
    area: "wheels",
    name: "Brakes and wheels",
    points: 12,
    text: "Pads and discs measured, tyre tread and age, steering play.",
  },
  {
    area: "inside",
    name: "Inside and electrics",
    points: 12,
    text: "Belts, seats, heater, windows, every switch, and the smell.",
  },
  {
    area: "under",
    name: "Underneath",
    points: 9,
    text: "On the ramp with a lamp: rust, exhaust, springs, old repairs.",
  },
];

export const LITRES_PER_GALLON = 4.546;

export function fuelPerMonth(car: Car, miles: number, unitPrice: number) {
  const units = miles / car.economy;
  return car.fuel === "electric" ? units * unitPrice : units * LITRES_PER_GALLON * unitPrice;
}

/** Equal monthly payments. APR is a yearly effective rate, so the monthly rate is its 12th root. */
export function loanPerMonth(amount: number, apr: number, months: number) {
  if (amount <= 0 || months < 1) return 0;
  const rate = (1 + apr / 100) ** (1 / 12) - 1;
  return rate === 0 ? amount / months : (amount * rate) / (1 - (1 + rate) ** -months);
}
