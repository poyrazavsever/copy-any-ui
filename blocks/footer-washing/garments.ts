/*
 * What hangs on the line. Every piece is a handful of flat paths in its own small coordinate system.
 * The same paths are drawn as SVG for the first paint and painted onto the moving cloth.
 */

export type Layer = {
  d: string;
  /** Name of a colour on the root of the block. */
  tone: string;
  /** With a width the path is a seam instead of a filled piece. */
  line?: number;
  dash?: number[];
  alpha?: number;
};
export type Garment = {
  id: string;
  w: number;
  h: number;
  /** Where the two pegs hold it, in its own coordinates. */
  pegs: [number, number][];
  /** The place for the words: left, top, right, bottom. */
  words: [number, number, number, number];
  /** How much it keeps its width: cut and sewn clothes more than a towel. */
  firm: number;
  layers: Layer[];
};

const ink = "--sec-fg";
const seam = (d: string, tone = ink): Layer => ({
  d,
  tone,
  line: 1.6,
  dash: [6, 4.5],
  alpha: 0.42,
});

const body =
  "M104 9C116 41 184 41 196 9L236 16C258 24 274 46 296 88L254 124L241 104L243 368Q150 377 57 368L59 104L46 124L4 88C26 46 42 24 64 16Z";
const shirt: Garment = {
  id: "shirt",
  w: 300,
  h: 380,
  pegs: [
    [84, 15],
    [216, 15],
  ],
  words: [59, 74, 241, 354],
  firm: 0.42,
  layers: [
    { d: body, tone: "--cloth-white" },
    {
      d: "M104 9C116 41 184 41 196 9L186 7C176 30 124 30 114 7Z",
      tone: "--cloth-coral",
    },
    { d: "M296 88L254 124L248 114L289 78Z M4 88L46 124L52 114L11 78Z", tone: "--cloth-coral" },
    seam("M58 357Q150 366 242 357"),
    seam("M60 104C62 72 60 44 66 18M240 104C238 72 240 44 234 18"),
  ],
};

const gown =
  "M84 5L108 5C112 58 168 58 172 5L196 5C196 48 200 76 216 98C206 122 202 138 202 158C222 230 252 330 276 424Q140 446 4 424C28 330 58 230 78 158C78 138 74 122 64 98C80 76 84 48 84 5Z";
const dress: Garment = {
  id: "dress",
  w: 280,
  h: 440,
  pegs: [
    [96, 9],
    [184, 9],
  ],
  words: [48, 166, 232, 420],
  firm: 0.5,
  layers: [
    { d: gown, tone: "--cloth-coral" },
    {
      d: "M78 146C78 150 78 154 78 158L74 170Q140 180 206 170L202 158C202 154 202 150 202 146Q140 156 78 146Z",
      tone: "--cloth-white",
    },
    seam("M9 410Q140 431 271 410"),
    seam("M108 6C110 66 170 66 172 6"),
  ],
};

const stripes = [336, 356, 376].map((y, i) => `M3 ${y}H237V${y + (i === 1 ? 12 : 8)}H3Z`).join("");
const towel: Garment = {
  id: "towel",
  w: 240,
  h: 430,
  pegs: [
    [18, 9],
    [222, 9],
  ],
  words: [24, 42, 216, 326],
  firm: 0.12,
  layers: [
    { d: "M5 4H235Q237 4 237 6V410H3V6Q3 4 5 4Z", tone: "--cloth-butter" },
    { d: stripes, tone: "--cloth-white" },
    {
      d: Array.from({ length: 30 }, (_, i) => `M${7 + i * 7.8} 409V${424 + (i % 3)}`).join(""),
      tone: "--cloth-butter",
      line: 3.4,
    },
    seam("M4 20H236"),
  ],
};

const check = Array.from(
  { length: 9 },
  (_, i) => `M${8 + i * 26.4} 304h13.2v13.2h-13.2zM${21.2 + i * 26.4} 317.2h13.2v13.2h-13.2z`,
).join("");
const pillow: Garment = {
  id: "pillow",
  w: 250,
  h: 350,
  pegs: [
    [19, 9],
    [231, 9],
  ],
  words: [24, 28, 226, 296],
  firm: 0.14,
  layers: [
    {
      d: "M6 4H244Q247 4 247 7V343Q247 346 244 346H6Q3 346 3 343V7Q3 4 6 4Z",
      tone: "--cloth-grass",
    },
    { d: check, tone: "--cloth-white" },
    seam("M4 292H246"),
    seam("M4 18H246"),
  ],
};

export const garments = { shirt, dress, towel, pillow };
export type GarmentId = keyof typeof garments;
