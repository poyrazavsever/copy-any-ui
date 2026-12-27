import { dice, outline } from "./grains";
import s from "./product-spice.module.css";
import { blendOf, css, type Rgb, rgbOf, type Spice, spices } from "./spices";

/** A small dish of one spice, seen from above. */
function drawDish(spice: Spice) {
  const rnd = dice(spice.name.length * 7919 + spice.pence);
  const base = rgbOf(spice.colour);
  const tones: Rgb[] = [
    blendOf(base, [40, 0, 20], 0.3),
    base,
    blendOf(base, [255, 246, 214], 0.28),
  ];
  const size = spice.kind === "powder" ? 4.4 : spice.kind === "clove" ? 6.4 : 5.4;
  const count = spice.kind === "powder" ? 40 : 21;
  return tones.map((tone) => {
    let d = "";
    for (let i = 0; i < count; i++) {
      const r = Math.sqrt(rnd()) * 26;
      const a = rnd() * Math.PI * 2;
      d += outline(spice.kind, 32 + Math.cos(a) * r, 32 + Math.sin(a) * r, size, rnd() * 6.3, rnd);
    }
    return { colour: css(tone), d };
  });
}
const dishes = new Map(spices.map((spice) => [spice.id, drawDish(spice)]));

export function Dish({ spice }: { spice: Spice }) {
  return (
    <svg className={s.dish} viewBox="0 0 64 64" aria-hidden="true">
      <circle className={s.dishRim} cx="32" cy="32" r="32" />
      <circle cx="32" cy="32" r="27" fill={css(blendOf(rgbOf(spice.colour), [40, 0, 20], 0.42))} />
      {dishes.get(spice.id)?.map((row) => (
        <path key={row.colour} d={row.d} fill={row.colour} />
      ))}
      <circle className={s.dishEdge} cx="32" cy="32" r="29.5" />
    </svg>
  );
}

/** The tin. Its band has the colour of the mix, its label the name you give it. */
export function Tin({ name, colour, grams }: { name: string; colour: string; grams: number }) {
  const size = Math.min(47, 390 / Math.max(6, name.length));
  return (
    <svg className={s.tin} viewBox="0 0 300 330" aria-hidden="true">
      <defs>
        <linearGradient id="product-spice-round">
          <stop offset="0" stopColor="#3a0524" stopOpacity=".34" />
          <stop offset=".16" stopColor="#3a0524" stopOpacity=".05" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".3" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset=".8" stopColor="#3a0524" stopOpacity=".07" />
          <stop offset="1" stopColor="#3a0524" stopOpacity=".36" />
        </linearGradient>
      </defs>
      <ellipse className={s.tinShade} cx="160" cy="302" rx="136" ry="22" />
      <path className={s.tinBody} d="M22 58v230c0 16 57 28 128 28s128-12 128-28V58Z" />
      <path
        d="M22 214v74c0 16 57 28 128 28s128-12 128-28v-74c0 16-57 28-128 28S22 230 22 214Z"
        fill={colour}
      />
      <path d="M22 58v230c0 16 57 28 128 28s128-12 128-28V58Z" fill="url(#product-spice-round)" />
      <path className={s.lidSide} d="M14 40v24c0 17 61 31 136 31s136-14 136-31V40Z" />
      <path d="M14 40v24c0 17 61 31 136 31s136-14 136-31V40Z" fill="url(#product-spice-round)" />
      <ellipse className={s.lidTop} cx="150" cy="40" rx="136" ry="30" />
      <ellipse className={s.lidDip} cx="150" cy="41.5" rx="120" ry="24" />
      <text className={s.tinName} x="150" y="170" fontSize={size} textAnchor="middle">
        {name}
      </text>
      <text className={s.tinGrams} x="150" y="201" textAnchor="middle">
        {grams} g
      </text>
    </svg>
  );
}
