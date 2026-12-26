/* One day in the hall: the way of the sun and the four concerts that follow it. */

export const DAWN = 10.5;
export const DUSK = 20.5;

export type Concert = {
  hour: number;
  time: string;
  title: string;
  music: string;
  price: number;
};

export const concerts: Concert[] = [
  { hour: 11, time: "11:00", title: "Five winds", music: "Nielsen, Wind Quintet", price: 12 },
  { hour: 14, time: "14:00", title: "One piano", music: "Schubert, Impromptus op. 90", price: 14 },
  { hour: 17, time: "17:00", title: "Cello alone", music: "Bach, Suites 1 and 3", price: 14 },
  {
    hour: 19.5,
    time: "19:30",
    title: "Four strings",
    music: "Haydn, the “Sunrise” Quartet",
    price: 18,
  },
];

/** The concert closest to an hour. */
export const nearest = (hour: number) =>
  concerts.reduce(
    (best, c, i) => (Math.abs(c.hour - hour) < Math.abs(concerts[best].hour - hour) ? i : best),
    0,
  );

export const clock = (hour: number) => {
  const five = Math.round(hour * 12) * 5;
  return `${Math.floor(five / 60)}:${String(five % 60).padStart(2, "0")}`;
};

/** Height of the sun over the horizon in degrees. */
export const height = (hour: number) => 57 * Math.sin((Math.PI * (hour - 5)) / 16) ** 1.9;

/** Unit vector from the room to the sun: x out through the window wall, y up, z away from us. */
export function sunAt(hour: number): [number, number, number] {
  const up = (height(hour) * Math.PI) / 180;
  const side = (25 * (1 - Math.exp((13.8 - hour) / 4)) * Math.PI) / 180;
  return [Math.cos(up) * Math.cos(side), Math.sin(up), -Math.cos(up) * Math.sin(side)];
}
