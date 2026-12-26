/* Where everything lies, in the units the two boards were carved with. */

export type Hole = { x: number; y: number; hx: number; hy: number; r: number };
export type Plan = { w: number; h: number; holes: Hole[] };

const six = [0, 1, 2, 3, 4, 5];
const cup = (x: number, y: number): Hole => ({ x, y, hx: 0, hy: 0, r: 53 });

/** Lying in front of you: your row is the near one, your store is on the right. */
export const wide: Plan = {
  w: 1000,
  h: 340,
  holes: [
    ...six.map((i) => cup(195 + 122 * i, 236)),
    { x: 922, y: 170, hx: 0, hy: 82, r: 50 },
    ...six.map((i) => cup(195 + 122 * (5 - i), 104)),
    { x: 78, y: 170, hx: 0, hy: 82, r: 50 },
  ],
};

/** The same board turned by a quarter for a phone: your row is on the left, your store below. */
export const tall: Plan = {
  w: 340,
  h: 904,
  holes: [
    ...six.map((i) => cup(104, 172 + 112 * i)),
    { x: 170, y: 840, hx: 82, hy: 0, r: 46 },
    ...six.map((i) => cup(236, 172 + 112 * (5 - i))),
    { x: 170, y: 64, hx: 82, hy: 0, r: 46 },
  ],
};

/** The 48 stones as they lie at the start, four to a cup, colours and shapes mixed. */
export const stones = Array.from({ length: 48 }, (_, i) => {
  const c = Math.floor(i / 4);
  const at = c < 6 ? c : c + 1;
  const angle = (i % 4) * (Math.PI / 2) + at * 0.7;
  const far = 19.5 + ((i * 7) % 5) * 0.5;
  return {
    id: i,
    cup: at,
    dx: Math.round(Math.cos(angle) * far * 10) / 10,
    dy: Math.round(Math.sin(angle) * far * 10) / 10,
    colour: (i * 5 + Math.floor(i / 4)) % 4,
    shape: (i * 3 + Math.floor(i / 7)) % 4,
  };
});
