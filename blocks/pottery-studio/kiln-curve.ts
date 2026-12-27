/** One firing: from Friday 06:00, when the gas goes on, to Sunday 10:00, when the door opens. */
export const HOURS = 52;
export const TOP = 1285;
export const TOP_AT = 12.5;
const OFF_AT = 13;

/** Hour, degrees and how fast it climbs there, in degrees an hour. */
const climb: [number, number, number][] = [
  [0, 20, 30],
  [2, 110, 55],
  [6, 565, 70],
  [6.6, 606, 80],
  [9, 925, 105],
  [TOP_AT, TOP, 0],
  [OFF_AT, TOP, 0],
];

/** Degrees at an hour of the firing. */
export function heatAt(hour: number) {
  if (hour >= OFF_AT) return 20 + (TOP - 20) * Math.exp(-(hour - OFF_AT) / 11.3);
  const i = climb.findIndex(([h]) => h > hour) - 1;
  const [[h0, t0, s0], [h1, t1, s1]] = [climb[i], climb[i + 1]];
  const span = h1 - h0;
  const u = (hour - h0) / span;
  const v = 1 - u;
  return v * v * (1 + 2 * u) * t0 + u * u * (1 + 2 * v) * t1 + u * v * span * (v * s0 - u * s1);
}

const days = ["Friday", "Saturday", "Sunday"];
export function clockAt(hour: number) {
  const minutes = Math.round((6 + hour) * 4) * 15;
  const h = Math.floor(minutes / 60);
  return `${days[Math.floor(h / 24)]} ${String(h % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export const degrees = (t: number) => `${Math.round(t).toLocaleString("en-GB")} °C`;

/** What is going on inside at that hour. */
export function newsAt(hour: number) {
  const t = heatAt(hour);
  if (hour < TOP_AT) {
    if (t < 130) return "The last damp leaves as steam, so we take our time.";
    if (t < 540) return "Climbing. Through the spy hole it is still pitch dark.";
    if (t < 606) return "At 573 °C the quartz in the clay shifts. Nobody touches the gas.";
    if (t < 900) return "Dull red, then cherry. That colour is only heat.";
    if (t < 1200) return "We starve the flame of air. Now copper and iron start to turn.";
    return "The glaze is melting and begins to run.";
  }
  if (hour <= OFF_AT) return "The top. Half an hour of holding still, then the gas goes off.";
  if (t > 1000) return "Cooling. The runs stop where they are.";
  if (t > 600) return "The glaze is hard. It still glows, and we still wait.";
  if (t > 540) return "The quartz shifts back. A cold draught now would crack the lot.";
  if (t > 130) return "Dark again. This is when people ask if they may peek. No.";
  return "Warm, not hot. Bring gloves, the door opens at ten.";
}
