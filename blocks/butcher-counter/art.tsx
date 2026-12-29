import type { Cut, CutId } from "./shop";

/** Every cut is drawn once, 200 by 150, lit from the top left. "-s" is its bare outline. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <path
          id="bc-ribeye-s"
          d="M22 86C16 46 54 14 104 13c48-1 80 26 77 66-3 36-34 57-76 57-24 0-32-9-50-12C36 121 25 106 22 86Z"
        />
        <symbol id="bc-ribeye" viewBox="0 0 200 150">
          <use href="#bc-ribeye-s" fill="#f6d5c8" />
          <path
            d="M33 84C30 52 62 25 104 24c40-1 67 20 66 52-1 11-6 21-14 29-14-34-52-54-92-47-14 3-24 12-31 26Z"
            fill="#a81c2c"
          />
          <path
            d="M36 95c6-17 18-27 36-29 34-3 62 14 74 46-11 8-26 13-42 13-22 0-29-8-46-11-12-2-19-9-22-19Z"
            fill="#c22f3c"
          />
          <path d="M118 60c8-6 18-8 26-4-3 9-8 13-14 14Z" fill="#f6d5c8" />
          <path
            d="M62 88c10 2 16 7 22 15M92 80c8 5 12 12 14 21M114 88c5 4 8 9 10 16M60 46c9-4 18-6 28-6M106 38c9 0 17 2 25 6M150 60c4 5 7 10 8 17"
            fill="none"
            stroke="#f0b3a9"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </symbol>

        <path
          id="bc-chop-s"
          d="M40 22C76 4 150 6 176 44c22 34 4 82-38 91-26 5-44-10-62-10-14 0-22 11-36 9-12-2-16-14-12-26 6-20 8-38 3-60-3-12 0-21 9-26Z"
        />
        <symbol id="bc-chop" viewBox="0 0 200 150">
          <use href="#bc-chop-s" fill="#f9dfd6" />
          <path
            d="M58 28c36-10 84-6 104 24 17 27 4 62-28 70-22 5-38-9-58-9-8 0-14 3-20 7 7-26 8-60 2-92Z"
            fill="#e58d8c"
          />
          <path d="M70 36c30-7 66-3 82 20 6 9 8 19 6 29-14-26-46-38-86-31Z" fill="#efa6a2" />
          <path
            d="M44 34c8 26 8 56-2 86"
            fill="none"
            stroke="#fff6ee"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <path
            d="M46 42c5 22 5 45-1 68"
            fill="none"
            stroke="#d99a92"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </symbol>

        <path
          id="bc-lamb-s"
          d="M20 78C18 38 56 14 102 14s80 24 79 62c-1 36-34 60-80 60S22 114 20 78Z"
        />
        <symbol id="bc-lamb" viewBox="0 0 200 150">
          <use href="#bc-lamb-s" fill="#f6d5c8" />
          <path
            d="M29 78c-2-34 31-55 73-55s71 21 70 53c-1 31-30 51-71 51S31 108 29 78Z"
            fill="#b3323f"
          />
          <path
            d="M29 76c0-32 32-53 72-53 8 0 15 1 22 2-6 22-18 36-34 44-20 9-40 11-60 7Z"
            fill="#c94c55"
          />
          <path
            d="M29 77c22 4 42 1 60-8 16-8 28-22 34-44M96 78c10 14 16 30 16 49M104 70c22 2 44 0 67-6"
            fill="none"
            stroke="#f6d5c8"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="97" cy="72" r="17" fill="#fff6ee" />
          <circle cx="97" cy="72" r="9" fill="#dd9a90" />
        </symbol>

        <path
          id="bc-chicken-s"
          d="M16 84c0-38 32-62 68-58 30 3 46 22 66 33 8 5 14 5 20 2 4-10 18-11 22-1 6 1 8 9 4 14 1 9-9 14-17 10-10 6-22 13-35 25-17 16-36 27-64 27-38 0-64-20-64-52Z"
        />
        <symbol id="bc-chicken" viewBox="0 0 200 150">
          <use href="#bc-chicken-s" fill="#eebd90" />
          <path
            d="M160 80c-6-7-7-13-4-19 5 2 10 2 14 0 4-10 18-11 22-1 6 1 8 9 4 14 1 9-9 14-17 10-6 2-13 0-19-4Z"
            fill="#fff6ee"
          />
          <path
            d="M22 84c0-34 28-55 60-52 27 3 42 19 60 31-30-6-44 6-62 20-18 13-38 16-58 1Z"
            fill="#f7d3ae"
          />
          <path
            d="M92 118c18-4 28-16 42-28"
            fill="none"
            stroke="#d69a6a"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </symbol>

        <path
          id="bc-brisket-s"
          d="M40 28h122c18 0 30 24 30 53s-12 53-30 53H40C20 134 8 110 8 81s12-53 32-53Z"
        />
        <symbol id="bc-brisket" viewBox="0 0 200 150">
          <use href="#bc-brisket-s" fill="#8f1d2c" />
          <path d="M40 28h122c13 0 23 12 28 30H12c5-18 15-30 28-30Z" fill="#f3cdbf" />
          <path d="M12 58h146v10c-40 7-110 7-149 2Z" fill="#b13341" />
          <ellipse cx="163" cy="81" rx="29" ry="53" fill="#f3cdbf" />
          <ellipse cx="163" cy="81" rx="22" ry="44" fill="#b13341" />
          <path
            d="M163 112c-10-2-14-16-14-31 0-18 7-29 15-29 9 0 13 13 13 27 0 13-4 20-10 20-5 0-7-8-7-17"
            fill="none"
            stroke="#f3cdbf"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M40 28c-9 30-9 76 0 106M70 28c-9 30-9 76 0 106M100 28c-9 30-9 76 0 106M130 28c-9 30-9 76 0 106"
            fill="none"
            stroke="#fffaf6"
            strokeWidth="4"
          />
        </symbol>

        <path
          id="bc-link-s"
          d="M2 18c4-3 8-3 12 0C24 4 40 4 56 9c30 8 58 8 88 0 16-5 32-5 42 9 4-3 8-3 12 0v8c-4 2-8 2-11 1-2 14-12 22-26 25-40 9-82 9-122 0C25 49 15 41 13 27c-3 1-7 1-11-1Z"
        />
        <symbol id="bc-link" viewBox="0 0 200 60">
          <use href="#bc-link-s" fill="#cf6f6b" />
          <path
            d="M28 22c6-7 16-6 26-3 32 9 60 9 92 0"
            fill="none"
            stroke="#eba59c"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </symbol>

        <g id="bc-sausage-s">
          <use href="#bc-link-s" y="2" />
          <use href="#bc-link-s" y="50" />
          <use href="#bc-link-s" y="98" />
        </g>
        <symbol id="bc-sausage" viewBox="0 0 200 150">
          <use href="#bc-link" y="2" width="200" height="60" />
          <use href="#bc-link" y="50" width="200" height="60" />
          <use href="#bc-link" y="98" width="200" height="60" />
        </symbol>
      </defs>
    </svg>
  );
}

/** A cut lying in the counter, with a flat shadow to the lower right. */
export function InCounter({ id }: { id: CutId }) {
  return (
    <svg viewBox="0 0 212 160" aria-hidden="true">
      <use href={`#bc-${id}-s`} x="9" y="9" fill="#123a7c" />
      <use href={`#bc-${id}`} width="200" height="150" />
    </svg>
  );
}

const SIDE: Partial<Record<CutId, string>> = {
  ribeye: "#dba596",
  chop: "#e3b3a7",
  lamb: "#dba596",
};

type Piece = { key: string; x: number; y: number };

/** The ordered pieces, standing on the line y = 0 and centred on x = 0. */
export function Pile({ cut, size, pieces }: { cut: Cut; size: number; pieces: number }) {
  if (cut.unit === "cm") {
    const depth = size * 8;
    const step = depth + 5;
    const width = 176 + (pieces - 1) * step + depth;
    const fit = Math.min(0.92, 312 / width);
    const slices: Piece[] = Array.from({ length: pieces }, (_, i) => ({
      key: `slice-${i + 1}`,
      x: i * step,
      y: -i * step * 0.06,
    })).reverse();
    const layers = Array.from({ length: Math.ceil(depth / 3) }, (_, i) => depth - i * 3);
    return (
      <g transform={`scale(${fit}) translate(${-width / 2 - 16} -136)`}>
        {slices.map((p) => (
          <g key={p.key} transform={`translate(${p.x} ${p.y})`}>
            {layers.map((d) => (
              <use key={d} href={`#bc-${cut.id}-s`} x={d} y={-d * 0.06} fill={SIDE[cut.id]} />
            ))}
            <use href={`#bc-${cut.id}`} width="200" height="150" />
          </g>
        ))}
      </g>
    );
  }

  const link = cut.id === "sausage";
  const across = link || cut.id === "chicken" ? 3 : 2;
  const grow = Math.cbrt(size / cut.max);
  const w = (across === 3 ? 106 : 152) * grow;
  const h = (w * (link ? 60 : 150)) / 200;
  const rise = link ? h * 0.8 : h * 0.62;
  const foot = link ? 0.93 : 0.9;
  const spots: Piece[] = Array.from({ length: pieces }, (_, i) => {
    const row = Math.floor(i / across);
    const inRow = Math.min(across, pieces - row * across);
    return {
      key: `piece-${i + 1}`,
      x: ((i % across) - inRow / 2) * w,
      y: -h * foot - row * rise,
    };
  });
  return (
    <g>
      {spots.map((p) => (
        <use
          key={p.key}
          href={link ? "#bc-link" : `#bc-${cut.id}`}
          x={p.x}
          y={p.y}
          width={w}
          height={h}
        />
      ))}
    </g>
  );
}

/** Six links hanging from the rail: one path, dashed into sausages. */
export function Loop({ skin, dark }: { skin: string; dark: string }) {
  const path = "M52 0V150C52 262 188 262 188 150V0";
  return (
    <svg viewBox="0 0 240 262" aria-hidden="true">
      <path d={path} fill="none" stroke={dark} strokeWidth="7" />
      <g fill="none" strokeLinecap="round" strokeDasharray="55 45" strokeDashoffset="-22.5">
        <path d={path} pathLength="600" stroke={dark} strokeWidth="42" />
        <path
          d={path}
          pathLength="600"
          stroke={skin}
          strokeWidth="32"
          transform="translate(-3 -3)"
        />
      </g>
    </svg>
  );
}
