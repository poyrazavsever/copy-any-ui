import type { ReactNode } from "react";
import type { ProduceId } from "./shop";

/* Flat produce, light from the upper left. Round things are about 92 wide around 0,0;
   long things stand upright from -80 to 90, because the crate hides their lower end. */

/** The shaded side of a circle. */
const shade = (r: number) => {
  const a = Math.round(r * 7.07) / 10;
  const b = Math.round(r * 13.7) / 10;
  return `M${a} ${-a}A${r} ${r} 0 0 1 ${-a} ${a}A${b} ${b} 0 0 0 ${a} ${-a}Z`;
};

const ART: Record<ProduceId, ReactNode> = {
  apple: (
    <>
      <path
        d="M0-32C-12-44-46-42-46-4C-46 28-24 46-10 46C-4 46-4 43 0 43C4 43 4 46 10 46C24 46 46 28 46-4C46-42 12-44 0-32Z"
        fill="#dc3b32"
      />
      <path
        d="M29-37C41-31 46-19 46-4C46 28 24 46 10 46C4 46 4 43 0 43C26 34 42 0 29-37Z"
        fill="#ad2230"
      />
      <path d="M0-30C0-42 4-50 11-55" fill="none" stroke="#5b3a22" strokeWidth="6" />
      <ellipse cx="-25" cy="-12" rx="7" ry="13" transform="rotate(22 -25 -12)" fill="#f58a74" />
    </>
  ),
  pear: (
    <>
      <path
        d="M0-58C-16-58-19-40-23-24C-27-8-44 2-44 22C-44 42-22 50 0 50C22 50 44 42 44 22C44 2 27-8 23-24C19-40 16-58 0-58Z"
        fill="#c3d242"
      />
      <path
        d="M10-55C18-49 20-36 23-24C27-8 44 2 44 22C44 42 22 50 0 50C30 38 30 8 18-12C10-26 12-42 10-55Z"
        fill="#94a628"
      />
      <path d="M0-56C0-66 4-72 10-76" fill="none" stroke="#5b3a22" strokeWidth="6" />
      <ellipse cx="-24" cy="16" rx="7" ry="12" transform="rotate(20 -24 16)" fill="#e6ee93" />
    </>
  ),
  plum: (
    <>
      <ellipse rx="40" ry="46" fill="#7d3594" />
      <path
        d="M27-34C38-25 40-12 40 0C40 26 22 46 0 46C-8 46-16 43-22 38C18 34 36 2 27-34Z"
        fill="#54206a"
      />
      <path d="M2-45C16-20 16 14 4 45" fill="none" stroke="#54206a" strokeWidth="4" />
      <ellipse cx="-19" cy="-14" rx="8" ry="15" transform="rotate(18 -19 -14)" fill="#b58acb" />
    </>
  ),
  tomato: (
    <>
      <ellipse rx="48" ry="43" fill="#ea452c" />
      <path
        d="M35-29C44-21 48-11 48 0C48 24 27 43 0 43C-11 43-22 39-31 33C12 36 40 6 35-29Z"
        fill="#bd2a26"
      />
      <path
        d="M0-27L-7-38L-29-37L-13-26L-19-10L-2-21L13-7L12-24L30-32L9-37L6-50L-2-49Z"
        fill="#3f8f3a"
      />
      <ellipse cx="-29" cy="-3" rx="6" ry="11" transform="rotate(22 -29 -3)" fill="#fb9a7c" />
    </>
  ),
  squash: (
    <>
      <path d="M-6-28C-4-42-10-48-13-54L6-58C5-48 8-40 9-28Z" fill="#6d8a3d" />
      <ellipse cx="-32" cy="4" rx="24" ry="34" fill="#f4912c" />
      <ellipse cx="32" cy="4" rx="24" ry="34" fill="#cf5f14" />
      <ellipse cx="17" cy="5" rx="23" ry="38" fill="#e4751a" />
      <ellipse cx="-13" cy="5" rx="25" ry="39" fill="#f8a03a" />
      <path
        d="M-24-18C-30-6-30 8-27 20"
        fill="none"
        stroke="#fdc67c"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </>
  ),
  beetroot: (
    <>
      <path
        d="M-14-60C-32-62-34-80-26-88C-12-86-6-74-14-60ZM0-64C-10-76-6-92 2-98C12-90 10-74 0-64ZM16-58C16-74 26-84 38-82C40-68 32-58 16-58Z"
        fill="#4c9440"
      />
      <path d="M-4-34L-14-66M0-34L0-72M5-34L16-64" stroke="#d64a7d" strokeWidth="8" />
      <circle r="42" cy="4" fill="#96204f" />
      <path d={shade(42)} transform="translate(0 4)" fill="#681139" />
      <ellipse cx="-20" cy="-8" rx="7" ry="12" transform="rotate(30 -20 -8)" fill="#c55a86" />
    </>
  ),
  radish: (
    <>
      <path
        d="M0-22C-8-40-30-46-34-66C-14-72 2-56 0-22ZM0-22C4-44 18-58 36-60C36-42 20-32 0-22Z"
        fill="#59a53d"
      />
      <circle r="34" cy="8" fill="#ea3d68" />
      <path d={shade(34)} transform="translate(0 8)" fill="#b91d4a" />
      <path d="M-14 39C-8 43 8 43 14 39C8 46 3 52 0 64C-3 52-8 46-14 39Z" fill="#fff3ee" />
      <ellipse cx="-16" cy="-2" rx="5" ry="9" transform="rotate(30 -16 -2)" fill="#fbaabd" />
    </>
  ),
  strawberry: (
    <>
      <path
        d="M0 48C-20 40-42 10-38-12C-34-30-14-32 0-28C14-32 34-30 38-12C42 10 20 40 0 48Z"
        fill="#ea3440"
      />
      <path d="M30-27C35-24 37-18 38-12C42 10 20 40 0 48C18 28 34 2 30-27Z" fill="#b91a34" />
      <path
        d="M-20-8h0M0-10h0M20-8h0M-11 8h0M10 8h0M0 25h0"
        stroke="#ffd98a"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M0-26L-30-22L-22-34L-32-44L-10-42L0-54L10-42L32-44L22-34L30-22Z" fill="#4c9a3a" />
    </>
  ),
  raspberry: (
    <>
      <path d="M-22-14C-34 14-14 44 0 46C14 44 34 14 22-14Z" fill="#a8143f" />
      <path
        d="M-22-14h0M0-18h0M22-14h0M-24 5h0M-8 2h0M10 2h0M25 5h0M-15 22h0M2 20h0M17 22h0M-5 37h0M8 37h0"
        stroke="#e23f6d"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <path
        d="M-25-17h0M-3-21h0M-11-1h0M-18 19h0"
        stroke="#f79bb3"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M0-24L-26-22L-14-34L-18-46L0-38L18-46L14-34L26-22Z" fill="#6aac48" />
    </>
  ),
  cherry: (
    <>
      <path
        d="M-20 8C-16-22-2-44 14-54C18-34 24-14 24 10"
        fill="none"
        stroke="#5c8f35"
        strokeWidth="5"
      />
      <circle cx="24" cy="22" r="25" fill="#8c0f30" />
      <circle cx="-20" cy="20" r="27" fill="#c9204a" />
      <path d={shade(27)} transform="translate(-20 20)" fill="#8c0f30" />
      <ellipse cx="-30" cy="11" rx="4" ry="8" transform="rotate(30 -30 11)" fill="#f0879b" />
    </>
  ),
  peas: (
    <>
      <path d="M-66-4C-36-36 36-36 66-4C38 34-38 34-66-4Z" fill="#7cc04a" />
      <path d="M-66-4C-38 34 38 34 66-4C36 16-36 16-66-4Z" fill="#3e8a33" />
      <path
        d="M-34-3h0M-12 0h0M11 0h0M33-3h0"
        stroke="#b8e06c"
        strokeWidth="21"
        strokeLinecap="round"
      />
      <path d="M64-5L80-14" stroke="#3e8a33" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  potato: (
    <>
      <path
        d="M-46 2C-48-22-24-36 4-34C32-32 48-16 46 6C44 28 22 36-4 35C-28 34-44 24-46 2Z"
        fill="#dbb46c"
      />
      <path
        d="M32-24C42-17 47-6 46 6C44 28 22 36-4 35C-12 35-20 34-26 30C10 32 38 10 32-24Z"
        fill="#b58a45"
      />
      <path d="M-20-10h0M4 4h0M-14 14h0" stroke="#a87c3b" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  sprout: (
    <>
      <circle r="42" fill="#8fc04a" />
      <path d={shade(42)} fill="#588f30" />
      <path
        d="M-38 16C-18 14 0-8 4-40M38-14C24-4 4 14-4 41M-4 2C-14-8-24-12-36-12"
        fill="none"
        stroke="#d3e99a"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  lettuce: (
    <>
      <path
        d="M-46 6h0M-34-22h0M-10-38h0M18-36h0M38-16h0M46 10h0M30 30h0M-30 30h0M0 34h0"
        stroke="#64a32c"
        strokeWidth="36"
        strokeLinecap="round"
      />
      <path
        d="M-30 8h0M-18-14h0M8-20h0M26-2h0M22 20h0M-10 24h0M0 4h0"
        stroke="#96d045"
        strokeWidth="34"
        strokeLinecap="round"
      />
      <path
        d="M2 44C0 20-2 4-8-16M2 30C8 14 16 6 24 0M0 22C-8 12-18 8-26 6"
        fill="none"
        stroke="#e3f5b2"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </>
  ),
  savoy: (
    <>
      <path
        d="M-58 14C-66-18-44-50-8-54C32-58 62-28 58 12C54 40 24 52-4 50C-32 50-54 38-58 14Z"
        fill="#256a3d"
      />
      <circle r="42" cy="2" fill="#4a9a52" />
      <path d={shade(42)} transform="translate(0 2)" fill="#327e44" />
      <path
        d="M0 42C-4 14-2-10 4-34M-1 20C-12 10-22 6-34 4M0 20C10 8 20 4 34 2M0-4C-8-12-16-16-26-18M1-6C8-14 14-18 24-20"
        fill="none"
        stroke="#b4dc93"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  cabbage: (
    <>
      <circle r="50" fill="#97377f" />
      <path d={shade(50)} fill="#6b1f5e" />
      <path
        d="M-6 49C-14 18-8-20 10-48M-8 24C-20 12-32 8-46 8M-7-4C-16-14-26-18-38-20M-8 26C4 12 22 4 48 4"
        fill="none"
        stroke="#e2a8d2"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
  cauliflower: (
    <>
      <path
        d="M-60-12C-40-10-28 10-20 48C-46 46-66 20-60-12ZM60-12C40-10 28 10 20 48C46 46 66 20 60-12Z"
        fill="#4b9a45"
      />
      <path
        d="M-32 6h0M-20-18h0M4-28h0M26-16h0M33 8h0M14 20h0M-14 20h0"
        stroke="#ddd2a4"
        strokeWidth="38"
        strokeLinecap="round"
      />
      <path
        d="M-32-2h0M-18-22h0M6-32h0M24-18h0M-8 0h0M14 2h0"
        stroke="#fbf6df"
        strokeWidth="29"
        strokeLinecap="round"
      />
      <path
        d="M-56 12C-36 18-20 34-6 52C-34 56-56 40-56 12ZM56 12C36 18 20 34 6 52C34 56 56 40 56 12Z"
        fill="#76b955"
      />
    </>
  ),
  rhubarb: (
    <>
      <path
        d="M0-36C-26-34-36-54-28-68C-22-84-6-90 4-88C20-86 32-72 28-58C26-44 14-36 0-36Z"
        fill="#a9c63c"
      />
      <path
        d="M0-34C0-54 0-66 2-78M0-50L-14-62M0-50L15-64"
        fill="none"
        stroke="#e6637f"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M-11-34H11V90H-11Z" fill="#e8527a" />
      <path d="M3-34H11V90H3Z" fill="#b92c55" />
      <path d="M-5-26V90" stroke="#f9a3b6" strokeWidth="3" />
    </>
  ),
  asparagus: (
    <>
      <path d="M-9 90V-46C-9-60-4-72 0-80C4-72 9-60 9-46V90Z" fill="#86b545" />
      <path d="M2-76C6-68 9-58 9-46V90H2Z" fill="#5f8f2f" />
      <path
        d="M-9-42C-9-60-4-72 0-80C4-72 9-60 9-42C4-46 4-52 0-58C-4-52-4-46-9-42Z"
        fill="#7d5a86"
      />
      <path d="M-7-6L0-20L7-6ZM-7 34L0 20L7 34Z" fill="#7d5a86" />
    </>
  ),
  broccoli: (
    <>
      <path d="M-8-30H8V90H-8Z" fill="#8bb75a" />
      <path d="M2-30H8V90H2Z" fill="#5f8f3a" />
      <path
        d="M-6 10C-30 0-34-20-30-34C-16-26-6-10-6 10ZM6 16C28 8 34-8 32-22C16-18 6-2 6 16Z"
        fill="#4b8f43"
      />
      <path
        d="M-18-40h0M0-34h0M18-40h0M-10-58h0M11-58h0"
        stroke="#56306f"
        strokeWidth="26"
        strokeLinecap="round"
      />
      <path
        d="M-20-45h0M-3-44h0M-11-62h0M9-61h0"
        stroke="#8a5aa6"
        strokeWidth="15"
        strokeLinecap="round"
      />
    </>
  ),
  spring: (
    <>
      <path d="M-5-62L-9-76M0-62V-80M5-62L9-76" stroke="#d8d3b4" strokeWidth="3" />
      <path
        d="M0-66C-14-66-16-50-10-38C-7-30-7-20-7 0H7C7-20 7-30 10-38C16-50 14-66 0-66Z"
        fill="#fdfdf3"
      />
      <path d="M4-65C14-62 15-49 10-38C7-30 7-20 7 0H1C2-20 9-40 4-65Z" fill="#d5dfbd" />
      <path d="M-7-6H7V90H-7Z" fill="#5fae45" />
      <path d="M2-6H7V90H2Z" fill="#3b8336" />
    </>
  ),
  leek: (
    <>
      <path
        d="M0 10C-8-30-26-56-32-84L-12-88C-8-60 0-40 2-10ZM0 10C8-30 26-56 32-80L14-88C8-60 0-40-2-10Z"
        fill="#2f7a4c"
      />
      <path d="M-14 24C-16-24-12-60-6-94L8-94C12-60 16-24 14 24Z" fill="#4d9d62" />
      <path d="M3-94H8C12-60 16-24 14 24H4C8-24 6-60 3-94Z" fill="#2f7a4c" />
      <path d="M-14 12L0 28L14 12V90H-14Z" fill="#eef4d4" />
      <path d="M5 22L14 12V90H5Z" fill="#c8d8a4" />
    </>
  ),
  carrot: (
    <>
      <path
        d="M0-28C-6-46-20-56-30-60M0-28C-2-50-8-66-12-78M0-28C2-50 8-66 14-76M0-28C6-46 20-54 30-58"
        fill="none"
        stroke="#3f8f3a"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path d="M-22-16C-22-34 22-34 22-16C20 30 8 74 0 96C-8 74-20 30-22-16Z" fill="#f79030" />
      <path d="M8-29C18-27 22-22 22-16C20 30 8 74 0 96C10 50 16 10 8-29Z" fill="#d2661a" />
      <path d="M-20 0H-6M-17 22H-4M20 10H8" stroke="#d2661a" strokeWidth="4" />
    </>
  ),
  parsnip: (
    <>
      <path d="M-5-26L-10-50M1-26V-56M6-26L12-48" stroke="#7fae4c" strokeWidth="8" />
      <path d="M-26-14C-26-36 26-36 26-14C22 34 8 76 0 96C-8 76-22 34-26-14Z" fill="#f3e2b3" />
      <path d="M10-29C22-27 26-20 26-14C22 34 8 76 0 96C12 50 20 10 10-29Z" fill="#cdb273" />
      <path d="M-23 2H-8M-19 24H-6M22 12H10" stroke="#cdb273" strokeWidth="4" />
    </>
  ),
  corn: (
    <>
      <path d="M-23 60C-28 0-22-66 0-84C22-66 28 0 23 60Z" fill="#e0a512" />
      <path
        d="M-15 40V-46M-5 40V-64M5 40V-64M15 40V-46"
        stroke="#ffd93f"
        strokeWidth="10.5"
        strokeDasharray="0 10.8"
        strokeLinecap="round"
      />
      <path d="M-32-22C-10 6-4 50-2 92H-22C-34 60-40 16-32-22Z" fill="#8cc152" />
      <path d="M32-22C10 6 4 50 2 92H22C34 60 40 16 32-22Z" fill="#5b9a3a" />
      <path d="M0 18C-14 40-14 70-10 92H10C14 70 14 40 0 18Z" fill="#74b045" />
    </>
  ),
  courgette: (
    <>
      <path d="M-8-60L-11-82H11L8-60Z" fill="#a9c766" />
      <path d="M-20-46C-20-68 20-68 20-46C24 0 26 50 22 92H-22C-26 50-24 0-20-46Z" fill="#3f8740" />
      <path d="M8-61C16-59 20-54 20-46C24 0 26 50 22 92H8C14 40 14-20 8-61Z" fill="#28622f" />
      <path
        d="M-11-44C-14 0-14 50-12 90M1-50C1 0 2 50 2 90"
        fill="none"
        stroke="#86bd62"
        strokeWidth="4"
        strokeDasharray="16 7"
      />
    </>
  ),
  aubergine: (
    <>
      <path
        d="M-14-44C-18-10-32 20-32 52C-32 84-16 96 0 96C16 96 32 84 32 52C32 20 18-10 14-44Z"
        fill="#6c3180"
      />
      <path d="M6-44H14C18-10 32 20 32 52C32 84 16 96 0 96C24 66 18 0 6-44Z" fill="#43184f" />
      <path
        d="M-14-8C-18 10-23 24-23 42"
        fill="none"
        stroke="#b689c8"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M-5-54C-4-66-8-74-10-82L6-86C6-76 6-66 7-54C18-52 22-40 20-22L9-32L1-14L-8-32L-19-22C-22-40-16-52-5-54Z"
        fill="#5a9c42"
      />
    </>
  ),
};

/** Every drawing once; the page repeats them with <use>. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        {(Object.keys(ART) as ProduceId[]).map((id) => (
          <g id={`gs-${id}`} key={id}>
            {ART[id]}
          </g>
        ))}
      </defs>
    </svg>
  );
}
