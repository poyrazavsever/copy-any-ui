import type { CSSProperties, ReactNode } from "react";
import type { Book } from "./books";
import s from "./bookshop.module.css";

/** Cover drawings on a 200 by 290 field. Fill is the lettering colour, .pop the third colour, .cloth the cover. */
const line = {
  fill: "none",
  stroke: "var(--type)",
  strokeWidth: 5,
  strokeLinecap: "round",
} as const;
const grid = (columns: number, rows: number) =>
  Array.from({ length: columns * rows }, (_, i) => ({
    id: `${i % columns}-${Math.floor(i / columns)}`,
    x: i % columns,
    y: Math.floor(i / columns),
  }));

const ART: Record<string, ReactNode> = {
  waiting: (
    <>
      {grid(6, 4).map(({ id, x, y }) =>
        id === "4-2" ? null : <circle key={id} cx={25 + x * 30} cy={28 + y * 30} r="11" />,
      )}
      <circle className={s.pop} cx="158" cy="146" r="11" />
    </>
  ),
  understudy: (
    <>
      <path className={s.pop} d="M100 24a56 56 0 1 0 50 82a46 46 0 1 1-50-82Z" />
      <path d="M0 0h30c8 60 0 110-30 150ZM200 0h-30c-8 60 0 110 30 150Z" />
    </>
  ),
  soup: (
    <>
      <path d="M22 196h156c0 44-32 72-78 72s-78-28-78-72Z" />
      <path className={s.pop} d="M22 196a78 17 0 0 1 156 0a78 17 0 0 1-156 0Z" />
      <path
        {...line}
        d="M70 164c-14-14 14-22 0-38M100 158c-14-14 14-22 0-38M130 164c-14-14 14-22 0-38"
      />
    </>
  ),
  bells: (
    <>
      {grid(4, 3).map(({ id, x, y }) => (
        <path
          key={id}
          className={id === "2-1" ? s.pop : undefined}
          opacity={id === "3-2" ? 0.22 : 1}
          transform={`translate(${34 + x * 44} ${134 + y * 48})`}
          d="M0-14c10 0 13 8 13 19l5 9H-18l5-9c0-11 3-19 13-19ZM-5 17H5a5 5 0 0 1-10 0Z"
        />
      ))}
    </>
  ),
  moss: (
    <>
      <circle cx="42" cy="250" r="62" />
      <circle cx="160" cy="262" r="74" />
      <circle className={s.cloth} cx="104" cy="284" r="56" />
      <circle cx="104" cy="288" r="50" />
      <circle className={s.pop} cx="150" cy="150" r="13" />
      <path {...line} strokeWidth="3" d="M150 163v28" />
    </>
  ),
  tank: (
    <>
      <path {...line} strokeWidth="7" d="M26 142v112h148V142" />
      <path opacity="0.18" d="M30 168h140v82H30Z" />
      <path className={s.pop} d="M66 210c16-26 48-26 64 0c-16 26-48 26-64 0ZM126 210l26-17v34Z" />
      <circle cx="84" cy="205" r="4" />
    </>
  ),
  storm: (
    <>
      <path className={s.pop} d="M112 8 58 84h32l-18 62 66-84h-34l30-54Z" />
      <path {...line} strokeWidth="7" d="M178 0c-16 50-10 96-34 170M22 0c10 50-8 100 8 170" />
    </>
  ),
  orchard: (
    <>
      {grid(3, 3).map(({ id, x, y }) => (
        <g key={id} transform={`translate(${46 + x * 54} ${32 + y * 52})`}>
          <path d="M-3 0h6v28h-6Z" />
          <circle r="18" />
          {id === "1-1" ? <circle className={s.pop} cx="5" cy="3" r="6" /> : null}
        </g>
      ))}
    </>
  ),
  words: (
    <>
      <path d="M20 146h96a14 14 0 0 1 14 14v34a14 14 0 0 1-14 14H56l-20 20v-20H20Z" />
      <path
        className={s.pop}
        d="M94 196h86v62h-16v18l-18-18H94a14 14 0 0 1-14-14v-34a14 14 0 0 1 14-14Z"
      />
    </>
  ),
  tull: (
    <>
      <path d="M52 290V130h96v160Z" />
      <path className={s.pop} d="M112 290V138h10v152Z" />
      <circle className={s.cloth} cx="96" cy="218" r="5" />
    </>
  ),
  salt: (
    <>
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <g key={n} transform={`translate(${11 + n * 25.6} 0)`}>
          <path className={n === 3 ? s.pop : undefined} d="M0 290V204l12-22 12 22v86Z" />
          <path className={s.cloth} d="M8 218h8v14H8Z" />
        </g>
      ))}
    </>
  ),
  umbrellas: (
    <>
      <path d="M100 20c42 0 68 28 72 62-10-9-26-9-36 0-10-9-26-9-36 0-10-9-26-9-36 0-10-9-26-9-36 0 4-34 30-62 72-62Z" />
      <path {...line} strokeWidth="6" d="M100 12v124c0 22 30 22 30 0" />
      <circle className={s.pop} cx="100" cy="12" r="6" />
    </>
  ),
  bread: (
    <>
      <circle className={s.pop} cx="100" cy="196" r="54" />
      <path d="M20 290v-22c0-44 36-62 80-62s80 18 80 62v22Z" />
      <path
        {...line}
        stroke="var(--cloth)"
        strokeWidth="7"
        d="m58 236 16 26M92 228l16 28M126 230l16 26"
      />
    </>
  ),
  keys: (
    <>
      {[
        [48, 0],
        [100, 26],
        [152, 8],
      ].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`} className={i === 1 ? s.pop : undefined}>
          <path
            fillRule="evenodd"
            d="M0 16a19 19 0 1 1 0 38a19 19 0 0 1 0-38Zm0 10a9 9 0 1 0 0 18a9 9 0 0 0 0-18Z"
          />
          <path d="M-4 52h8v70h-8ZM4 96h15v9H4ZM4 110h11v9H4Z" />
        </g>
      ))}
    </>
  ),
  mistakes: (
    <>
      {grid(5, 4).map(({ id, x, y }) => (
        <rect
          key={id}
          className={id === "3-2" ? s.pop : undefined}
          x="-12"
          y="-12"
          width="24"
          height="24"
          transform={`translate(${32 + x * 34} ${32 + y * 34})${id === "3-2" ? " rotate(24)" : ""}`}
        />
      ))}
    </>
  ),
  "blue-hour": (
    <>
      <path className={s.pop} d="M0 0h200v160H0Z" />
      <path d="M66 160V78a34 34 0 0 1 68 0v82Z" />
      <circle className={s.cloth} cx="160" cy="36" r="13" />
      <circle className={s.cloth} cx="123" cy="118" r="4" />
    </>
  ),
  duchess: (
    <>
      <path className={s.pop} d="m44 190-10-46 30 22 36-36 36 36 30-22-10 46Z" />
      <circle className={s.pop} cx="100" cy="124" r="7" />
      <path d="M30 204h140v60H30Z" />
      <path className={s.cloth} d="M58 204h8v60h-8ZM134 204h8v60h-8Z" />
      <path d="M0 274h200v5H0Z" />
    </>
  ),
  map: (
    <>
      <path className={s.pop} d="m0 22 50 18v118L0 140ZM100 22l50 18v118l-50-18Z" />
      <path
        className={s.pop}
        opacity="0.55"
        d="m50 40 50-18v118l-50 18ZM150 40l50-18v118l-50 18Z"
      />
      <path
        {...line}
        strokeDasharray="1 11"
        strokeWidth="6"
        d="M22 122c40-70 66 20 96-28s34-22 56-28"
      />
      <path {...line} strokeWidth="6" d="m166 56 18 18M184 56l-18 18" />
    </>
  ),
  hedge: (
    <>
      {[0, 1, 2].map((row) => (
        <path
          key={row}
          opacity={0.45 + row * 0.27}
          transform={`translate(${row % 2 ? -16 : 0} ${170 + row * 36})`}
          d="M0 120V16a16 16 0 0 1 32 0a16 16 0 0 1 32 0a16 16 0 0 1 32 0a16 16 0 0 1 32 0a16 16 0 0 1 32 0a16 16 0 0 1 32 0a16 16 0 0 1 32 0V120Z"
        />
      ))}
      <path className={s.pop} d="M116 158c4-16 26-18 32-4l12 2-11 7c-4 13-22 14-34 4l-16 5Z" />
    </>
  ),
  ferry: (
    <>
      <path d="M22 212h156l-22 42H44ZM58 178h74v28H58ZM112 146h16v28h-16Z" />
      <path className={s.pop} d="M66 186h12v11H66ZM86 186h12v11H86ZM106 186h12v11h-12Z" />
      <path {...line} d="M0 268c17-12 33-12 50 0s33 12 50 0 33-12 50 0 33 12 50 0" />
    </>
  ),
  ice: (
    <>
      <path className={s.pop} d="M0 0h200v50H0Z" />
      <ellipse cx="100" cy="50" rx="36" ry="9" />
      <path {...line} strokeWidth="3" d="M100 54v66" />
      <circle cx="100" cy="122" r="8" />
      <path d="M88 134h24l-5 28h-4l-3-14-3 14h-4Z" />
    </>
  ),
  goose: (
    <>
      <path
        className={s.pop}
        d="M112 290c-52 0-84-22-92-62 30 14 46 0 74-2 14-1 16-14 14-34-3-30 6-54 30-54 18 0 26 12 26 26 0 18-12 22-12 44 0 40 14 82-40 82Z"
      />
      <path fill="var(--tomato)" d="m162 154 30 8-29 11Z" />
      <circle cx="146" cy="156" r="4" />
      <path d="M109 194c12 7 30 7 43 1l1 13c-13 6-32 6-44-1Z" />
    </>
  ),
  glass: (
    <>
      {grid(5, 4).map(({ id, x, y }) => (
        <path
          key={id}
          className={(x + y) % 3 === 0 ? s.pop : undefined}
          transform={`translate(${28 + x * 36} ${26 + y * 38})`}
          d="M0-17 10 3 0 14-10 3Z"
        />
      ))}
    </>
  ),
  chess: (
    <>
      {grid(4, 2).map(({ id, x, y }) =>
        (x + y) % 2 ? (
          <path key={id} className={s.pop} d={`M${x * 50} ${240 + y * 25}h50v25h-50Z`} />
        ) : null,
      )}
      <g transform="rotate(-79 100 206)">
        <circle cx="100" cy="150" r="17" />
        <path d="M84 168h32v7H84ZM92 175h16c0 26 8 34 15 44H77c7-10 15-18 15-44ZM70 221h60v14H70Z" />
      </g>
    </>
  ),
  sea: (
    <>
      <path d="M64 100V52l36-32 36 32v48Z" />
      <path className={s.cloth} d="M90 58h20v20H90Z" />
      <path className={s.pop} d="M0 92c17-13 33-13 50 0s33 13 50 0 33-13 50 0 33 13 50 0v70H0Z" />
      <path
        {...line}
        stroke="var(--cloth)"
        strokeWidth="4"
        d="M0 126c17-13 33-13 50 0s33 13 50 0 33-13 50 0 33 13 50 0"
      />
    </>
  ),
  walks: (
    <>
      <path
        {...line}
        className={s.popLine}
        strokeWidth="11"
        d="M36 296c0-40 120-20 120-58s-108-18-108-54 60-26 92-34"
      />
      <path d="M124 154v-26l20-18 20 18v26Z" />
      <path className={s.cloth} d="M139 134h10v20h-10Z" />
    </>
  ),
  otter: (
    <>
      <path fill="var(--wine)" d="M40 290v-72c0-46 26-72 60-72s60 26 60 72v72Z" />
      <circle fill="var(--wine)" cx="52" cy="170" r="13" />
      <circle fill="var(--wine)" cx="148" cy="170" r="13" />
      <ellipse fill="var(--white)" cx="100" cy="220" rx="36" ry="26" />
      <ellipse fill="var(--ink)" cx="100" cy="206" rx="11" ry="7" />
      <circle fill="var(--white)" cx="76" cy="184" r="6" />
      <circle fill="var(--white)" cx="124" cy="184" r="6" />
      <path className={s.pop} d="M60 256h80l-40 17ZM60 290l40-17 40 17Z" />
    </>
  ),
  cupboard: (
    <>
      <path d="M34 136h132v142H34ZM46 278h16v12H46ZM138 278h16v12h-16Z" />
      <circle className={s.cloth} cx="76" cy="170" r="13" />
      <circle className={s.cloth} cx="124" cy="170" r="13" />
      <circle cx="80" cy="173" r="5" />
      <circle cx="128" cy="173" r="5" />
      <path className={s.pop} d="M48 204h104v50H48Z" />
      <path
        className={s.cloth}
        d="m48 204 13 17 13-17 13 17 13-17 13 17 13-17 13 17 13-17ZM48 254l13-17 13 17 13-17 13 17 13-17 13 17 13-17 13 17Z"
      />
    </>
  ),
  mud: (
    <>
      <path d="M0 290v-92c30-26 54 10 86-8s70-30 114 4v96Z" />
      <path
        {...line}
        className={s.popLine}
        strokeWidth="13"
        d="M56 246c14-26 30-26 40 0s28 24 40-4"
      />
      <circle className={s.cloth} cx="137" cy="238" r="2.6" />
      <path {...line} stroke="var(--mint)" strokeWidth="6" d="M150 186v-44" />
      <path
        fill="var(--mint)"
        d="M150 150c-26 2-32-14-32-26 20-2 32 8 32 26ZM150 144c0-20 12-28 32-28 0 16-10 28-32 28Z"
      />
    </>
  ),
  moon: (
    <>
      <circle className={s.pop} cx="100" cy="80" r="62" />
      <path
        fill="var(--tomato)"
        d="M46 106c34 22 74 22 108 0l6 17c-12 8-22 12-32 15l6 30-22 4-6-31c-24 2-48-4-66-18Z"
      />
      <path {...line} strokeWidth="4" d="M70 70c5 6 13 6 18 0M112 70c5 6 13 6 18 0" />
      <circle fill="var(--pink)" cx="100" cy="86" r="8" />
    </>
  ),
};

export const tones = (book: Book) =>
  ({
    "--cloth": `var(--${book.cloth})`,
    "--type": `var(--${book.type})`,
    "--pop": `var(--${book.pop})`,
  }) as CSSProperties;

/** How wide a letter of each face runs, as a part of its size. */
export const RUN = { display: 0.51, sans: 0.56, tall: 0.42, wide: 0.72, italic: 0.52, mono: 0.62 };

/** The largest title that breaks into lines of 82 and stays clear of the drawing, in percent of the width. */
function titleSize(book: Book) {
  const run = RUN[book.face] * (book.caps ? 1.12 : 1);
  const words = book.title.split(" ").map((w) => w.length * run);
  for (let size = book.face === "tall" ? 25 : 19; size > 9; size -= 0.5) {
    let lines = 1;
    let filled = 0;
    for (const word of words) {
      if (filled && (filled + 0.25 + word) * size > 80) {
        lines++;
        filled = word;
      } else filled += (filled ? 0.25 : 0) + word;
    }
    if (Math.max(...words) * size <= 80 && lines * size <= 42) return size;
  }
  return 9;
}

export function Cover({ book, className }: { book: Book; className?: string }) {
  return (
    <span
      className={`${s.cover} ${className ?? ""}`}
      style={{ ...tones(book), "--title": titleSize(book).toFixed(1) } as CSSProperties}
      data-place={book.place}
      data-face={book.face}
      data-caps={book.caps}
    >
      <svg viewBox="0 0 200 290" preserveAspectRatio="none" aria-hidden="true">
        {ART[book.id]}
      </svg>
      <span className={s.coverText}>
        <b>{book.title}</b>
        <span>{book.author}</span>
      </span>
    </span>
  );
}
