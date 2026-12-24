import { memo, type ReactNode } from "react";
import s from "./game-league.module.css";

/* Eight singers, drawn on a 100 by 100 tile. Every one shares the same head and swaps the rest. */

type Look = {
  tile: string;
  skin: string;
  shade: string;
  top: string;
  back?: ReactNode;
  front?: ReactNode;
  mouth: "smile" | "open" | "grin" | "beard";
};

const looks: Record<string, Look> = {
  maren: {
    tile: "#ffe2cf",
    skin: "#fbd0b1",
    shade: "#eeb18d",
    top: "#3d63c9",
    mouth: "open",
    back: (
      <path
        d="M50 13c-22 0-31 16-31 35 0 15-3 24-7 31 8 6 22 7 38 7s30-1 38-7c-4-7-7-16-7-31 0-19-9-35-31-35Z"
        fill="#e9b13f"
      />
    ),
    front: (
      <>
        <path
          d="M27 47c1-14 10-19 21-20 6 6 16 9 25 9 1 4 1 7 1 11 5-19-5-33-24-33S22 28 27 47Z"
          fill="#f6c757"
        />
        <g fill="none" stroke="#463321" strokeWidth="2.6">
          <circle cx="40" cy="50" r="8.2" fill="#fff" fillOpacity=".35" />
          <circle cx="60" cy="50" r="8.2" fill="#fff" fillOpacity=".35" />
          <path d="M48.2 49c1-1 2.6-1 3.6 0" />
        </g>
      </>
    ),
  },
  idris: {
    tile: "#cfe3f7",
    skin: "#8a5638",
    shade: "#6f4129",
    top: "#f4a21f",
    mouth: "beard",
    back: <path d="M27 46c-3-22 8-32 23-32s26 10 23 32Z" fill="#241a17" />,
    front: (
      <>
        <path
          d="M27 45c0-6 2-13 7-15 10-3 22-3 32 0 5 2 7 9 7 15 4-20-6-31-23-31S23 25 27 45Z"
          fill="#2f2320"
        />
        <path
          d="M27 52c0 20 9 29 23 29s23-9 23-29c-2 6-5 9-9 9-4-3-9-4-14-4s-10 1-14 4c-4 0-7-3-9-9Z"
          fill="#2f2320"
        />
      </>
    ),
  },
  tove: {
    tile: "#d8edd8",
    skin: "#fcd9c1",
    shade: "#efb999",
    top: "#0f8a6c",
    mouth: "grin",
    back: (
      <>
        <circle cx="50" cy="12" r="11" fill="#c9502a" />
        <path d="M26 52c-4-24 8-36 24-36s28 12 24 36Z" fill="#c9502a" />
      </>
    ),
    front: (
      <>
        <path
          d="M27 48c0-10 9-19 23-24 14 5 23 14 23 24 4-21-6-32-23-32S23 27 27 48Z"
          fill="#e0693f"
        />
        <path
          d="M42 9c3-4 9-5 13-2"
          fill="none"
          stroke="#f08a5e"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <g fill="#d98a66">
          <circle cx="36" cy="58" r="1.1" />
          <circle cx="40" cy="60" r="1.1" />
          <circle cx="60" cy="60" r="1.1" />
          <circle cx="64" cy="58" r="1.1" />
        </g>
      </>
    ),
  },
  noor: {
    tile: "#f7dbe6",
    skin: "#e2a981",
    shade: "#c98b62",
    top: "#6b4bc4",
    mouth: "smile",
    back: (
      <path
        d="M50 10c-23 0-32 17-31 37 1 15-2 28-7 41h76c-5-13-8-26-7-41 1-20-8-37-31-37Z"
        fill="#7a5ad6"
      />
    ),
    front: (
      <>
        <path
          fillRule="evenodd"
          d="M50 10c-23 0-32 17-31 37 1 21 11 40 31 40s30-19 31-40c1-20-8-37-31-37Zm0 14c13 0 21 9 21 24 0 16-9 27-21 27S29 64 29 48c0-15 8-24 21-24Z"
          fill="#8f70ea"
        />
        <path
          d="M29 74c12 13 30 13 45-3"
          fill="none"
          stroke="#6b4bc4"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </>
    ),
  },
  benat: {
    tile: "#fbe7a8",
    skin: "#f0bd95",
    shade: "#d99c72",
    top: "#c43d3d",
    mouth: "open",
    back: <path d="M28 52c-4-18 4-28 22-28s26 10 22 28Z" fill="#4a3022" />,
    front: (
      <>
        <path
          d="M27 47c-1-9 1-14 5-16h36c4 2 6 7 5 16-1-6-3-9-6-11H33c-3 2-5 5-6 11Z"
          fill="#4a3022"
        />
        <path d="M20 28C18 15 36 9 54 9c17 0 31 6 30 15-1 7-12 8-32 8s-31 2-32-4Z" fill="#24345e" />
        <path d="M53 10c0-3 1-5 3-6" stroke="#24345e" strokeWidth="3" strokeLinecap="round" />
        <path
          d="M27 20c5-4 13-6 20-6"
          fill="none"
          stroke="#4a5f97"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M50 61c-3-3-8-3-11 1-1 2-4 2-5 1 1 4 6 5 10 4 3 0 5-1 6-2 1 1 3 2 6 2 4 1 9 0 10-4-1 1-4 1-5-1-3-4-8-4-11-1Z"
          fill="#4a3022"
        />
      </>
    ),
  },
  oskar: {
    tile: "#d9dcf5",
    skin: "#f8cbb0",
    shade: "#e2a483",
    top: "#56604a",
    mouth: "beard",
    back: (
      <>
        <circle cx="26" cy="45" r="9" fill="#e9e6df" />
        <circle cx="74" cy="45" r="9" fill="#e9e6df" />
      </>
    ),
    front: (
      <>
        <path
          d="M33 43c3-4 9-4 12-1M55 42c3-3 9-3 12 1"
          fill="none"
          stroke="#f4f2ec"
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <path
          d="M27 53c-1 21 8 32 23 32s24-11 23-32c-2 5-5 8-9 8-4-2-9-3-14-3s-10 1-14 3c-4 0-7-3-9-8Z"
          fill="#f4f2ec"
        />
        <path
          d="M40 21c4-2 8-3 13-2"
          fill="none"
          stroke="#fff"
          strokeOpacity=".7"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </>
    ),
  },
  you: {
    tile: "#ffd45c",
    skin: "#f3c39c",
    shade: "#dea077",
    top: "#ef5a3c",
    mouth: "open",
    back: (
      <path
        d="M50 12c-23 0-32 15-32 34 0 12 0 19 3 25 5 4 12 4 17 2h24c5 2 12 2 17-2 3-6 3-13 3-25 0-19-9-34-32-34Z"
        fill="#221d2b"
      />
    ),
    front: (
      <>
        <path
          d="M25 52c-1-5 0-11 3-15 6 3 13 4 22 4s16-1 22-4c3 4 4 10 3 15 5-24-5-38-25-38S20 28 25 52Z"
          fill="#322a40"
        />
        <path
          d="M33 24c5-5 12-7 19-6"
          fill="none"
          stroke="#5d5175"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <rect
          x="63"
          y="27"
          width="13"
          height="5"
          rx="2.5"
          transform="rotate(38 69 29)"
          fill="#ffb800"
        />
      </>
    ),
  },
  pim: {
    tile: "#d2f0ec",
    skin: "#d39a72",
    shade: "#b87e56",
    top: "#2f7fd0",
    mouth: "grin",
    back: (
      <g fill="#3a2418">
        <circle cx="27" cy="44" r="8" />
        <circle cx="73" cy="44" r="8" />
        <circle cx="29" cy="53" r="6" />
        <circle cx="71" cy="53" r="6" />
      </g>
    ),
    front: (
      <>
        <path d="M31 29c0-12 7-18 19-18s19 6 19 18Z" fill="#f2f0e6" />
        <path d="M18 40c4-9 14-14 32-14s28 5 32 14c-9-3-20-5-32-5s-23 2-32 5Z" fill="#dedbcb" />
        <path d="M31 27h38" stroke="#ef8a5c" strokeWidth="4" />
      </>
    ),
  },
};

const mouths = {
  smile: (
    <path
      d="M43.5 63.500c3.5 4 9.5 4 13 0"
      fill="none"
      stroke="#5a2a20"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  ),
  open: (
    <>
      <ellipse cx="50" cy="66" rx="5" ry="6" fill="#6e2420" />
      <path d="M46.2 69.600c2-2.4 5.6-2.4 7.6 0a5 6 0 0 1-7.6 0Z" fill="#ee7d77" />
    </>
  ),
  // Worn over the beard, so it is drawn last.
  beard: (
    <>
      <ellipse cx="50" cy="67" rx="5.6" ry="5.2" fill="#6e2420" />
      <path d="M45.4 70c2.4-2.6 6.8-2.6 9.2 0a5.6 5.2 0 0 1-9.2 0Z" fill="#ee7d77" />
    </>
  ),
  grin: (
    <>
      <path d="M41.5 62h17c0 6-3.5 9.5-8.5 9.500S41.5 68 41.5 62Z" fill="#6e2420" />
      <path d="M43 62h14v2.600H43Z" fill="#fff" />
    </>
  ),
};

export const Face = memo(function Face({ id }: { id: string }) {
  const l = looks[id];
  return (
    <svg viewBox="0 0 100 100" className={s.face} aria-hidden="true">
      <rect width="100" height="100" fill={l.tile} />
      {l.back}
      <path d="M14 104c1-15 14-21 28-22h16c14 1 27 7 28 22Z" fill={l.top} />
      <path d="M42 70h16v13c-4 5-12 5-16 0Z" fill={l.shade} />
      <circle cx="26.5" cy="52" r="5" fill={l.shade} />
      <circle cx="73.5" cy="52" r="5" fill={l.shade} />
      <path
        d="M50 20c-15 0-23 10-23 27 0 18 9 31 23 31s23-13 23-31c0-17-8-27-23-27Z"
        fill={l.skin}
      />
      <g fill="#f0705a" opacity=".22">
        <circle cx="35" cy="60" r="5" />
        <circle cx="65" cy="60" r="5" />
      </g>
      <g className={s.eyes} fill="#2a1f1c">
        <ellipse cx="40" cy="50" rx="2.9" ry="3.7" />
        <ellipse cx="60" cy="50" rx="2.9" ry="3.7" />
      </g>
      <path
        d="M48 57.500c1.3 1 2.7 1 4 0"
        fill="none"
        stroke={l.shade}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {l.mouth !== "beard" && mouths[l.mouth]}
      {l.front}
      {l.mouth === "beard" && mouths.beard}
    </svg>
  );
});

export function Crown() {
  return (
    <svg viewBox="0 0 72 56" aria-hidden="true">
      <path
        d="M9 45 4 17c0-2 2-3 4-2l14 11L33 6c1-2 5-2 6 0l11 20 14-11c2-1 4 0 4 2l-5 28Z"
        fill="#ffc21f"
      />
      <path
        d="M9 45 4 17c0-2 2-3 4-2l14 11-4 19ZM50 26 39 6c-1-2-2-1.5-3-1.500V45h17Z"
        fill="#ffd95e"
      />
      <path d="M9 42c17 5 37 5 54 0l-1.2 8c-16 5-35.6 5-51.6 0Z" fill="#e89a00" />
      <circle cx="36" cy="35" r="4.5" fill="#f0593a" />
      <circle cx="21" cy="36" r="2.8" fill="#fff3c4" />
      <circle cx="51" cy="36" r="2.8" fill="#fff3c4" />
    </svg>
  );
}

/** A point is a small gold note. */
export function Note() {
  return (
    <svg viewBox="0 0 20 20" className={s.note} aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#ffb800" />
      <circle cx="10" cy="10" r="9" fill="none" stroke="#e09400" strokeWidth="1.4" />
      <path
        d="M9 13.300V5.600c1 1.8 4 1.7 3.7 4.7"
        fill="none"
        stroke="#fff"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <ellipse cx="7.5" cy="13.3" rx="2.1" ry="1.7" fill="#fff" />
    </svg>
  );
}

const leaves = [18, 42, 66, 90, 114];

export function Laurel() {
  const side = leaves.map((deg) => (
    <path
      key={deg}
      d="M0 0C5-5 6-12 0-17-6-12-5-5 0 0Z"
      transform={`rotate(${deg}) translate(0 47) rotate(62)`}
    />
  ));
  return (
    <svg viewBox="-60 -8 120 72" className={s.laurel} aria-hidden="true">
      <g transform="rotate(-6)">{side}</g>
      <g transform="scale(-1 1) rotate(-6)">{side}</g>
    </svg>
  );
}
