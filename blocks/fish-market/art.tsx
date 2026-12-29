import type { CSSProperties, ReactNode } from "react";
import { byId, type FishId } from "./shop";

/* All seven fish face left and are lit from above. `outline` is everything that touches the ice:
   it paints the fish's fins and body, and it is also the imprint that stays behind. */

type Drawing = { fins: string[]; body: string; fin: string; belly: string; paint: ReactNode };

const NAVY = "#12304f";

const Eye = ({
  x,
  y,
  r = 8,
  ring = "#f4f9fc",
}: {
  x: number;
  y: number;
  r?: number;
  ring?: string;
}) => (
  <>
    <circle cx={x} cy={y} r={r} fill={ring} />
    <circle cx={x} cy={y} r={r * 0.58} fill={NAVY} />
  </>
);

const line = (d: string, color: string, width = 2.5) => (
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" />
);

/* Turbot: a rounded diamond with one long fringe above and one below. */
const turbotPoint = (deg: number, grow: number) => {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const n = Math.sin(t);
  const k = (Math.abs(c) ** 1.7 + Math.abs(n) ** 1.7) ** (-1 / 1.7);
  return [Math.round(156 + c * k * (128 + grow * 0.35)), Math.round(150 - n * k * (106 + grow))];
};
const TURBOT_BODY = `M${Array.from({ length: 60 }, (_, i) => turbotPoint(i * 6, 0).join(" ")).join("L")}Z`;
const fringe = (from: number, to: number) => {
  const n = 22;
  const at = (i: number, g: number) => turbotPoint(from + ((to - from) * i) / n, g);
  const tall = (i: number) => 34 * Math.sin((Math.PI * i) / n) ** 0.6;
  let d = `M${at(0, -8).join(" ")}`;
  for (let i = 1; i < n; i++)
    d += `Q${at(i - 0.5, tall(i - 0.5) - 5).join(" ")} ${at(i, tall(i)).join(" ")}`;
  return `${d}L${at(n, -8).join(" ")}L${at(n * 0.75, -20).join(" ")}L${at(n * 0.25, -20).join(" ")}Z`;
};
const rays = (from: number, to: number) =>
  Array.from({ length: 19 }, (_, k) => {
    const i = k + 2;
    const deg = from + ((to - from) * i) / 22;
    const tall = 34 * Math.sin((Math.PI * i) / 22) ** 0.6;
    return `M${turbotPoint(deg, 2).join(" ")}L${turbotPoint(deg, tall - 5).join(" ")}`;
  }).join("");

/* A squid's arm, thick at the head and thin at the tip. */
const arm = (y: number, tx: number, ty: number, w = 6) =>
  `M146 ${y - w}C112 ${y - w} ${tx + 44} ${ty - w * 0.8} ${tx} ${ty}C${tx + 44} ${ty + w * 0.7} 112 ${y + w} 146 ${y + w}Z`;

const FISHES: Record<FishId, Drawing> = {
  bass: {
    fin: "#7f9db5",
    belly: "#eef5f9",
    body: "M10 81C38 58 82 37 136 34C200 31 268 50 322 65L346 68V90C300 97 240 116 164 118C100 119 40 106 10 86Z",
    fins: [
      "M338 68C358 62 376 42 400 26C392 50 387 66 386 79C387 93 392 110 400 132C376 116 358 97 338 90Z",
      "M126 40L146 8Q152 18 161 12Q166 22 176 19Q181 29 190 28Q196 36 208 44Z",
      "M218 46L232 17Q252 36 286 58Z",
      "M230 106L246 136Q260 118 290 98Z",
      "M110 114L130 143Q144 130 150 114Z",
    ],
    paint: (
      <>
        <path d="M0 0H420V72C300 70 220 62 130 62C80 62 40 70 0 86Z" fill="#a9c1d2" />
        <path d="M0 0H420V68C300 58 220 48 136 48C80 48 44 62 0 80Z" fill="#43627f" />
        {line("M96 66C170 62 260 72 344 79", "#6f8ca4")}
        {line("M84 40C104 62 104 92 82 118", "#6f8ca4")}
        {line("M66 50C78 66 78 88 64 108", "#b3c8d7")}
        {line("M8 85L38 90", "#43627f")}
        <circle cx="91" cy="68" r="5" fill="#2c4965" />
        <path d="M112 86Q142 76 166 94Q140 104 112 96Z" fill="#7f9db5" />
        <Eye x={48} y={71} r={8.5} />
      </>
    ),
  },
  bream: {
    fin: "#8aa3ba",
    belly: "#eaf2f8",
    body: "M12 112C20 78 56 36 120 31C186 27 244 62 290 85L308 88V108C254 124 204 158 134 159C74 159 24 140 12 112Z",
    fins: [
      "M300 88C318 80 332 60 350 42C343 64 339 82 338 98C339 114 343 132 350 156C332 138 318 116 300 108Z",
      "M92 42L104 14Q111 22 120 10Q127 20 137 11Q143 22 154 16Q160 27 171 23Q177 34 188 31Q196 43 206 41Q236 52 262 76Z",
      "M192 146L206 168Q238 152 268 116Z",
      "M108 154L134 184Q148 170 152 154Z",
    ],
    paint: (
      <>
        <path d="M0 0H360V92C290 84 210 66 130 66C80 66 40 84 0 104Z" fill="#b5c9d9" />
        <path d="M0 0H360V88C290 74 200 46 124 48C76 50 40 76 0 98Z" fill="#64839f" />
        {line("M98 60C170 58 240 78 304 96", "#8aa3ba")}
        {line("M88 38C112 70 112 116 84 156", "#8aa3ba")}
        <path d="M96 58Q108 56 110 72Q104 84 98 78Z" fill="#1f3d5b" />
        <path d="M40 68Q46 54 62 50Q58 66 48 78Q42 78 40 68Z" fill="#f2c14b" />
        {line("M12 116Q24 122 38 120", "#64839f")}
        <path d="M108 110Q160 104 192 138Q146 138 108 124Z" fill="#8aa3ba" />
        <Eye x={64} y={84} r={10.5} />
      </>
    ),
  },
  mackerel: {
    fin: "#4c7d95",
    belly: "#f1f8fa",
    body: "M8 68C38 46 92 33 152 31C232 29 304 52 364 61V70C304 82 232 104 152 103C92 102 38 90 8 68Z",
    fins: [
      "M354 61C374 54 390 32 412 16C400 40 394 54 392 65C394 77 400 92 412 116C390 100 374 78 354 70Z",
      "M134 36L148 10Q160 18 172 24Q182 30 192 36Z",
      "M238 42L250 24Q262 36 278 46Z",
      "M240 92L252 110Q264 98 280 86Z",
      "M118 98L134 116Q144 108 148 98Z",
      "M286 49L300 41L302 52ZM304 52L318 45L320 55ZM322 55L336 49L338 58ZM340 58L352 53L354 61Z",
      "M286 85L300 93L302 82ZM304 81L318 89L320 78ZM322 77L336 84L338 74ZM340 74L352 79L354 70Z",
    ],
    paint: (
      <>
        <path d="M0 0H420V74C300 74 220 72 150 74C90 75 50 74 0 72Z" fill="#b9dadf" />
        <path d="M0 0H420V66C300 64 220 60 150 62C90 63 50 66 0 68Z" fill="#2f8093" />
        {line(
          Array.from({ length: 15 }, (_, i) => {
            const x = 78 + i * 19;
            return `M${x} ${24 + Math.max(0, i - 7) * 2}q9 8 1 17q-8 8 1 ${i > 10 ? 10 : 17}`;
          }).join(""),
          "#123c57",
          6,
        )}
        {line("M84 42C98 58 98 80 82 98", "#7fb0bb")}
        {line("M8 69L40 74", "#123c57")}
        <path d="M100 74Q124 66 138 78Q120 88 100 82Z" fill="#4c7d95" />
        <Eye x={50} y={61} r={8.5} />
      </>
    ),
  },
  sardine: {
    fin: "#7fa0b8",
    belly: "#f3f8fb",
    body: "M8 52C32 34 76 24 124 24C180 24 222 38 262 46V56C222 66 180 80 124 80C76 80 28 70 8 56Z",
    fins: [
      "M254 46C272 40 286 26 306 12C298 30 294 42 293 51C294 61 298 74 306 92C286 78 272 62 254 56Z",
      "M118 28L128 6Q146 14 162 30Z",
      "M136 76L146 91Q156 84 160 74Z",
      "M196 68L204 78L244 62L240 56Z",
    ],
    paint: (
      <>
        <path d="M0 0H320V50C230 50 180 44 120 45C70 46 40 50 0 54Z" fill="#a8c8d6" />
        <path d="M0 0H320V46C230 44 180 36 120 37C70 38 40 44 0 50Z" fill="#2d6689" />
        {[96, 120, 144, 168, 192, 216].map((x, i) => (
          <circle key={x} cx={x} cy={50 + i * 0.3} r={4 - i * 0.3} fill="#2a5574" />
        ))}
        {line("M72 32C86 46 86 62 70 78", "#7fa0b8")}
        {line("M58 36C66 46 66 60 56 74", "#c3d6e1", 2)}
        {line("M8 55L30 50", "#2d6689")}
        <Eye x={40} y={47} r={7.5} />
      </>
    ),
  },
  mullet: {
    fin: "#f2a08c",
    belly: "#fde3da",
    body: "M14 86C16 62 38 36 82 32C146 27 214 48 272 60V78C214 92 152 106 92 104C48 103 18 100 14 86Z",
    fins: [
      "M264 60C282 54 296 38 316 22C308 42 304 56 303 69C304 82 308 96 316 118C296 102 282 86 264 78Z",
      "M96 36L108 6Q116 14 124 11Q132 22 140 24Q148 34 158 40Z",
      "M178 46L190 24Q206 40 226 54Z",
      "M176 94L190 116Q204 102 222 86Z",
      "M88 100L108 124Q118 114 124 100Z",
      "M34 98C44 114 60 121 80 119C62 116 52 108 44 98Z",
    ],
    paint: (
      <>
        <path d="M0 0H330V72C220 78 150 82 90 78C50 76 30 74 0 82Z" fill="#ee7d6b" />
        <path d="M0 0H330V62C220 56 150 44 90 46C56 48 30 62 0 78Z" fill="#cf4a4a" />
        {line("M84 60C150 58 220 64 272 67", "#f6c257", 5)}
        {line("M84 78C150 80 220 76 272 72", "#f6c257", 5)}
        {line("M74 34C92 56 92 82 72 104", "#b53c42")}
        {line("M14 90Q26 94 38 90", "#b53c42")}
        <path d="M94 84Q120 80 138 94Q114 100 94 94Z" fill="#f2a08c" />
        <Eye x={50} y={58} r={8.5} />
      </>
    ),
  },
  turbot: {
    fin: "#7b8fa3",
    belly: "#5d758d",
    body: TURBOT_BODY,
    fins: [
      fringe(152, 14),
      fringe(212, 346),
      "M272 132L296 134C312 122 328 116 342 112Q350 150 342 188C328 184 312 178 296 166L272 168Z",
    ],
    paint: (
      <>
        <path d="M20 0H300V150C230 190 90 190 20 150Z" fill="#6d869d" />
        {line("M96 150C116 104 146 106 170 134C184 149 230 150 284 150", "#48607a", 3)}
        {line("M98 86C116 112 118 170 102 212", "#48607a", 3)}
        <path d="M118 158Q152 152 168 172Q148 192 118 178Z" fill="#8ea3b6" />
        {line("M30 146Q46 152 54 174", "#33495f", 3.5)}
        {[
          [140, 78, 7],
          [176, 66, 5],
          [204, 92, 8],
          [236, 112, 5],
          [168, 104, 4],
          [250, 134, 4],
          [196, 122, 5],
          [128, 206, 6],
          [160, 222, 8],
          [196, 206, 5],
          [226, 184, 7],
          [184, 176, 4],
          [246, 168, 4],
          [144, 240, 4],
          [120, 104, 4],
          [212, 226, 4],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={r > 5 ? "#48607a" : "#9fb3c4"} />
        ))}
        <Eye x={74} y={120} r={10} ring="#c8d6e1" />
        <Eye x={70} y={150} r={10} ring="#c8d6e1" />
      </>
    ),
  },
  squid: {
    fin: "#dba6b8",
    belly: "#f6dfe5",
    body: "M172 53C244 44 336 52 444 85C336 118 244 126 172 117Q162 85 172 53Z",
    fins: [
      "M276 54C312 6 356 10 444 85C356 160 312 164 276 116Z",
      arm(66, 54, 34),
      arm(74, 40, 60),
      arm(82, 34, 78),
      arm(90, 38, 98),
      arm(98, 50, 118),
      arm(104, 66, 138),
      "M146 78C100 60 70 30 34 26C22 18 10 16 4 24C10 34 24 36 34 32C68 36 98 68 146 84Z",
      "M146 88C100 104 74 146 36 148C24 156 12 158 6 150C12 140 26 138 36 142C70 138 98 98 146 82Z",
      "M180 60Q158 50 138 64V106Q158 120 180 110Z",
    ],
    paint: (
      <>
        <path d="M150 30H460V84C360 76 260 74 150 76Z" fill="#e9bfcc" />
        {[
          [196, 66, 4],
          [216, 82, 3],
          [230, 62, 5],
          [252, 78, 4],
          [268, 60, 3],
          [286, 74, 5],
          [308, 64, 3],
          [322, 80, 4],
          [346, 70, 4],
          [368, 82, 3],
          [392, 78, 3],
          [204, 102, 3],
          [240, 104, 4],
          [278, 100, 3],
          [316, 100, 4],
          [352, 98, 3],
        ].map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#b8607f" />
        ))}
      </>
    ),
  },
};

const IDS = Object.keys(FISHES) as FishId[];

/* Crushed ice: a jittered grid of chips in four close tones, each with one lit facet. */
const hash = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
const COLS = 20;
const ROWS = 11;
const corner = (c: number, r: number) => {
  const n = r * 31 + c;
  return [
    Math.round((c - 0.5 + hash(n) * 0.8) * 80),
    Math.round((r - 0.5 + hash(n + 500) * 0.8) * 80),
  ];
};
const TONES = ["", "", "", ""];
let facets = "";
for (let r = 0; r < ROWS; r++)
  for (let c = 0; c < COLS; c++) {
    const [a, b, d, e] = [corner(c, r), corner(c + 1, r), corner(c + 1, r + 1), corner(c, r + 1)];
    TONES[Math.floor(hash(r * 57 + c * 3 + 90) * 4)] += `M${a}L${b}L${d}L${e}Z`;
    if (hash(r * 13 + c * 7 + 40) > 0.45) {
      const m = [Math.round((a[0] + d[0]) / 2), Math.round((a[1] + d[1]) / 2)];
      facets += `M${a}L${b}L${m}Z`;
    }
  }

/** Put once at the top of the page: every fish, its outline and the ice. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      {IDS.map((id) => {
        const f = FISHES[id];
        const box = `0 0 ${byId(id).size.join(" ")}`;
        return [
          <symbol key={id} id={`fm-${id}`} viewBox={box}>
            <clipPath id={`fm-${id}-c`}>
              <path d={f.body} />
            </clipPath>
            {f.fins.map((d) => (
              <path key={d} d={d} fill={f.fin} />
            ))}
            {id === "turbot" && (
              <path d={rays(152, 14) + rays(212, 346)} stroke="#5d758d" strokeWidth="2" />
            )}
            {id === "squid" && (
              <>
                <Eye x={156} y={62} r={10} />
                <Eye x={156} y={109} r={10} />
              </>
            )}
            <path d={f.body} fill={f.belly} />
            <g clipPath={`url(#fm-${id}-c)`}>{f.paint}</g>
          </symbol>,
          <symbol key={`${id}-o`} id={`fm-${id}-o`} viewBox={box}>
            {[...f.fins, f.body].map((d) => (
              <path key={d} d={d} fill="currentColor" />
            ))}
          </symbol>,
        ];
      })}
      <symbol id="fm-fillet" viewBox="0 0 330 110">
        <path
          d="M8 60C30 28 96 14 160 18C226 22 280 40 322 52C282 74 226 94 150 94C80 94 26 84 8 60Z"
          fill="#7f9db5"
        />
        <path
          d="M8 56C30 24 96 8 160 12C226 16 280 36 322 50C282 66 226 84 150 84C80 84 26 76 8 56Z"
          fill="#fbe9e4"
        />
        <path
          d="M30 54C100 44 220 44 300 50M96 20Q116 34 104 47M140 16Q160 32 148 46M184 18Q204 32 192 45M228 26Q244 36 234 46M96 80Q114 68 104 53M140 82Q160 68 148 52M184 81Q204 66 192 52M228 74Q244 64 234 52"
          fill="none"
          stroke="#efc3b9"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </symbol>
      <symbol id="fm-ice" viewBox="34 34 1500 871" preserveAspectRatio="xMidYMax slice">
        {["#e3f1f9", "#d9ebf6", "#ecf6fb", "#d0e5f2"].map((fill, i) => (
          <path key={fill} d={TONES[i]} fill={fill} stroke={fill} strokeWidth="1" />
        ))}
        <path d={facets} fill="#f7fcff" opacity="0.5" />
      </symbol>
    </svg>
  );
}

export function FishArt({ id, className }: { id: FishId; className?: string }) {
  const { size, tilt } = byId(id);
  return (
    <svg
      viewBox={`0 0 ${size.join(" ")}`}
      className={className}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <use href={`#fm-${id}`} />
    </svg>
  );
}

/** The dent a fish leaves in the ice: a lit lower edge under a shaded hollow. */
export function Imprint({ id, className }: { id: FishId; className?: string }) {
  const { size, tilt } = byId(id);
  return (
    <svg
      viewBox={`0 0 ${size.join(" ")}`}
      className={className}
      style={{ "--tilt": `${tilt}deg` } as CSSProperties}
      aria-hidden="true"
    >
      <use href={`#fm-${id}-o`} x="3" y="5" color="#ffffff" />
      <use href={`#fm-${id}-o`} color="#7fadcb" />
      <use href={`#fm-${id}-o`} x="2" y="4" color="#a9cce1" clipPath={`url(#fm-${id}-c)`} />
    </svg>
  );
}

export function Ice({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href="#fm-ice" width="100%" height="100%" />
    </svg>
  );
}
