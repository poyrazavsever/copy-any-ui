import { useId } from "react";
import { INSIDE } from "./broth";
import { type Dish, heats } from "./data";
import s from "./product-jar.module.css";

const GLASS =
  "M146 132 L146 160 C146 180 94 180 94 234 L94 612 Q94 664 150 670 Q300 692 450 670 Q506 664 506 612 L506 234 C506 180 454 180 454 160 L454 132Z";
const LABEL = "M94 322 Q300 356 506 322 L506 562 Q300 596 94 562Z";

const at = (i: number, k: number) => {
  const v = Math.sin(i * 91.7 + k * 47.3) * 9631.7;
  return v - Math.floor(v);
};
const tones = ["#c92a10", "#8c1207", "#e2521f", "#d98a2e", "#f0b24e", "#a81a0a", "#5c1a0e"];

/** A spoonful of crisp, seen from above: fixed scatter, used on every dish and in the small jars. */
const spoonful = Array.from({ length: 64 }, (_, i) => {
  const a = at(i, 1) * Math.PI * 2;
  const d = at(i, 2) ** 0.7 * 88;
  const size = 5 + at(i, 3) * 8;
  const n = 5;
  const shape = Array.from({ length: n }, (_, k) => {
    const b = (k / n) * Math.PI * 2 + at(i, 9);
    const r = size * (0.6 + at(i, k + 10) * 0.55);
    const x = 100 + Math.cos(a) * d + Math.cos(b) * r;
    const y = 100 + Math.sin(a) * d * 0.86 + Math.sin(b) * r * 0.72;
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join("L");
  return { shape: `M${shape}Z`, fill: tones[Math.floor(at(i, 4) * tones.length)] };
});

/** Lid ridges, closer together towards the sides because the lid is round. */
const ridges = Array.from({ length: 45 }, (_, i) => {
  const x = 300 + Math.sin(((i - 22) / 22.6) * (Math.PI / 2)) * 164;
  const sag = 20 * Math.sqrt(Math.max(0, 1 - ((x - 300) / 164) ** 2));
  return `M${x.toFixed(1)} ${(62 + sag).toFixed(1)}V${(112 + sag).toFixed(1)}`;
}).join("");

/** Shared drawings and colours. One copy on the page. */
export function Drawings() {
  return (
    <svg width="0" height="0" className={s.defs} aria-hidden="true">
      <defs>
        <linearGradient id="jar-gold" x1="0" x2="1">
          <stop offset="0" stopColor="#7d5418" />
          <stop offset="0.1" stopColor="#c9963c" />
          <stop offset="0.24" stopColor="#ffeaae" />
          <stop offset="0.38" stopColor="#d5a146" />
          <stop offset="0.62" stopColor="#b57f2b" />
          <stop offset="0.8" stopColor="#efcb7c" />
          <stop offset="0.92" stopColor="#a56f22" />
          <stop offset="1" stopColor="#6d4611" />
        </linearGradient>
        <linearGradient id="jar-lid-top" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff0c0" />
          <stop offset="0.55" stopColor="#dcac52" />
          <stop offset="1" stopColor="#f3d489" />
        </linearGradient>
        <linearGradient id="jar-air" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5b1a08" stopOpacity="0.75" />
          <stop offset="1" stopColor="#b2441c" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="jar-round" x1="0" x2="1">
          <stop offset="0" stopColor="#3a1206" stopOpacity="0.5" />
          <stop offset="0.12" stopColor="#3a1206" stopOpacity="0.14" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.16" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.78" stopColor="#3a1206" stopOpacity="0.06" />
          <stop offset="1" stopColor="#3a1206" stopOpacity="0.56" />
        </linearGradient>
        <linearGradient id="jar-shine" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.65" />
        </linearGradient>
        <clipPath id="jar-label-cut">
          <path d={LABEL} />
        </clipPath>
        <path id="jar-name-line" d="M94 494 Q300 528 506 494" />
        <path id="jar-heat-line" d="M94 551 Q300 585 506 551" />
        <symbol id="jar-crisp" viewBox="0 0 200 200" overflow="visible">
          {spoonful.map((b) => (
            <path key={b.shape} d={b.shape} fill={b.fill} />
          ))}
        </symbol>
        <symbol id="jar-lid" viewBox="0 0 600 720" overflow="visible">
          <path
            d="M136 56 L136 116 Q136 122 142 124 Q300 160 458 124 Q464 122 464 116 L464 56Z"
            fill="url(#jar-gold)"
          />
          <path d={ridges} stroke="#5a3708" strokeOpacity="0.34" strokeWidth="2.4" fill="none" />
          <path
            d="M136 112 Q300 152 464 112 L464 116 Q464 122 458 124 Q300 160 142 124 Q136 122 136 116Z"
            fill="#4b2d06"
            opacity="0.35"
          />
          <ellipse cx="300" cy="56" rx="164" ry="21" fill="url(#jar-lid-top)" />
          <ellipse
            cx="300"
            cy="55"
            rx="146"
            ry="16"
            fill="none"
            stroke="#93651d"
            strokeOpacity="0.5"
            strokeWidth="2"
          />
        </symbol>
        <symbol id="jar-front" viewBox="0 0 600 720" overflow="visible">
          <path d={GLASS} fill="url(#jar-round)" />
          <path d={GLASS} fill="none" stroke="#ffd9b0" strokeOpacity="0.5" strokeWidth="3" />
          <path
            d="M118 246 C118 222 132 208 148 200 L156 206 C140 216 132 228 132 250 L132 602 Q132 622 142 634 L132 636 Q118 626 118 606Z"
            fill="url(#jar-shine)"
          />
          <path
            d="M474 246 Q474 226 462 214 Q484 224 484 250 L484 600 Q484 616 478 624 Q474 616 474 600Z"
            fill="#fff"
            opacity="0.3"
          />
          <path
            d="M150 652 Q300 674 450 652"
            fill="none"
            stroke="#ffc79a"
            strokeOpacity="0.55"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="jar-small" viewBox="0 0 600 720" overflow="visible">
          <path d={GLASS} fill="#7a1a07" />
          <svg
            x="96"
            y="182"
            width="408"
            height="170"
            viewBox="24 50 152 96"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <use href="#jar-crisp" />
          </svg>
          <svg
            x="96"
            y="540"
            width="408"
            height="124"
            viewBox="30 50 140 60"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <use href="#jar-crisp" />
          </svg>
          <Label heat={2} still />
          <use href="#jar-front" />
          <use href="#jar-lid" />
        </symbol>
      </defs>
    </svg>
  );
}

const mouths = [
  "M284 372 Q300 380 316 372",
  "M282 370 Q300 386 318 370",
  "M284 372 Q300 392 316 372Z",
  "M286 378 Q300 366 314 378 Q300 392 286 378Z",
  "M282 382 Q287 366 300 366 Q313 366 318 382 Q300 372 282 382Z",
];

/** The label, with a flame whose face tells you what you are in for. */
export function Label({ heat, still }: { heat: number; still?: boolean }) {
  return (
    <g>
      <path d={LABEL} fill="#fff4dc" />
      <g clipPath="url(#jar-label-cut)">
        <path className={s.band} d="M94 516 Q300 550 506 516 L506 600 L94 600Z" />
      </g>
      <text className={s.labelName} textAnchor="middle">
        <textPath href="#jar-name-line" startOffset="50%">
          Crackle
        </textPath>
      </text>
      {!still && (
        <text className={s.labelHeat} textAnchor="middle">
          <textPath href="#jar-heat-line" startOffset="50%">
            {heats[heat].name}
          </textPath>
        </text>
      )}
      <g className={s.flame}>
        <path
          className={s.band}
          d="M300 266 C306 294 346 306 350 350 C354 394 328 412 300 412 C272 412 246 394 250 350 C252 330 264 322 270 306 C276 314 280 318 282 324 C290 306 292 288 300 266Z"
          stroke="#fff4dc"
          strokeWidth="9"
          strokeLinejoin="round"
          paintOrder="stroke"
        />
        <g fill="#2a130c">
          {heat === 4 ? (
            <path
              d="M272 344 L286 352 L272 360 M328 344 L314 352 L328 360"
              fill="none"
              stroke="#2a130c"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <>
              <ellipse cx="281" cy="352" rx={heat === 3 ? 7 : 5.5} ry={[3, 5.5, 6.5, 8.5][heat]} />
              <ellipse cx="319" cy="352" rx={heat === 3 ? 7 : 5.5} ry={[3, 5.5, 6.5, 8.5][heat]} />
            </>
          )}
          <path
            d={mouths[heat]}
            fill={heat < 2 ? "none" : "#2a130c"}
            stroke="#2a130c"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        {heat > 2 && (
          <path
            d="M341 318 Q352 334 343 340 Q333 336 341 318Z"
            fill="#fff"
            stroke="#2a130c"
            strokeWidth="3"
          />
        )}
      </g>
    </g>
  );
}

export function GlassBack() {
  return (
    <>
      <path d={GLASS} fill="#f6c9a0" opacity="0.55" />
      <path d={INSIDE} fill="url(#jar-air)" />
    </>
  );
}

export function SmallJar() {
  return (
    <svg viewBox="60 20 480 690" aria-hidden="true">
      <use href="#jar-small" width="600" height="720" />
    </svg>
  );
}

/** Noodles are the same soft loop, turned round the bowl again and again. */
const strands = Array.from({ length: 26 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const d = 18 + (i % 9) * 9;
  return {
    x: Math.round(200 + Math.cos(a) * d),
    y: Math.round(200 + Math.sin(a) * d),
    turn: Math.round((i * 67) % 360),
    size: 0.7 + (i % 5) * 0.12,
  };
});

function Egg() {
  return (
    <>
      <rect width="400" height="400" fill="#ffc53d" />
      <ellipse cx="208" cy="216" rx="162" ry="160" fill="#b97d00" opacity="0.35" />
      <circle cx="200" cy="200" r="160" fill="#fffaf0" />
      <circle cx="200" cy="200" r="122" fill="#f4eadb" />
      <path
        d="M118 172 C126 122 176 132 204 116 C244 96 292 124 290 168 C290 192 314 214 296 246 C278 282 236 268 208 284 C172 300 134 280 122 250 C112 226 110 204 118 172Z"
        fill="#d9a25c"
      />
      <path
        d="M125 174 C134 130 178 140 206 123 C244 105 285 130 283 169 C283 194 305 215 289 242 C272 274 234 261 206 277 C173 291 140 273 129 247 C119 224 119 202 125 174Z"
        fill="#fffdf6"
      />
      <circle cx="222" cy="190" r="47" fill="#f08c00" />
      <circle cx="220" cy="187" r="45" fill="#ffab1a" />
      <path
        d="M190 172 Q200 152 222 152"
        stroke="#fff3c9"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M112 214 C128 188 152 206 172 200 C194 196 206 214 198 232 C202 250 220 256 210 272 C196 290 178 276 164 290 C148 300 136 286 134 272 C118 268 104 254 110 240 C104 230 106 222 112 214Z"
        fill="#d8481a"
        opacity="0.88"
      />
      <use href="#jar-crisp" x="112" y="198" width="90" height="90" />
      <g fill="#d8481a">
        <circle cx="96" cy="238" r="7" />
        <circle cx="104" cy="264" r="4" />
        <circle cx="230" cy="262" r="6" />
        <circle cx="176" cy="304" r="5" />
      </g>
    </>
  );
}

function Noodles() {
  const cut = useId();
  return (
    <>
      <rect width="400" height="400" fill="#f4511e" />
      <ellipse cx="208" cy="216" rx="164" ry="162" fill="#8f2403" opacity="0.4" />
      <circle cx="200" cy="200" r="162" fill="#1f3a5f" />
      <circle cx="200" cy="200" r="148" fill="#fdf6e6" />
      <circle cx="200" cy="200" r="138" fill="#7e1f08" />
      <clipPath id={cut}>
        <circle cx="200" cy="200" r="138" />
      </clipPath>
      <g fill="none" strokeLinecap="round" clipPath={`url(#${cut})`}>
        {strands.map((n) => (
          <g
            key={`${n.x}-${n.turn}`}
            transform={`translate(${n.x} ${n.y}) rotate(${n.turn}) scale(${n.size})`}
          >
            <path
              d="M-62 10 C-40 -40 30 -44 54 -6 C70 24 20 44 -14 26"
              stroke="#c77f26"
              strokeWidth="15"
            />
            <path
              d="M-62 10 C-40 -40 30 -44 54 -6 C70 24 20 44 -14 26"
              stroke="#ffd27a"
              strokeWidth="11"
            />
            <path d="M-56 2 C-36 -38 22 -42 46 -10" stroke="#ffe9b4" strokeWidth="3" />
          </g>
        ))}
      </g>
      <use href="#jar-crisp" x="128" y="128" width="136" height="136" />
      <g fill="none" stroke="#4d9a3a" strokeWidth="6">
        <circle cx="128" cy="182" r="9" />
        <circle cx="148" cy="264" r="8" />
        <circle cx="264" cy="138" r="9" />
        <circle cx="284" cy="222" r="8" />
        <circle cx="238" cy="280" r="9" />
        <circle cx="182" cy="112" r="8" />
      </g>
      <g strokeLinecap="round" strokeWidth="11">
        <path d="M262 232 L420 6" stroke="#5a1402" opacity="0.35" transform="translate(9 13)" />
        <path d="M248 224 L396 -10" stroke="#ffc53d" />
        <path d="M268 236 L424 22" stroke="#ffc53d" />
      </g>
    </>
  );
}

function IceCream() {
  return (
    <>
      <rect width="400" height="400" fill="#ff9fb0" />
      <ellipse cx="208" cy="216" rx="150" ry="148" fill="#b3405a" opacity="0.32" />
      <circle cx="200" cy="200" r="148" fill="#2e6b5c" />
      <circle cx="200" cy="200" r="133" fill="#24564a" />
      {[
        [146, 168],
        [256, 164],
        [202, 258],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path
            d="M-60 0 C-66 14 -58 26 -48 26 C-50 42 -36 52 -26 46 C-20 62 0 64 6 54 C18 64 34 56 34 44 C50 46 60 32 54 20 C66 12 64 -2 58 -8Z"
            fill="#f6dfa8"
          />
          <circle r="56" fill="#e8c987" />
          <circle r="54" cx="-1" cy="-3" fill="#fff0c9" />
          <path
            d="M-1 -57 A54 54 0 0 1 -1 51 A70 70 0 0 0 -1 -57Z"
            fill="#f3daa0"
            transform="rotate(35)"
          />
          <path
            d="M-38 -16 A40 40 0 0 1 -14 -40"
            stroke="#fff"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <path
        d="M146 158 C158 132 190 146 206 148 C232 142 262 146 260 172 C262 196 238 194 232 212 C232 240 214 246 204 226 C196 208 176 214 160 202 C140 194 138 176 146 158Z"
        fill="#d8481a"
        opacity="0.88"
      />
      <use href="#jar-crisp" x="148" y="130" width="112" height="98" />
      <g transform="rotate(38 300 300)">
        <rect x="294" y="306" width="18" height="150" rx="9" fill="#b3405a" opacity="0.4" />
        <path
          d="M282 262 C282 236 318 236 318 262 C318 288 306 296 306 310 L308 440 Q300 448 292 440 L294 310 C294 296 282 288 282 262Z"
          fill="#ffd98a"
        />
        <ellipse cx="300" cy="264" rx="11" ry="17" fill="#e5b04f" />
      </g>
    </>
  );
}

export function Plate({ dish }: { dish: Dish }) {
  return (
    <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {dish === "egg" ? <Egg /> : dish === "noodles" ? <Noodles /> : <IceCream />}
    </svg>
  );
}
