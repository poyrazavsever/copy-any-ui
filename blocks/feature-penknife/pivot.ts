/**
 * Five tools on one pin. Angles are degrees above the handle: 0 lies in the handle, OPEN is locked.
 * A tool that travels is moved slowly by hand, until the spring in the back takes it and snaps it
 * into its notch.
 */

export const OPEN = 126;
/** The handle points this far below the horizon. */
export const SLOPE = 28;
/** Where the four closed tools rest, so that each still shows its tip. */
const NOTCHES = [44, 32.5, 21, 9.5];
/** How far from a notch the spring takes over. */
const SNAP = 27;
const MASS = [1, 1.15, 0.95, 0.8, 1.7];

type Tool = { a: number; v: number; travels: boolean };
export type Knife = {
  tools: Tool[];
  tilt: { a: number; v: number };
  held: { index: number; angle: number } | null;
};

export function notchOf(index: number, open: number) {
  if (index === open) return OPEN;
  return NOTCHES[index < open ? index : index - 1];
}

const rad = Math.PI / 180;

/** The knife turns in the hand until its weight is balanced over the pin. */
function balance(tools: Tool[]) {
  const pull = tools.reduce((sum, t, i) => sum + MASS[i] * Math.cos((SLOPE - t.a) * rad), 0);
  return Math.max(-7, Math.min(7, (pull - 3.9) * 5));
}

export function rest(open: number): Knife {
  const tools = MASS.map((_, i) => ({ a: notchOf(i, open), v: 0, travels: false }));
  return { tools, tilt: { a: balance(tools), v: 0 }, held: null };
}

/** Moves everything on by `dt` seconds. Says whether anything still moves. */
export function step(knife: Knife, open: number, hover: number, dt: number) {
  const { tools, tilt, held } = knife;
  let busy = false;
  tools.forEach((tool, i) => {
    if (held?.index === i) {
      const v = (held.angle - tool.a) * 26;
      tool.v = v;
      tool.a += v * dt;
      busy = busy || Math.abs(v) > 0.5;
      return;
    }
    let to = notchOf(i, open);
    if (Math.abs(to - tool.a) > SNAP + 6) tool.travels = true;
    if (i === hover && i !== open) to += 4;
    // A closed tool ducks while another one goes past.
    if (!tool.travels && i !== open)
      tools.forEach((other, j) => {
        if (j === i || !(other.travels || held?.index === j)) return;
        const gap = other.a - tool.a;
        to -= Math.sign(gap) * 6 * Math.exp(-((gap / 9) ** 2));
      });
    const left = to - tool.a;
    if (tool.travels && Math.abs(left) > SNAP) {
      const wish = Math.sign(left) * 270;
      tool.v += Math.max(-1100 * dt, Math.min(1100 * dt, wish - tool.v));
    } else {
      const [k, c] = tool.travels ? [1700, 54] : [240, 23];
      tool.v += (left * k - tool.v * c) * dt;
      if (tool.travels && Math.abs(left) < 2) {
        // The click: what the tool loses in speed, the handle feels.
        tilt.v += tool.v * 0.11 * MASS[i];
        tool.travels = false;
      }
    }
    tool.a += tool.v * dt;
    busy = busy || Math.abs(tool.v) > 0.4 || Math.abs(to - tool.a) > 0.05;
  });
  tilt.v += ((balance(tools) - tilt.a) * 120 - tilt.v * 11) * dt;
  tilt.a += tilt.v * dt;
  return busy || Math.abs(tilt.v) > 0.05;
}
