import type { ReactNode } from "react";
import type { Filling } from "./shop";

/* Everything is drawn once, from above, light from the top, and reused with <use>. */

const OUTER =
  "M3 65C34 60 62 43 104 27C160 9 240 6 320 6S480 9 536 27C578 43 606 60 637 65C606 70 578 87 536 103C480 121 400 124 320 124S160 121 104 103C62 87 34 70 3 65Z";
const INNER =
  "M64 65C96 52 122 42 160 36C210 28 260 27 320 27S430 28 480 36C518 42 544 52 576 65C544 78 518 88 480 94C430 102 380 103 320 103S210 102 160 94C122 88 96 78 64 65Z";

/** The same "random" numbers on the server and in the browser. */
function dice(seed: number) {
  let n = (seed * 48271 * 16807) % 2147483647;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

/** Scatter over a round lahmacun, evenly by area. */
function sprinkle(seed: number, count: number) {
  const next = dice(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const r = 78 * Math.sqrt((i + 0.5) / count);
    const turn = i * 2.4 + next();
    const dx = Math.round((next() * 2 - 1) * 5);
    const dy = Math.round((next() * 2 - 1) * 5);
    d += `M${Math.round(100 + r * Math.cos(turn))} ${Math.round(100 + r * Math.sin(turn))}l${dx} ${dy || 1}`;
  }
  return d;
}

/** Scatter of short round strokes inside the opening: one path, many crumbs. */
function crumbs(seed: number, count: number, long = 4) {
  const next = dice(seed);
  const [from, to] = [84, 556];
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = from + ((i + next()) / count) * (to - from);
    const half = 35 * (1 - Math.abs((x - 320) / 256) ** 2.4);
    const y = 65 + (next() * 2 - 1) * half;
    const dx = Math.round((next() * 2 - 1) * long);
    const dy = Math.round((next() * 2 - 1) * long);
    d += `M${Math.round(x)} ${Math.round(y)}l${dx} ${dy || 1}`;
  }
  return d;
}

function Crumbs({ d, color, width }: { d: string; color: string; width: number }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />;
}

const SLICES = [104, 142, 180, 219, 258, 297, 336, 375, 414, 453, 492, 530];

function Cheese({ seed }: { seed: number }) {
  return (
    <>
      <path d={INNER} fill="#f6c244" />
      <Crumbs d={crumbs(seed, 34, 14)} color="#ffdc77" width={13} />
      <Crumbs d={crumbs(seed + 9, 20, 6)} color="#e59a2c" width={9} />
      <Crumbs d={crumbs(seed + 23, 15, 3)} color="#b8651f" width={5} />
    </>
  );
}

function Mince({ seed }: { seed: number }) {
  return (
    <>
      <path d={INNER} fill="#7d3018" />
      <Crumbs d={crumbs(seed, 120, 4)} color="#a4482a" width={9} />
      <Crumbs d={crumbs(seed + 5, 90, 3)} color="#c4693f" width={6} />
      <Crumbs d={crumbs(seed + 17, 34, 5)} color="#d8371f" width={7} />
      <Crumbs d={crumbs(seed + 31, 34, 5)} color="#5f9132" width={5} />
    </>
  );
}

const FILLINGS: Record<Filling, ReactNode> = {
  kiymali: <Mince seed={71} />,
  kasarli: <Cheese seed={211} />,
  yumurtali: (
    <>
      <Cheese seed={97} />
      <use href="#po-egg" x="212" y="65" />
      <use href="#po-egg" x="428" y="65" />
    </>
  ),
  ispanakli: (
    <>
      <path d={INNER} fill="#24511f" />
      <Crumbs d={crumbs(311, 80, 11)} color="#3b7a2b" width={10} />
      <Crumbs d={crumbs(47, 46, 9)} color="#5d9c3c" width={5} />
      <Crumbs d={crumbs(89, 30, 4)} color="#fff6df" width={10} />
      <Crumbs d={crumbs(15, 14, 4)} color="#eccf92" width={5} />
    </>
  ),
  sucuklu: (
    <>
      <Cheese seed={401} />
      {SLICES.map((x, i) => (
        <use key={x} href="#po-slice" x={x} y={x < 120 || x > 520 ? 65 : i % 2 ? 53 : 77} />
      ))}
    </>
  ),
  karisik: (
    <>
      <Mince seed={163} />
      <Crumbs d={crumbs(53, 26, 13)} color="#f6c244" width={12} />
      {[128, 178, 226, 414, 462, 512].map((x, i) => (
        <use key={x} href="#po-slice" x={x} y={i % 2 ? 54 : 74} />
      ))}
      <Crumbs d={crumbs(29, 18, 12)} color="#4f8f2d" width={6} />
      <use href="#po-egg" x="320" y="65" />
    </>
  ),
};

export function ArtDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", overflow: "hidden" }}
    >
      <defs>
        <linearGradient id="po-gold" x2="0" y2="1">
          <stop stopColor="#f4c470" />
          <stop offset=".55" stopColor="#e3a044" />
          <stop offset="1" stopColor="#c97c2a" />
        </linearGradient>
        <linearGradient id="po-toast">
          <stop stopColor="#7e3f14" stopOpacity=".85" />
          <stop offset=".17" stopColor="#a75c1f" stopOpacity="0" />
          <stop offset=".83" stopColor="#a75c1f" stopOpacity="0" />
          <stop offset="1" stopColor="#7e3f14" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id="po-dough" x2="0" y2="1">
          <stop stopColor="#fffaf0" />
          <stop offset="1" stopColor="#ecd9b4" />
        </linearGradient>
        <clipPath id="po-opening">
          <path d={INNER} />
        </clipPath>
        <clipPath id="po-left">
          <path d="M0 0H327L313 130H0Z" />
        </clipPath>
        <clipPath id="po-right">
          <path d="M327 0H640V130H313Z" />
        </clipPath>

        <g id="po-egg">
          <path
            d="M-40 2C-42-20-18-30 4-28C30-30 46-14 42 4C44 24 20 30-2 28C-24 31-40 20-40 2Z"
            fill="#fffaf0"
          />
          <circle cx="1" r="17" fill="#f59a12" />
          <path
            d="M-9-5A11 11 0 0 1 2-12"
            fill="none"
            stroke="#ffd989"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </g>
        <g id="po-slice">
          <circle r="19" cy="2" fill="#6d1c10" opacity=".45" />
          <circle r="18" fill="#a93420" />
          <path
            d="M-8-6h1M4-9h1M9 1h1M-2 2h1M-10 6h1M3 10h1"
            stroke="#e08a63"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>

        <symbol id="po-shade" viewBox="0 0 640 130">
          <path d={OUTER} fill="#0b3a42" />
        </symbol>
        <symbol id="po-raw" viewBox="0 0 640 130">
          <path d={OUTER} fill="url(#po-dough)" />
          <path d={INNER} fill="none" stroke="#d5bb8b" strokeWidth="5" />
        </symbol>
        <symbol id="po-baked" viewBox="0 0 640 130">
          <path d={OUTER} fill="url(#po-gold)" />
          <path d={OUTER} fill="url(#po-toast)" />
          <path
            d="M112 32C166 15 244 12 320 12S474 15 528 32"
            fill="none"
            stroke="#ffe2a3"
            strokeWidth="5"
            strokeLinecap="round"
            opacity=".8"
          />
          <path
            d="M128 27l14-3M208 18l22-1M356 15l16 1M446 19l24 3M152 105l18 3M262 114l26 1M398 113l18-1M492 105l14-4"
            stroke="#9c5519"
            strokeWidth="6"
            strokeLinecap="round"
            opacity=".6"
          />
          <path
            d="M46 57q9 8 1 16M60 50q11 15 1 30M594 57q-9 8-1 16M580 50q-11 15-1 30"
            fill="none"
            stroke="#7e3f14"
            strokeWidth="3"
            strokeLinecap="round"
            opacity=".6"
          />
          <path d={INNER} fill="none" stroke="#8d4a16" strokeWidth="5" />
        </symbol>
        {(Object.keys(FILLINGS) as Filling[]).map((id) => (
          <symbol key={id} id={`po-${id}`} viewBox="0 0 640 130">
            <g clipPath="url(#po-opening)">
              {FILLINGS[id]}
              <path d={INNER} fill="none" stroke="#5a2408" strokeWidth="9" opacity=".28" />
            </g>
          </symbol>
        ))}
        <symbol id="po-flour" viewBox="0 0 640 130">
          <path d={INNER} fill="#fff4dc" opacity=".34" />
        </symbol>

        <symbol id="po-lahmacun" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="95" fill="url(#po-gold)" />
          <circle cx="100" cy="100" r="83" fill="#a94b26" />
          <Crumbs d={sprinkle(131, 90)} color="#c8653a" width={9} />
          <Crumbs d={sprinkle(77, 60)} color="#7d2c14" width={5} />
          <Crumbs d={sprinkle(19, 34)} color="#6fa03a" width={5} />
          <path
            d="M20 66l7-13M176 60l5 12M62 184l14 5M170 156l-8 9M12 118l2 10"
            stroke="#7e3f14"
            strokeWidth="7"
            strokeLinecap="round"
            opacity=".65"
          />
        </symbol>
      </defs>
    </svg>
  );
}

/** One long boat, baked and cut. The cuts take the colour of the table through --cut. */
export function Boat({
  filling,
  second,
  pieces = 1,
  className,
  title,
}: {
  filling: Filling;
  second?: Filling;
  pieces?: number;
  className?: string;
  title: string;
}) {
  const cuts = Array.from({ length: pieces - 1 }, (_, i) =>
    Math.round(24 + ((i + 1) * 592) / pieces),
  );
  return (
    <svg className={className} viewBox="0 0 640 142" role="img" aria-label={title}>
      <use href="#po-shade" y="9" width="640" height="130" opacity=".2" />
      <use href="#po-baked" width="640" height="130" />
      {second ? (
        <>
          <g clipPath="url(#po-left)">
            <use href={`#po-${filling}`} width="640" height="130" />
          </g>
          <g clipPath="url(#po-right)">
            <use href={`#po-${second}`} width="640" height="130" />
          </g>
        </>
      ) : (
        <use href={`#po-${filling}`} width="640" height="130" />
      )}
      {cuts.map((x) => (
        <path key={x} d={`M${x + 7} 0L${x - 7} 142`} stroke="var(--cut)" strokeWidth="5" />
      ))}
    </svg>
  );
}

/** A round window onto a filling, for the choice buttons. */
export function Swatch({ filling, className }: { filling: Filling; className?: string }) {
  return (
    <svg className={className} viewBox="286 31 68 68" aria-hidden="true">
      <use
        href={`#po-${filling}`}
        width="640"
        height="130"
        x={filling === "yumurtali" ? 108 : filling === "karisik" ? 62 : 0}
      />
    </svg>
  );
}
