/*
 * The cut and dyed pieces of the puppets and their little stage. Units are the same everywhere:
 * the cloth is 800 high. Light shines through the colours, dark lines are left undyed, and the
 * holes are real holes. Every piece has empty room around it, so that its blur is never cut off.
 */

export const PAD = 48;

const LINE = "#2b1030";
const TEAL = "#2a9d97";
const TEAL_DEEP = "#1b7378";
const PLUM = "#8c3a7c";
const PLUM_DEEP = "#64265f";
const MUSTARD = "#e3a42c";
const MUSTARD_DEEP = "#c47a1c";
const PALE = "#f3cf8c";

export interface Part {
  w: number;
  h: number;
  /** The shape itself, its lines, and the holes cut into it. */
  body: string;
  holes?: string;
}

const p = (d: string, fill: string, more = "") =>
  `<path d="${d}" fill="${fill}" stroke="${LINE}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const line = (d: string, w = 5) =>
  `<path d="${d}" fill="none" stroke="${LINE}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const dot = (x: number, y: number, r: number, fill = "#000") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
/** An almond-shaped cut, the knife's favourite. */
const slit = (x: number, y: number, long: number, wide: number, turn: number) =>
  `<path d="M0 ${-long / 2}Q${wide} 0 0 ${long / 2}Q${-wide} 0 0 ${-long / 2}Z" transform="translate(${x} ${y}) rotate(${turn})"/>`;
const row = (n: number, at: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => at(i)).join("");

const wave = (w: number, step: number, y: number, h: number) => {
  let d = `M0 140V${y}`;
  for (let x = 0; x < w; x += step)
    d += `q${step * 0.36} 0 ${step * 0.56} ${-h * 0.78}t${step * 0.4} ${-h * 0.1}q${-step * 0.1} ${h * 0.5} ${step * 0.04} ${h * 0.88}`;
  return `${d}V140Z`;
};

const reed = (x: number, y: number, h: number, bend: number, head: boolean) =>
  `<path d="M${x} ${y}Q${x + bend * 0.2} ${y - h * 0.6} ${x + bend} ${y - h}" fill="none" stroke="${LINE}" stroke-width="7" stroke-linecap="round"/>` +
  (head
    ? `<ellipse cx="${x + bend * 0.93}" cy="${y - h + 16}" rx="9" ry="34" transform="rotate(${bend * 0.22} ${x + bend} ${y - h})" fill="${PLUM_DEEP}" stroke="${LINE}" stroke-width="5"/>`
    : `<path d="M${x + 2} ${y - h * 0.35}q${bend > 0 ? 40 : -40} -20 ${bend > 0 ? 66 : -66} -92q-14 60 ${bend > 0 ? -66 : 66} 92Z" fill="${TEAL_DEEP}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/>`);

export const parts = {
  /* ---- the ferryman, a heron ---- */
  heronBody: {
    w: 206,
    h: 270,
    body:
      p(
        "M152 14C194 42 200 122 164 178C134 224 72 248 6 264C20 232 24 206 22 176C18 110 50 22 110 5C126 0 142 5 152 14Z",
        TEAL,
      ) +
      p("M24 172C50 196 104 200 164 178C134 224 72 248 6 264C20 232 24 206 24 172Z", TEAL_DEEP) +
      p("M150 14C176 32 188 74 182 112C160 120 132 98 122 60C118 36 126 6 150 14Z", PLUM) +
      line("M44 176Q40 214 20 252M76 186Q66 214 44 244M108 188Q98 212 80 230"),
    holes:
      row(5, (i) => slit(52 + i * 21, 152 - Math.abs(i - 1) * 3, 26, 9, 24 - i * 9)) +
      row(4, (i) => slit(54 + i * 20, 112 - i * 2, 24, 8, 26 - i * 9)) +
      row(3, (i) => slit(66 + i * 18, 74, 20, 7, 28 - i * 10)) +
      row(4, (i) => dot(140 + i * 8, 36 + i * 19, 4.6)),
  },
  heronNeckLow: {
    w: 54,
    h: 142,
    body: p("M9 122C4 82 8 44 13 14A14 14 0 0 1 41 14C46 44 50 82 45 122A18 18 0 0 1 9 122Z", TEAL),
    holes: row(5, (i) => slit(27, 34 + i * 19, 15, 9, 90)),
  },
  heronNeckHigh: {
    w: 46,
    h: 124,
    body: p("M7 106C4 72 8 42 11 14A12 12 0 0 1 35 14C38 42 42 72 39 106A16 16 0 0 1 7 106Z", TEAL),
    holes: row(4, (i) => slit(23, 34 + i * 19, 13, 8, 90)),
  },
  heronHead: {
    w: 262,
    h: 142,
    body:
      p("M96 66L254 96L92 104Z", MUSTARD) +
      p(
        "M28 88C24 58 48 40 78 44C104 48 116 66 112 86C108 110 84 122 60 118C40 114 30 104 28 88Z",
        TEAL,
      ) +
      p("M64 78C78 66 100 68 114 82C100 92 78 94 64 78Z", PALE) +
      `<circle cx="90" cy="79" r="8" fill="${LINE}"/>` +
      p("M20 58C22 26 52 8 84 14C108 20 118 38 116 58C88 44 48 44 20 58Z", PLUM) +
      p(
        "M14 66C40 44 92 42 132 64C126 74 116 72 108 68C80 56 50 58 24 74C16 78 10 72 14 66Z",
        MUSTARD_DEEP,
      ) +
      p("M58 14a11 11 0 1 1 20 0", MUSTARD),
    holes:
      row(4, (i) => slit(44 + i * 19, 36 - (i === 1 || i === 2 ? 5 : 0), 16, 6, -24 + i * 16)) +
      dot(118, 92, 3),
  },
  heronJaw: {
    w: 176,
    h: 40,
    body: p("M10 8L166 14L34 32C20 34 8 24 10 8Z", MUSTARD_DEEP),
  },
  heronCrest: {
    w: 130,
    h: 54,
    body:
      p("M122 14C84 4 40 10 6 34C46 30 86 30 122 26Z", PLUM) +
      p("M122 22C92 20 58 30 34 48C66 44 98 38 122 32Z", TEAL_DEEP),
  },
  heronArm: {
    w: 60,
    h: 136,
    body: p(
      "M10 20A20 20 0 0 1 50 20C54 60 48 92 42 118A13 13 0 0 1 16 118C8 92 6 56 10 20Z",
      TEAL_DEEP,
    ),
    holes: row(4, (i) => slit(30, 42 + i * 20, 16, 9, 90)),
  },
  heronHand: {
    w: 92,
    h: 168,
    body:
      p(
        "M30 18A15 15 0 0 1 60 18C66 50 74 78 86 108C78 112 72 108 68 102C72 124 74 140 70 156C60 156 56 142 54 126C52 144 46 158 36 162C30 150 34 136 36 122C28 134 20 142 10 142C8 128 18 114 24 98C32 72 28 44 30 18Z",
        TEAL,
      ) + line("M54 126C54 112 52 98 48 86M36 122C38 108 40 98 40 90"),
    holes: row(3, (i) => slit(46, 36 + i * 17, 13, 8, 90)),
  },
  heronThigh: {
    w: 40,
    h: 118,
    body: p(
      "M7 16A13 13 0 0 1 33 16C34 50 28 80 27 104A8 8 0 0 1 12 104C12 80 5 50 7 16Z",
      TEAL_DEEP,
    ),
  },
  heronShin: {
    w: 100,
    h: 134,
    body:
      p(
        "M14 12A7 7 0 0 1 28 12L28 104L88 116C94 120 90 126 84 126L20 122C6 122 6 112 14 108Z",
        MUSTARD,
      ) + line("M28 110L52 122"),
  },

  /* ---- the tailor, a fox ---- */
  foxBody: {
    w: 216,
    h: 272,
    body:
      p(
        "M72 12C96 2 124 2 144 12C166 48 172 102 176 146C184 186 200 222 210 252C178 268 144 266 118 256C82 268 40 266 8 252C24 214 38 184 42 146C46 98 52 46 72 12Z",
        PLUM,
      ) +
      p("M118 256C116 190 124 120 132 60C148 100 152 190 144 264Z", PLUM_DEEP) +
      p(
        "M70 14C94 34 122 34 146 14C156 30 154 44 146 54C122 70 90 70 66 52C60 40 62 26 70 14Z",
        MUSTARD,
      ) +
      p("M126 56C140 90 142 126 134 164L116 162C122 126 120 92 108 62Z", PALE) +
      line("M121 86L131 84M124 104L132 103M124 122L132 122M121 140L130 141", 4) +
      line("M54 172L92 180"),
    holes:
      row(4, (i) => slit(66 + i * 2, 90 + i * 20, 15, 6, 78)) +
      row(6, (i) => slit(32 + i * 14, 238 + (i % 2) * 4, 20, 8, 12 - i * 5)) +
      row(3, (i) => slit(166 + i * 12, 236 + i * 2, 18, 7, -16)) +
      row(3, (i) => dot(150 + i * 3, 104 + i * 32, 6)),
  },
  foxHead: {
    w: 250,
    h: 182,
    body:
      p(
        "M62 34C96 18 134 26 160 58C186 82 214 92 240 98C244 108 236 116 224 118C190 124 172 130 152 140C134 152 116 156 100 156C84 162 62 176 34 174C40 164 42 158 40 150C26 150 14 144 6 136C20 130 26 122 26 112C14 108 8 100 4 90C18 90 26 84 30 74C34 56 44 42 62 34Z",
        MUSTARD,
      ) +
      p(
        "M150 98C178 98 210 100 240 98C244 108 236 116 224 118C190 124 172 130 152 140C134 152 116 156 100 156C104 130 122 102 150 98Z",
        PALE,
      ) +
      p("M222 92C234 92 246 96 246 104C246 112 232 114 224 108Z", LINE) +
      line("M128 68C138 56 154 56 164 66", 6) +
      line("M156 140C178 130 206 124 226 119", 6) +
      `<circle cx="146" cy="84" r="9" fill="${LINE}"/>`,
    holes:
      row(3, (i) => slit(44 + i * 5, 100 + i * 19, 22, 7, 66 - i * 8)) +
      row(3, (i) => slit(72 + i * 5, 92 + i * 19, 18, 6, 62 - i * 8)) +
      row(3, (i) => dot(168 + i * 14, 116 - i * 2, 3)),
  },
  foxJaw: {
    w: 112,
    h: 44,
    body: p("M8 10C38 6 74 4 104 6C100 22 72 36 44 38C22 40 8 28 8 10Z", MUSTARD_DEEP),
  },
  foxEar: {
    w: 70,
    h: 106,
    body:
      p("M10 92C6 58 18 24 34 6C54 26 64 60 60 92A25 12 0 0 1 10 92Z", MUSTARD) +
      p("M24 84C22 62 28 42 34 28C44 44 48 64 46 84Z", PLUM),
  },
  foxArm: {
    w: 58,
    h: 118,
    body: p(
      "M8 22A21 21 0 0 1 50 22C52 54 48 80 44 100A15 15 0 0 1 14 100C10 78 6 52 8 22Z",
      PLUM_DEEP,
    ),
    holes: row(3, (i) => slit(29, 44 + i * 20, 17, 9, 90)),
  },
  foxHand: {
    w: 64,
    h: 138,
    body:
      p("M14 16A17 17 0 0 1 48 16L46 82H16Z", PLUM_DEEP) +
      p("M10 78H52V94H10Z", MUSTARD) +
      p(
        "M14 94H48C54 108 52 122 44 130C40 132 36 130 34 124C32 132 24 132 22 124C16 128 10 124 10 116C10 106 12 100 14 94Z",
        MUSTARD_DEEP,
      ),
    holes: row(2, (i) => slit(31, 38 + i * 20, 15, 8, 90)),
  },
  foxLeg: {
    w: 84,
    h: 132,
    body:
      p("M10 16A17 17 0 0 1 44 16L42 76H14Z", TEAL_DEEP) +
      p("M12 74H46V98C62 100 78 108 78 122H10C10 104 12 90 12 74Z", LINE),
    holes: row(3, (i) => dot(54 + i * 8, 113, 2.6)),
  },
  foxTailA: {
    w: 128,
    h: 84,
    body: p(
      "M116 30A16 16 0 0 1 116 60C86 78 40 82 14 66A24 24 0 0 1 16 20C44 6 88 12 116 30Z",
      MUSTARD,
    ),
    holes: row(3, (i) => slit(40 + i * 24, 42 + i, 28, 8, 70)),
  },
  foxTailB: {
    w: 124,
    h: 90,
    body: p(
      "M112 20A24 24 0 0 1 110 68C82 88 36 88 14 70A26 26 0 0 1 16 20C44 4 84 4 112 20Z",
      MUSTARD,
    ),
    holes: row(3, (i) => slit(38 + i * 24, 45, 30, 8, 72)),
  },
  foxTailC: {
    w: 146,
    h: 84,
    body:
      p("M132 18A24 24 0 0 1 132 66C100 82 50 78 6 34C44 4 96 2 132 18Z", MUSTARD) +
      p("M72 10C52 12 28 20 6 34C28 58 52 70 76 74C64 60 62 50 70 42C62 34 62 22 72 10Z", PALE),
    holes: row(2, (i) => slit(94 + i * 24, 42, 26, 8, 74)),
  },

  /* ---- things ---- */
  boat: {
    w: 560,
    h: 150,
    body:
      p(
        "M10 14C40 40 90 56 150 60H424C484 56 526 38 550 6C548 74 512 126 444 140H128C58 128 16 82 10 14Z",
        PLUM,
      ) +
      p(
        "M14 34C48 64 96 78 150 80H424C478 78 520 60 546 28C546 38 544 46 542 52C512 80 474 96 424 98H150C96 96 50 82 18 54Z",
        MUSTARD,
      ),
    holes: row(9, (i) => slit(156 + i * 32, 119, 26, 9, i % 2 ? 62 : -62)),
  },
  sail: {
    w: 330,
    h: 440,
    body:
      `<path d="M300 6V436" stroke="${LINE}" stroke-width="13" stroke-linecap="round"/>` +
      p("M290 26C250 130 160 250 18 344C110 366 210 366 290 352Z", PALE) +
      p("M290 214C240 250 176 268 92 292L18 344C110 366 210 366 290 352Z", MUSTARD) +
      line("M286 120C262 150 236 176 206 196M286 300C220 324 150 334 74 332", 4),
    holes: `<path d="M196 214L226 222L218 246L250 252L236 284L260 298L222 300L212 276L190 282L202 250L180 242Z"/>`,
  },
  patch: {
    w: 110,
    h: 116,
    body:
      p("M12 16L96 8L102 100L18 108Z", TEAL) +
      line(
        "M4 30L22 28M4 56L24 54M8 84L26 82M108 28L88 30M108 54L90 56M108 80L92 82M36 4L38 22M66 2L68 20M40 114L38 96M70 112L68 94",
        4,
      ),
    holes: row(3, (i) => slit(40 + i * 17, 58, 34, 9, 0)),
  },
  lantern: {
    w: 70,
    h: 118,
    body:
      p("M22 26C22 4 48 4 48 26", "none") +
      p("M14 40L24 26H46L56 40Z", PLUM) +
      `<path d="M14 40H56V96H14ZM35 40V96" fill="none" stroke="${LINE}" stroke-width="6"/>` +
      p("M8 96H62V108H8Z", PLUM),
  },
  jetty: {
    w: 620,
    h: 190,
    body:
      p("M6 8H614V36H6Z", MUSTARD_DEEP) +
      p("M52 36H82V186H52ZM250 36H280V186H250ZM460 36H490V186H460Z", PLUM_DEEP) +
      line("M82 60L250 140M280 60L460 140", 7),
    holes: row(18, (i) => slit(30 + i * 33, 22, 18, 5, 90)),
  },
  reeds: {
    w: 220,
    h: 360,
    body:
      reed(60, 356, 300, -36, true) +
      reed(96, 356, 340, 14, true) +
      reed(130, 356, 250, 44, true) +
      reed(82, 356, 230, -58, false) +
      reed(112, 356, 220, 58, false),
  },
  moon: {
    w: 190,
    h: 190,
    body: `<circle cx="95" cy="95" r="88" fill="${MUSTARD}" stroke="${LINE}" stroke-width="5"/>`,
    holes:
      dot(95, 95, 44) +
      row(12, (i) => `<g transform="rotate(${i * 30} 95 95)">${slit(161, 95, 28, 10, 90)}</g>`),
  },
  waterBack: {
    w: 1920,
    h: 140,
    body: `<path d="${wave(1920, 120, 60, 26)}" fill="${TEAL}"/>`,
    holes: row(32, (i) => slit(30 + i * 60, 88 + (i % 2) * 20, 38, 8, 90)),
  },
  waterFront: {
    w: 1920,
    h: 140,
    body: `<path d="${wave(1920, 160, 66, 36)}" fill="${TEAL_DEEP}" stroke="${LINE}" stroke-width="6"/>`,
    holes: row(24, (i) => slit(40 + i * 80, 104, 46, 9, 90)),
  },
} satisfies Record<string, Part>;

export type PartId = keyof typeof parts;

const urls = new Map<PartId, string>();

export const sizeOf = (id: PartId) => ({ w: parts[id].w + PAD * 2, h: parts[id].h + PAD * 2 });

/** One piece as a picture address. */
export function partUrl(id: PartId) {
  let url = urls.get(id);
  if (!url) {
    const part: Part = parts[id];
    const { w, h } = sizeOf(id);
    const box = `x="${-PAD}" y="${-PAD}" width="${w}" height="${h}"`;
    const cut = part.holes
      ? `<mask id="m" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="#fff"/><g fill="#000">${part.holes}</g></mask>`
      : "";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-PAD} ${-PAD} ${w} ${h}" width="${w}" height="${h}">${cut}<g${cut ? ' mask="url(#m)"' : ""}>${part.body}</g></svg>`;
    url = `data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, " ").replace(/%22/g, "'").replace(/%3D/g, "=").replace(/%2F/g, "/").replace(/%3A/g, ":")}`;
    urls.set(id, url);
  }
  return url;
}
