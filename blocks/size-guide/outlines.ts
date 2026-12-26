import { type Garment, garments, type Kind } from "./sizes";

/* Pattern outlines, worked out from the size table. Units are tenths of a centimetre; the pieces lie on top of each
   other at the neck or the waist, the way graded patterns are nested. */

const n = (v: number) => Math.round(v * 10);
const P = (x: number, y: number) => `${n(x)} ${n(y)}`;

/** One half as a list of steps; the other half is the same list walked backwards and mirrored. */
type Step = { to: [number, number]; c?: [[number, number], [number, number]] };

function whole(start: [number, number], steps: Step[], open = false) {
  let d = `M${P(...start)}`;
  for (const s of steps)
    d += s.c ? `C${P(...s.c[0])} ${P(...s.c[1])} ${P(...s.to)}` : `L${P(...s.to)}`;
  const at = [start, ...steps.map((s) => s.to)];
  for (let i = steps.length - 1; i >= 0; i--) {
    const [x, y] = at[i];
    const c = steps[i].c;
    d += c ? `C${P(-c[1][0], c[1][1])} ${P(-c[0][0], c[0][1])} ${P(-x, y)}` : `L${P(-x, y)}`;
  }
  return open ? d : `${d}Z`;
}

export type Drawing = {
  /** The outline of the whole garment. */
  edge: string;
  /** Seams and details, thin. */
  seams: string;
  buttons: [number, number][];
  notches: [number, number, number][];
  /** Half the width at the tape, the height of the tape, and where the size label sits. */
  half: number;
  tape: number;
  label: [number, number];
};

function sleeve(tip: [number, number], long: number, wide: number, angle: number) {
  const a = (angle * Math.PI) / 180;
  const o = [Math.cos(a), Math.sin(a)];
  const out: [number, number] = [tip[0] + o[0] * long, tip[1] + o[1] * long];
  const inn: [number, number] = [out[0] - o[1] * wide, out[1] + o[0] * wide];
  return { out, inn, o };
}

function shirt(g: Garment, i: number): Drawing {
  const w = g.made[i] / 4;
  const [sh, L, sl] = g.rows.map((r) => r.values[i]);
  const s = sh / 2;
  const neck = 7.6 + i * 0.22;
  const arm = 24 + i * 0.75;
  const cuff = 11.5 + i * 0.25;
  const { out, inn, o } = sleeve([s, 4.6], sl, cuff, 60);
  const side = L - 9;
  const back = (k: number): [number, number] => [out[0] - o[0] * k, out[1] - o[1] * k];
  const inside = (k: number): [number, number] => [inn[0] - o[0] * k, inn[1] - o[1] * k];
  const [c1, c2] = [back(6.5), inside(6.5)];
  const edge = whole(
    [0, 1.6],
    [
      {
        to: [neck, 0],
        c: [
          [neck * 0.5, 1.6],
          [neck * 0.85, 1.2],
        ],
      },
      { to: [s, 4.6] },
      {
        to: out,
        c: [
          [s + 3.4, 6.4],
          [s + 6, 11],
        ],
      },
      { to: inn },
      {
        to: [w, arm],
        c: [
          [inn[0] - 9, inn[1] - 14],
          [w + 3.4, arm + 7],
        ],
      },
      {
        to: [w - 0.4, side],
        c: [
          [w - 0.9, arm + 16],
          [w - 0.9, side - 16],
        ],
      },
      {
        to: [0, L],
        c: [
          [w - 1.6, side + 6.4],
          [w * 0.62, L],
        ],
      },
    ],
  );
  const hole = `M${P(s, 4.6)}C${P(s - 2.6, 11)} ${P(s - 2.6, arm - 5)} ${P(w, arm)}`;
  const holeL = `M${P(-s, 4.6)}C${P(-s + 2.6, 11)} ${P(-s + 2.6, arm - 5)} ${P(-w, arm)}`;
  const collar = [1, -1]
    .map(
      (m) =>
        `M${P(m * neck, 0)}C${P(m * neck * 0.9, 4)} ${P(m * 3, 7.4)} ${P(0, 8.6)}L${P(m * 6.6, 13.4)}L${P(m * (neck + 2), 2.4)}L${P(m * neck, 0)}`,
    )
    .join("");
  const pocket = `M${P(6.4, arm + 6)}h${n(10.6)}v${n(10)}l${n(-5.3)} ${n(2.4)}l${n(-5.3)} ${n(-2.4)}z`;
  return {
    edge,
    seams: `${hole}${holeL}${collar}${pocket}M${P(-1.7, 9.9)}V${n(L - 0.1)}M${P(1.7, 9.9)}V${n(L - 0.1)}M${P(...c1)}L${P(...c2)}M${P(-c1[0], c1[1])}L${P(-c2[0], c2[1])}`,
    buttons: [0, 1, 2, 3, 4, 5].map((k) => [0, n(13.5 + k * ((L - 26) / 5))]),
    notches: [
      [n(w - 0.6), n(L * 0.62), 180],
      [n(-w + 0.6), n(L * 0.62), 0],
    ],
    half: n(w),
    tape: n(arm + 4.2),
    label: [n(-w * 0.3 + i * 2.6), n(L - 0.4)],
  };
}

function jacket(g: Garment, i: number): Drawing {
  const w = g.made[i] / 4;
  const [sh, L, sl] = g.rows.map((r) => r.values[i]);
  const s = sh / 2 + 0.6;
  const neck = 8 + i * 0.15;
  const arm = 23.5 + i * 0.6;
  const cuff = 14 + i * 0.2;
  const { out, inn, o } = sleeve([s, 4], sl, cuff, 66);
  const edge = whole(
    [0, 1.8],
    [
      {
        to: [neck, 0],
        c: [
          [neck * 0.5, 1.8],
          [neck * 0.85, 1.2],
        ],
      },
      { to: [s, 4] },
      {
        to: out,
        c: [
          [s + 5, 5.4],
          [s + 7.4, 14],
        ],
      },
      { to: inn },
      {
        to: [w, arm],
        c: [
          [inn[0] - 7, inn[1] - 14],
          [w + 3.6, arm + 9],
        ],
      },
      {
        to: [w + 0.6, L - 1.2],
        c: [
          [w - 3, arm + 17],
          [w - 1.2, L - 24],
        ],
      },
      {
        to: [6.4, L],
        c: [
          [w * 0.7, L - 0.2],
          [w * 0.5, L],
        ],
      },
      {
        to: [0, L - 7],
        c: [
          [2.4, L],
          [0.4, L - 3],
        ],
      },
    ],
  );
  const roll = 40 + i * 0.6;
  const parts = [1, -1].map((m) => {
    const x = (v: number) => m * v;
    const k = (v: number): [number, number] => [x(out[0] - o[0] * v), out[1] - o[1] * v];
    return [
      `M${P(x(s), 4)}C${P(x(s - 3), 11)} ${P(x(s - 3), arm - 5)} ${P(x(w), arm)}`,
      /* collar, notch and lapel */
      `M${P(x(neck), 0)}L${P(x(neck + 2.6), 1.6)}L${P(x(12.2), 11.4)}L${P(x(8.2), 13.2)}M${P(x(9.4), 12.7)}L${P(x(14.6), 14.6)}C${P(x(11.6), 26)} ${P(x(5.4), 34)} ${P(m > 0 ? 1.6 : -0.6, roll)}`,
      `M${P(x(neck), 0)}C${P(x(6.6), 14)} ${P(x(3.4), 28)} ${P(m > 0 ? 1.6 : -0.6, roll)}`,
      /* pocket flap and dart */
      `M${P(x(8.6), L * 0.66)}L${P(x(23 + i * 0.3), L * 0.645)}L${P(x(23.4 + i * 0.3), L * 0.645 + 5)}L${P(x(8.8), L * 0.66 + 5)}Z`,
      `M${P(x(12.6), arm + 8)}L${P(x(13.4), L * 0.655)}`,
      [2, 4, 6]
        .map((v) => {
          const a = k(v);
          return `M${P(a[0] - x(1.4), a[1] + 0.6)}h1`;
        })
        .join(""),
    ].join("");
  });
  return {
    edge,
    seams: `${parts.join("")}M${P(1.6, roll)}V${n(L - 5)}`,
    buttons: [
      [0, n(roll + 2.4)],
      [0, n(roll + 13)],
    ],
    notches: [
      [n(w - 1.9), n(L * 0.56), 180],
      [n(-w + 1.9), n(L * 0.56), 0],
    ],
    half: n(w),
    tape: n(arm + 4.4),
    label: [n(-24.4 + i * 3.1), n(L - 0.3)],
  };
}

function trousers(g: Garment, i: number): Drawing {
  const w = g.made[i] / 4;
  const [hips, leg, hem] = g.rows.map((r) => r.values[i]);
  const h = hips / 4;
  const rise = 27 + i * 0.45;
  const L = rise + leg;
  const wide = hem / 2;
  const mid = 17 + i * 0.42;
  const seam: [number, number][] = [
    [h, 19],
    [h + 0.6, 40],
    [mid + wide / 2 + 0.6, 66],
    [mid + wide / 2, L],
  ];
  const along = (t: number) =>
    [0, 1].map(
      (k) =>
        (1 - t) ** 3 * seam[0][k] +
        3 * (1 - t) ** 2 * t * seam[1][k] +
        3 * (1 - t) * t * t * seam[2][k] +
        t ** 3 * seam[3][k],
    );
  const edge = whole(
    [0, 0.8],
    [
      {
        to: [w, 0],
        c: [
          [w * 0.4, 0.8],
          [w * 0.7, 0.5],
        ],
      },
      {
        to: [h, 19],
        c: [
          [w + 1, 6],
          [h - 0.2, 12],
        ],
      },
      { to: [mid + wide / 2, L], c: [seam[1], seam[2]] },
      { to: [mid - wide / 2, L] },
      {
        to: [0, rise],
        c: [
          [mid - wide / 2 - 1, L - 40],
          [1.4, rise + 14],
        ],
      },
    ],
  );
  const parts = [1, -1].map((m) =>
    [
      `M${P(m * (w - 5.4), 4.6)}C${P(m * (w - 3), 12)} ${P(m * (h - 3), 16)} ${P(m * h * 0.995, 17.6)}`,
      `M${P(m * (h * 0.5), 14)}C${P(m * (h * 0.6), 40)} ${P(m * mid, 60)} ${P(m * mid, L - 1)}`,
      `M${P(m * (w * 0.5), 0.6)}v${n(5)}h${n(m * 1.4)}v${n(-5.1)}`,
    ].join(""),
  );
  return {
    edge,
    seams: `${parts.join("")}M${P(-w - 0.3, 4.4)}C${P(-w * 0.4, 5.3)} ${P(w * 0.4, 5.3)} ${P(w + 0.3, 4.4)}M${P(0, 0.8)}V${n(rise)}M${P(3.4, 5.1)}V${n(15)}C${P(3.4, 19)} ${P(2, 20.6)} ${P(0, 21)}`,
    buttons: [[n(1.6), n(2.9)]],
    notches: [
      [n(h + 0.2), n(rise + 2), 180],
      [n(-h - 0.2), n(rise + 2), 0],
    ],
    half: n(w + 0.4),
    tape: n(2.7),
    /* Down the outer seam like stairs. */
    label: [n(-along(0.42 + i * 0.045)[0]), n(along(0.42 + i * 0.045)[1])],
  };
}

const makers = { shirt, trousers, jacket };

export const drawings = Object.fromEntries(
  garments.map((g) => [g.kind, g.sizes.map((_, i) => makers[g.kind](g, i))]),
) as Record<Kind, Drawing[]>;

/** The part of the sheet each garment needs, in the same units. */
export const views: Record<Kind, { x: number; y: number; w: number; h: number }> = {
  shirt: { x: -640, y: -55, w: 1280, h: 930 },
  trousers: { x: -780, y: -70, w: 1560, h: 1250 },
  jacket: { x: -620, y: -55, w: 1240, h: 890 },
};
