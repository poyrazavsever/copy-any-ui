import s from "./sweet-shop-baklava.module.css";

/** One pistachio square cut through: 25 sheets, nuts, cream, 15 sheets. Drawn from a fixed seed. */

const W = 1700;
const H = 560;
const ABOVE = 25;
const BELOW = 15;
const Y = { top: 14, nuts: 286, cream: 388, base: 418, end: 552 };

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const f = (n: number) => Math.round(n);

/** A wavy sheet; everything below its line is painted, and the next sheet covers it. */
function sheet(y: number, sway: number) {
  const x0 = f(rnd() * 16);
  let d = `M${x0} ${f(y + rnd() * sway)}`;
  for (let x = 100; x <= W; x += 100) {
    d += `Q${x - 50 + f((rnd() - 0.5) * 30)} ${f(y + (rnd() - 0.5) * sway * 2)} ${x} ${f(y + (rnd() - 0.5) * sway)}`;
  }
  return { d: `${d}V${H}H${x0}Z` };
}

const GOLD = ["#f7c04f", "#eda32f", "#ffd57a", "#e8952a"];
const SOAKED = ["#d9801d", "#c26a16", "#e2932b"];

const upper = Array.from({ length: ABOVE }, (_, i) => ({
  ...sheet(Y.top + (i * (Y.nuts - Y.top)) / ABOVE, 11 - i * 0.3),
  fill: i < 2 ? "#c9741d" : GOLD[i % 4],
}));
const lower = Array.from({ length: BELOW }, (_, i) => ({
  ...sheet(Y.base + (i * (Y.end - Y.base)) / BELOW, 4),
  fill: SOAKED[i % 3],
}));
const cream = sheet(Y.cream, 8);
const nuts = sheet(Y.nuts, 7);

const BITS = Array.from({ length: 150 }, (_, i) => ({
  x: f(14 + (i / 150) * W),
  y: f(Y.nuts + 16 + rnd() * 78),
  r: f(rnd() * 360),
  k: (0.7 + rnd() * 0.75).toFixed(1),
  fill: ["#a9c340", "#87a62b", "#c3d765", "#95b433"][i % 4],
}));

/** Shares of the height, so each note stands level with its layer. */
const NOTES = [
  {
    size: "51%",
    title: "25 sheets on top",
    text: "Wheat flour, egg, water and salt, with clarified butter between each one.",
  },
  { size: "18.5%", title: "Pistachio", text: "Coarsely ground, no sugar." },
  { size: "5.5%", title: "", text: "" },
  {
    size: "25%",
    title: "15 sheets below",
    text: "They hold the syrup: sugar, water, a little lemon.",
  },
];

export function Layers() {
  return (
    <div className={s.cut}>
      <ol>
        {NOTES.map((n) => (
          <li key={n.size} style={{ height: n.size }}>
            {n.title ? (
              <>
                <h3>{n.title}</h3>
                <p>{n.text}</p>
              </>
            ) : (
              <h3>Semolina cream</h3>
            )}
          </li>
        ))}
      </ol>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMinYMin slice"
        role="img"
        aria-label="A pistachio square cut through: 25 thin golden sheets, green pistachio, a line of cream and 15 sheets dark with syrup"
      >
        {upper.map((u) => (
          <path key={u.d} d={u.d} fill={u.fill} stroke="#a8590f" strokeWidth="1.6" />
        ))}
        <path d={nuts.d} fill="#58751a" />
        {BITS.map((b) => (
          <path
            key={`${b.x} ${b.y}`}
            d="M-15-6L-3-15L13-9L16 5L4 14L-12 10Z"
            transform={`translate(${b.x} ${b.y})rotate(${b.r})scale(${b.k})`}
            fill={b.fill}
          />
        ))}
        <path d={cream.d} fill="#fff3d9" />
        {lower.map((u) => (
          <path key={u.d} d={u.d} fill={u.fill} stroke="#7f3c0a" strokeWidth="1.6" />
        ))}
      </svg>
    </div>
  );
}
