/*
 * The painted sheets of the paper theatre. Each one is a drawing of 1800 by 1000 units with the
 * middle of the stage at x 900, written as a string so that it can be a picture and a texture.
 */

/** The one colour that shines by itself: lit windows, lanterns, the lamp. */
const LAMP = "#fff09c";
const INK = "#0b2d2c";

export type SheetId =
  | "duskSky"
  | "duskCoast"
  | "town"
  | "boat"
  | "duskSea"
  | "dawnSky"
  | "dawnSea"
  | "rock"
  | "keeper"
  | "dawnWaves"
  | "nightSky"
  | "whaleSea"
  | "whale"
  | "rower"
  | "whaleWaves"
  | "worksWall"
  | "gearBig"
  | "gearMid"
  | "gearSmall"
  | "lens"
  | "backWall"
  | "backs"
  | "bench"
  | "sleepSky"
  | "sleepHill"
  | "sleepShore"
  | "blankSky"
  | "blankHills"
  | "blankFront";

const n = (v: number) => Math.round(v * 10) / 10;
const path = (d: string, fill: string, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const circle = (x: number, y: number, r: number, fill: string, more = "") =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" ${more}/>`;
const group = (at: string, ...parts: string[]) =>
  `<g transform="${at}">${parts.flat().join("")}</g>`;

/** A soft shadow under paper glued onto the same sheet. */
const glue = `<filter id="g" x="-5%" y="-5%" width="110%" height="112%"><feDropShadow dx="0" dy="5" stdDeviation="5" flood-color="#062021" flood-opacity=".34"/></filter>`;
const glued = (...parts: string[]) => `<g filter="url(#g)">${parts.join("")}</g>`;

const sheet = (...parts: string[]) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1800 1000" width="1800" height="1000"><defs>${glue}</defs>${parts.join("")}</svg>`;

/** Waves with a hooked tip, cut in one go from edge to edge. */
function waves(y: number, w: number, h: number, shift: number, fill: string, more = "") {
  let d = `M-40 1000V${y}H${n(-shift)}`;
  for (let x = -shift; x < 1840; x += w) {
    d += `c${n(w * 0.4)} ${n(h * 0.1)} ${n(w * 0.6)} ${n(-h * 0.8)} ${n(w * 0.94)} ${-h}`;
    d += `c${n(-w * 0.1)} ${n(h * 0.3)} ${n(-w * 0.09)} ${n(h * 0.9)} ${n(w * 0.06)} ${h}`;
  }
  return path(`${d}V1000Z`, fill, more);
}

/** A cloud edge: round bites around a centre, used for skies cut as rings. */
function ring(cx: number, cy: number, r: number, bumps: number, turn: number, fill: string) {
  const at = (i: number) => {
    const a = (i / bumps) * Math.PI * 2 + turn;
    const b = a + 0.34 * (Math.PI / bumps) * Math.sin(i * 1.9 + turn);
    const q = r * (1 + 0.075 * Math.sin(i * 2.4 + turn * 3));
    return [n(cx + Math.cos(b) * q * 1.18), n(cy + Math.sin(b) * q)];
  };
  const step = n((r * Math.PI) / bumps);
  let d = `M${at(0).join(" ")}`;
  for (let i = 1; i <= bumps; i++)
    d += `A${n(step * 1.12)} ${n(step * 1.02)} 0 0 1 ${at(i % bumps).join(" ")}`;
  return path(`${d}Z`, fill, 'filter="url(#g)"');
}

/** Paper rings from the outside in, like looking down a tunnel towards the light. */
const rings = (cx: number, cy: number, colours: string[], first = 900, last = 150) =>
  `<rect x="-10" y="-10" width="1820" height="1020" fill="${colours[0]}"/>${colours
    .slice(1)
    .map((c, i, all) => {
      const t = i / Math.max(1, all.length - 1);
      const r = first + (last - first) * t ** 0.86;
      return ring(cx, cy, r, Math.round(21 - 8 * t), i * 0.7 + 0.2, c);
    })
    .join("")}`;

const star = (x: number, y: number, r: number, fill = LAMP) => {
  const k = r * 0.24;
  return path(
    `M${x} ${y - r}L${n(x + k)} ${n(y - k)}L${x + r} ${y}L${n(x + k)} ${n(y + k)}L${x} ${y + r}L${n(x - k)} ${n(y + k)}L${x - r} ${y}L${n(x - k)} ${n(y - k)}Z`,
    fill,
  );
};

const gull = (x: number, y: number, k: number, fill: string) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path(
      "M0 0C-14-22-40-26-62-12C-42-14-24-6-10 12Q0 20 10 12C24-6 42-14 62-12C40-26 14-22 0 0Z",
      fill,
    ),
  );

/** One arched or square window, lit or shut. */
const pane = (x: number, y: number, w: number, h: number, lit = true, arch = false) => {
  const fill = lit ? LAMP : "#123f3e";
  const body = arch
    ? `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`
    : `M${x} ${y}h${w}v${h}h${-w}Z`;
  return `${path(body, fill)}<path d="M${x + w / 2} ${y}v${h}M${x} ${y + h * 0.55}h${w}" stroke="#7a3a2c" stroke-width="3" fill="none"/>`;
};

interface House {
  x: number;
  y: number;
  w: number;
  h: number;
  roof: number;
  wall: string;
  side: string;
  top: string;
  lit: string;
}

/** A narrow gabled house with a shaded side; `lit` is one letter for each window, row by row. */
function house({ x, y, w, h, roof, wall, side, top, lit }: House) {
  const rows = lit.split("/");
  const panes = rows
    .map((row, i) =>
      [...row]
        .map((c, j) => {
          const gap = (w * 0.78) / row.length;
          const pw = Math.min(26, gap * 0.56);
          const px = x + w * 0.05 + gap * j + (gap - pw) / 2;
          return pane(n(px), n(y - h + 26 + i * 62), n(pw), 36, c === "o", i === 0);
        })
        .join(""),
    )
    .join("");
  const eave = 12;
  return glued(
    path(`M${x} ${y}V${y - h}L${x + w / 2} ${y - h - roof}L${x + w} ${y - h}V${y}Z`, wall),
    path(`M${x + w * 0.84} ${y}V${y - h - 10}H${x + w}V${y}Z`, side),
    path(
      `M${x - eave} ${y - h + 8}L${x + w / 2} ${y - h - roof - 14}L${x + w + eave} ${y - h + 8}L${x + w + eave} ${y - h - 12}L${x + w / 2} ${y - h - roof - 36}L${x - eave} ${y - h - 12}Z`,
      top,
    ),
    panes,
  );
}

interface Tower {
  x: number;
  y: number;
  k: number;
  lit: boolean;
  a: string;
  b: string;
  dark: string;
}

/** The lighthouse, 520 units high at k = 1, standing on y. */
function tower({ x, y, k, lit, a, b, dark }: Tower) {
  const edge = (t: number) => 74 - 26 * t;
  const band = (t0: number, t1: number, fill: string) =>
    path(
      `M${n(-edge(t0))} ${n(-t0 * 380)}Q0 ${n(-t0 * 380 + 16)} ${n(edge(t0))} ${n(-t0 * 380)}L${n(edge(t1))} ${n(-t1 * 380)}Q0 ${n(-t1 * 380 + 14)} ${n(-edge(t1))} ${n(-t1 * 380)}Z`,
      fill,
    );
  const bands = [0, 0.2, 0.4, 0.6, 0.8].map((t, i) => band(t, t + 0.2, i % 2 ? b : a)).join("");
  return group(
    `translate(${x} ${y}) scale(${k})`,
    glued(
      bands,
      path("M30 5Q56 4 74 0L48-380Q36-374 20-372Z", dark, 'opacity=".34"'),
      path("M-17 6V-42A17 17 0 0 1 17-42V8Z", INK),
      pane(-9, -128, 18, 28, lit, true),
      pane(-9, -276, 18, 28, lit, true),
    ),
    glued(
      path("M-62-376H62L52-398H-52Z", INK),
      path("M-36-398H36V-462H-36Z", lit ? LAMP : "#1d5553"),
      `<path d="M-36-398V-462M-12-398V-462M12-398V-462M36-398V-462M-62-418H62M-62-418V-396M62-418V-396M-46-418V-396M46-418V-396" stroke="${INK}" stroke-width="5" fill="none"/>`,
      path("M-48-458H48Q40-504 6-514V-534H-6V-514Q-40-504-48-458Z", a),
    ),
  );
}

/** The keeper's daughter, seen from behind: a coat, a hood, a plait and a lantern held up. 200 high. */
const wren = (x: number, y: number, k: number, seated = false) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    path("M44-118Q74-126 92-146L100-138Q84-104 50-92Z", "#133f3d"),
    seated ? "" : path("M-20-8H-4V4H-26ZM8-8H24L30 4H8Z", INK),
    path("M-52-4Q-40-96-24-128Q0-146 26-128Q44-92 54-4Q0 12-52-4Z", "#174b47"),
    path("M4-134Q20-134 26-128Q44-92 54-4Q36 4 22 4Q26-70 4-134Z", INK, 'opacity=".5"'),
    path("M-32-122Q-40-196 4-204Q44-196 34-122Q2-104-32-122Z", "#e9573f"),
    path("M6-204Q44-196 34-122Q26-117 16-115Q30-160 6-204Z", "#b93a2a"),
    path("M-20-116C-52-108-60-90-88-96C-78-84-52-82-34-94C-26-98-18-104-12-110Z", "#e9573f"),
    `<path d="M96-142V-128" stroke="${INK}" stroke-width="4"/>`,
    path("M84-128H108L112-90H80Z", LAMP),
    `<path d="M80-90H112M84-128H108M96-128V-90" stroke="${INK}" stroke-width="5" fill="none"/>`,
  );

const boat = (x: number, y: number, k: number) =>
  group(
    `translate(${x} ${y}) scale(${k})`,
    wren(-6, 6, 0.92, true),
    path("M-150-34L-60 34", "none", `stroke="${INK}" stroke-width="7" stroke-linecap="round"`),
    glued(
      path("M-176-40Q-90-6 0-6Q90-6 178-52Q164 26 104 62H-106Q-158 26-176-40Z", "#f1674c"),
      path("M-176-40Q-90-6 0-6Q90-6 178-52L172-26Q90 18 0 18Q-90 18-170-18Z", "#ffe3b0"),
      path("M-150 14Q0 50 156 6Q142 38 104 62H-106Q-134 46-150 14Z", "#c43f2f"),
    ),
    path("M-60 34L-22 78Q-14 96-30 98Q-46 96-52 82Z", INK),
  );

/** A gear with square teeth and a pattern of cut-outs. */
function gear(r: number, teeth: number, fill: string, deep: string, holes: number) {
  const step = (Math.PI * 2) / teeth;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    for (const [q, t] of [
      [r, 0],
      [r, 0.24],
      [r * 1.12, 0.32],
      [r * 1.12, 0.66],
      [r, 0.76],
    ])
      d += `${d ? "L" : "M"}${n(Math.cos(a + t * step) * q)} ${n(Math.sin(a + t * step) * q)}`;
  }
  d += "Z";
  for (let i = 0; i < holes; i++) {
    const a = (i / holes) * Math.PI * 2;
    const x = Math.cos(a) * r * 0.56;
    const y = Math.sin(a) * r * 0.56;
    const q = r * (holes > 5 ? 0.17 : 0.22);
    d += `M${n(x - q)} ${n(y)}a${n(q)} ${n(q)} 0 1 0 ${n(2 * q)} 0a${n(q)} ${n(q)} 0 1 0 ${n(-2 * q)} 0Z`;
  }
  return `${path(d, fill, 'fill-rule="evenodd"')}<circle r="${n(r * 0.88)}" fill="none" stroke="${deep}" stroke-width="${n(r * 0.035)}"/>${glued(circle(0, 0, r * 0.24, deep), circle(0, 0, r * 0.1, "#ffe3b0"))}`;
}

const pine = (x: number, y: number, k: number, fill: string) =>
  path(
    `M${x} ${n(y - 130 * k)}L${n(x + 30 * k)} ${n(y - 76 * k)}H${n(x + 16 * k)}L${n(x + 44 * k)} ${n(y - 30 * k)}H${n(x + 9 * k)}V${y}H${n(x - 9 * k)}V${n(y - 30 * k)}H${n(x - 44 * k)}L${n(x - 16 * k)} ${n(y - 76 * k)}H${n(x - 30 * k)}Z`,
    fill,
  );

/** Reeds and kelp along the front, cut from one sheet. */
const kelp = (x: number, y: number, k: number, lean: number, fill: string) => {
  let d = `M${x - 10 * k} ${y}`;
  const leaf = [0, 1, 2, 3, 4];
  const px = (t: number) => x + lean * t * t * k;
  for (const i of leaf) {
    const t = (i + 0.4) / 5;
    const s = 1 - t * 0.55;
    d += `L${n(px(t) - 7 * k)} ${n(y - 230 * k * t)}q${n(-58 * s * k)} ${n(-10 * k)} ${n(-66 * s * k)} ${n(-62 * s * k)}q${n(56 * s * k)} ${n(4 * k)} ${n(66 * s * k)} ${n(48 * s * k)}`;
  }
  d += `Q${n(px(1) - 4 * k)} ${n(y - 270 * k)} ${n(px(1.12))} ${n(y - 300 * k)}Q${n(px(1) + 14 * k)} ${n(y - 260 * k)} ${n(px(1) + 7 * k)} ${n(y - 220 * k)}`;
  for (const i of [...leaf].reverse()) {
    const t = (i + 0.1) / 5;
    const s = 1 - t * 0.55;
    d += `L${n(px(t) + 7 * k)} ${n(y - 230 * k * t - 48 * s * k)}q${n(10 * s * k)} ${n(-44 * s * k)} ${n(66 * s * k)} ${n(-48 * s * k)}q${n(-8 * s * k)} ${n(54 * s * k)} ${n(-66 * s * k)} ${n(66 * s * k)}`;
  }
  return path(`${d}L${x + 10 * k} ${y}Z`, fill);
};

const drawings: Record<SheetId, () => string> = {
  /* ---- the ferry steps, dusk ---- */
  duskSky: () =>
    sheet(
      rings(
        770,
        540,
        ["#14504f", "#1e6a66", "#c9503f", "#ee6c51", "#ff8f6c", "#ffb27f", "#ffd18c", "#ffe7a0"],
        860,
        190,
      ),
      circle(770, 540, 122, LAMP),
    ),
  duskCoast: () =>
    sheet(
      path(
        "M-20 1000V640C120 600 220 640 330 610C420 586 470 530 560 540C640 548 660 612 760 622C880 634 960 610 1080 620C1240 632 1300 560 1420 556C1560 552 1660 600 1820 580V1000Z",
        "#a94a41",
      ),
      tower({ x: 560, y: 548, k: 0.34, lit: true, a: "#7f2f33", b: "#b9524a", dark: INK }),
      path(
        "M560 560m-120 90c60-34 170-36 260 6c110 50 200 10 330 40c200 46 470-60 790 0V1000H-20V690C120 640 300 720 440 650Z",
        "#8b3a3c",
      ),
      waves(748, 120, 20, 30, "#246a68"),
    ),
  town: () =>
    sheet(
      path("M930 1000V716Q1000 690 1070 700L1130 640H1820V1000Z", "#174b47"),
      house({
        x: 1520,
        y: 660,
        w: 150,
        h: 210,
        roof: 74,
        wall: "#2f8074",
        side: "#1f625b",
        top: "#0f3c3b",
        lit: "oo/xo/ox",
      }),
      house({
        x: 1370,
        y: 650,
        w: 140,
        h: 290,
        roof: 86,
        wall: "#ffd9a0",
        side: "#e0a877",
        top: "#b93a2a",
        lit: "oo/xo/oo/ox",
      }),
      house({
        x: 1262,
        y: 664,
        w: 118,
        h: 208,
        roof: 66,
        wall: "#e9573f",
        side: "#b93a2a",
        top: "#123f3e",
        lit: "ox/oo/xo",
      }),
      house({
        x: 1142,
        y: 676,
        w: 124,
        h: 268,
        roof: 78,
        wall: "#8fc7a8",
        side: "#5fa189",
        top: "#174b47",
        lit: "oo/ox/oo",
      }),
      house({
        x: 1050,
        y: 706,
        w: 100,
        h: 156,
        roof: 58,
        wall: "#ffb27f",
        side: "#dd7f5c",
        top: "#8f2f2b",
        lit: "oo/xo",
      }),
      glued(
        path("M930 1000V742H996V712H1070V690H1150V668H1820V1000Z", "#205f59"),
        path("M890 1000V796H946V768H1010V738H1088V716H1168V694H1820V1000Z", "#2d7a6e"),
        path("M850 1000V850H908V822H974V792H1050V766H1132V742H1212V720H1820V1000Z", "#3f9480"),
      ),
      `<path d="M1000 742V612M1000 612q0-22 24-22" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/>`,
      path("M1012 592H1040L1046 636H1006Z", LAMP),
      `<path d="M1006 636H1046M1010 592H1042M1026 592V636" stroke="${INK}" stroke-width="6"/>`,
      gull(1110, 330, 0.6, "#fff3d6"),
      gull(560, 300, 0.8, "#fff3d6"),
      gull(690, 236, 0.5, "#fff3d6"),
    ),
  boat: () => sheet(boat(740, 800, 1.16)),
  duskSea: () =>
    sheet(
      waves(842, 172, 40, 60, "#1c615d"),
      waves(890, 210, 48, 130, "#12494a", 'filter="url(#g)"'),
      kelp(330, 1010, 1.5, 60, INK),
      kelp(470, 1010, 1, -30, INK),
      kelp(1420, 1010, 1.25, -70, INK),
      kelp(1530, 1010, 1.7, 40, INK),
    ),

  /* ---- the lamp goes out, dawn ---- */
  dawnSky: () =>
    sheet(
      rings(
        930,
        300,
        ["#1d6a62", "#2f8a78", "#63ae93", "#9bcfac", "#cbe3b4", "#ecedb4", "#fff0b0"],
        900,
        200,
      ),
    ),
  dawnSea: () =>
    sheet(
      ring(420, 560, 92, 9, 0.4, "#e8f0cf"),
      ring(520, 590, 70, 8, 1.4, "#fbf6dc"),
      ring(1420, 470, 100, 9, 2, "#e8f0cf"),
      ring(1310, 508, 66, 8, 0.8, "#fbf6dc"),
      path(
        "M-20 1000V690Q200 640 330 676T640 690H1240Q1360 620 1480 640T1820 660V1000Z",
        "#3f8f80",
      ),
      waves(716, 110, 18, 20, "#2f8074"),
    ),
  rock: () =>
    sheet(
      tower({ x: 930, y: 660, k: 0.92, lit: true, a: "#ee6c51", b: "#fff0d2", dark: "#5c1d1f" }),
      house({
        x: 1016,
        y: 690,
        w: 128,
        h: 92,
        roof: 62,
        wall: "#fff0d2",
        side: "#dcc79d",
        top: "#c43f2f",
        lit: "oo",
      }),
      glued(
        path(
          "M560 1000L600 860L650 846L668 776L742 758L780 700L852 688L884 648H1010L1040 676L1150 684L1186 742L1252 762L1268 838L1330 860L1370 1000Z",
          "#174b47",
        ),
        path(
          "M560 1000L600 860L650 846L668 776L742 758L780 700L852 688L884 648L900 730L830 772L822 850L760 880L750 1000Z",
          "#2a6f66",
        ),
        path("M1010 648L1040 676L1150 684L1186 742L1110 760L1060 728Z", "#23625a"),
      ),
      `<path d="M880 660V620H1180V690M940 660V622M1000 660V622M1060 680V622M1120 684V622" stroke="#fff0d2" stroke-width="5" fill="none" opacity="0"/>`,
      gull(700, 330, 0.9, "#fbf6dc"),
      gull(1230, 250, 0.6, "#fbf6dc"),
      gull(1160, 380, 0.42, "#fbf6dc"),
    ),
  keeper: () =>
    sheet(
      glued(
        path("M380 1000L420 880L500 862L540 818H680L716 872L770 892L800 1000Z", "#0f3c3b"),
        path("M380 1000L420 880L500 862L540 818L556 890L520 1000Z", "#205f59"),
      ),
      wren(610, 822, 0.98),
    ),
  dawnWaves: () =>
    sheet(
      waves(872, 190, 44, 30, "#1c615d"),
      waves(912, 230, 48, 150, "#0f3c3b", 'filter="url(#g)"'),
      kelp(400, 1010, 1.1, -40, INK),
      kelp(1470, 1010, 1.6, 50, INK),
      kelp(1370, 1010, 0.95, -40, INK),
    ),

  /* ---- the whale road, night ---- */
  nightSky: () =>
    sheet(
      rings(
        1130,
        270,
        ["#082628", "#0b3536", "#0f4746", "#155b57", "#1f7169", "#33897a", "#5ba58e"],
        960,
        180,
      ),
      circle(1130, 270, 104, LAMP),
      ...(
        [
          [520, 190, 16],
          [650, 330, 9],
          [440, 380, 11],
          [780, 150, 10],
          [860, 400, 8],
          [1420, 480, 12],
          [1480, 170, 14],
          [330, 240, 9],
          [610, 110, 8],
          [1620, 340, 10],
          [180, 160, 12],
        ] as const
      ).map(([x, y, r]) => star(x, y, r)),
    ),
  whaleSea: () =>
    sheet(
      waves(700, 130, 24, 40, "#1b6663"),
      waves(752, 160, 30, 90, "#17595a", 'filter="url(#g)"'),
    ),
  whale: () =>
    sheet(
      group(
        "translate(890 720)",
        path(
          "M330-40C420-40 470-110 486-196C440-196 404-226 396-270C450-262 492-250 512-216C536-252 584-262 636-256C626-204 580-184 540-190C532-70 470 60 330 90Z",
          "#3f9c92",
        ),
        glued(
          path(
            "M-400 60C-420-70-330-176-170-192C40-212 250-160 372-46C420 10 420 110 360 180H-330C-380 140-396 110-400 60Z",
            "#4fb0a1",
          ),
          path(
            "M-400 60C-380 66-330 40-250 60C-80 104 120 120 300 40C350 20 392 0 398 20C410 80 400 140 360 180H-330C-380 140-396 110-400 60Z",
            "#ffe3b0",
          ),
        ),
        `<path d="M-330 92C-120 150 130 160 380 70M-330 126C-110 176 120 184 372 108" stroke="#e8b98a" stroke-width="8" fill="none"/>`,
        circle(-268, -4, 13, INK),
        `<path d="M-292-30q24-20 50-6" stroke="#2f8379" stroke-width="7" fill="none" stroke-linecap="round"/>`,
        path("M-60 60C-20 90 0 170-50 230C-110 200-130 130-120 74Z", "#358b81"),
        glued(
          path(
            "M-150-184C-120-236-40-262 30-250C110-238 160-206 190-150C80-196-60-210-150-184Z",
            "#174b47",
          ),
          pine(-60, -226, 0.62, "#0f3c3b"),
          pine(-14, -238, 0.86, "#123f3e"),
          pine(116, -206, 0.6, "#0f3c3b"),
        ),
        house({
          x: 30,
          y: -226,
          w: 56,
          h: 50,
          roof: 30,
          wall: "#ee6c51",
          side: "#b93a2a",
          top: "#ffe3b0",
          lit: "",
        }),
        path("M46-262h20v22h-20Z", LAMP),
      ),
    ),
  rower: () => sheet(boat(1200, 852, 0.8)),
  whaleWaves: () =>
    sheet(
      waves(872, 180, 42, 100, "#124c4c"),
      waves(916, 220, 46, 20, "#0a3436", 'filter="url(#g)"'),
      kelp(1500, 1010, 1.7, 60, "#06201f"),
      kelp(330, 1010, 1.6, 50, "#06201f"),
      kelp(450, 1010, 1, -30, "#06201f"),
    ),

  /* ---- the works behind the lamp ---- */
  worksWall: () =>
    sheet(
      rings(
        900,
        450,
        ["#123f3e", "#17514d", "#1f665e", "#2f8074", "#4f9f8b", "#86c0a1", "#c4deae"],
        880,
        210,
      ),
    ),
  gearBig: () => sheet(group("translate(1130 560)", gear(270, 18, "#ee6c51", "#b93a2a", 6))),
  gearMid: () => sheet(group("translate(662 640)", gear(196, 13, "#ffd18c", "#d98a55", 5))),
  gearSmall: () => sheet(group("translate(700 318)", gear(128, 9, "#2f8a78", "#174b47", 4))),
  lens: () =>
    sheet(
      glued(
        path("M330 1000V884H1470V1000Z", "#123f3e"),
        path("M360 884V852H1440V884Z", "#2a6f66"),
        ...[430, 610, 790, 970, 1150, 1330].map((x) => circle(x, 868, 8, "#ffe3b0")),
      ),
      kelp(300, 1010, 1.2, 40, INK),
      kelp(1520, 1010, 1.5, 40, INK),
    ),

  /* ---- behind the stage ---- */
  backWall: () =>
    sheet(
      `<rect x="-10" y="-10" width="1820" height="1020" fill="#ee6c51"/>`,
      ...Array.from({ length: 19 }, (_, i) =>
        path(`M${i * 100 - 20} -10h50v1020h-50Z`, i % 2 ? "#e35d44" : "#f7805f"),
      ),
      `<path d="M900 -10V214" stroke="${INK}" stroke-width="6"/>`,
      path("M868 210H932L922 254H878Z", INK),
      circle(900, 296, 50, LAMP),
      `<path d="M884 300l8-22l8 20l8-20l8 22" stroke="#d98a55" stroke-width="5" fill="none"/>`,
    ),
  backs: () =>
    sheet(
      glued(
        path(
          "M520 1000L556 560H484L520 508H540V430H516Q520 380 566 366Q612 380 616 430H592V508H612L648 560H576L612 1000Z",
          "#ffe0a8",
          'transform="translate(60 -20)"',
        ),
        path("M560 1000L616 430L640 432L690 1000Z", "#d9a86c"),
        path("M596 640L672 634V656L596 662ZM586 820L690 812V836L586 844Z", "#ffd18c"),
      ),
      glued(
        path(
          "M800 1000V830C860 640 1000 560 1160 566C1280 570 1370 640 1410 740C1470 700 1500 620 1486 560C1540 560 1580 590 1590 640C1610 590 1650 566 1710 570C1700 640 1660 668 1620 668C1610 800 1540 900 1440 940V1000Z",
          "#ffe0a8",
        ),
        path("M1090 1000L1106 600H1136L1156 1000Z", "#d9a86c"),
        path("M940 1000L1090 742L1112 756L976 1000Z", "#d9a86c"),
        path("M1060 690L1176 676L1180 704L1064 718Z", "#ff9d78"),
        path("M1040 880L1170 872L1172 900L1042 908Z", "#ff9d78"),
      ),
      `<path d="M1240 690l28 28m0-28l-28 28M1300 640c30-24 60 10 34 30M700 560l-22 34M780 610h40" stroke="#b9774a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
    ),
  bench: () =>
    sheet(
      glued(path("M-20 1000V880H1820V1000Z", "#174b47"), path("M-20 880V852H1820V880Z", "#2d7a6e")),
      glued(
        path("M620 852V744H760V852Z", "#fff0d2"),
        path("M612 744H768V764Q750 790 742 764Q734 820 722 764H612Z", "#2f8a78"),
        `<path d="M700 746L776 560" stroke="#d98a55" stroke-width="14" stroke-linecap="round"/>`,
        path("M768 570L786 576L812 500Q788 508 778 530Z", "#ffe3b0"),
        path("M782 540L796 544L812 500Q788 508 782 540Z", "#b93a2a"),
      ),
      group(
        "translate(1060 772) rotate(-14)",
        path("M-10-10L250-34L256-20L0 14Z", "#dfeadb"),
        path("M-10 10L246 44L250 28L4-14Z", "#b7cfc2"),
        circle(4, 0, 9, INK),
        `<path d="M0 0L-74-30M0 0L-70 36" stroke="#123f3e" stroke-width="17"/><ellipse cx="-112" cy="-46" rx="44" ry="30" transform="rotate(18 -112 -46)" fill="none" stroke="#123f3e" stroke-width="17"/><ellipse cx="-106" cy="52" rx="44" ry="30" transform="rotate(-22 -106 52)" fill="none" stroke="#123f3e" stroke-width="17"/>`,
        circle(0, 0, 8, "#ffe3b0"),
      ),
    ),

  /* ---- the island asleep ---- */
  sleepSky: () =>
    sheet(
      rings(690, 300, ["#071f22", "#0a2c2e", "#0e3b3c", "#134b4a", "#1b5f5b", "#2a766d"], 880, 200),
      path("M720 196A110 110 0 1 0 800 370A90 90 0 1 1 720 196Z", LAMP),
      ...(
        [
          [960, 210, 13],
          [1120, 330, 9],
          [1260, 180, 15],
          [520, 160, 9],
          [430, 420, 11],
          [1420, 300, 10],
          [250, 250, 12],
        ] as const
      ).map(([x, y, r]) => star(x, y, r)),
    ),
  sleepHill: () =>
    sheet(
      path(
        "M-20 1000V760C260 700 470 720 620 700C780 660 900 560 1100 556C1300 556 1420 660 1820 700V1000Z",
        "#1b5f5b",
      ),
      tower({ x: 1100, y: 570, k: 0.74, lit: false, a: "#2d7a6e", b: "#5fa189", dark: INK }),
      house({
        x: 1180,
        y: 620,
        w: 150,
        h: 96,
        roof: 62,
        wall: "#3f9480",
        side: "#2d7a6e",
        top: "#123f3e",
        lit: "ox",
      }),
      ring(1330, 430, 26, 7, 0.4, "#5fa189"),
      ring(1376, 366, 36, 7, 1.4, "#5fa189"),
      ring(1450, 286, 48, 8, 0.9, "#5fa189"),
    ),
  sleepShore: () =>
    sheet(
      path("M-20 1000V850C300 800 560 860 900 836S1500 800 1820 850V1000Z", "#0f3c3b"),
      glued(
        path("M520 850Q560 742 700 734Q850 742 900 850Z", "#c43f2f"),
        path("M520 850Q700 800 900 850L890 826Q700 776 532 826Z", "#8f2f2b"),
        path("M600 760Q700 722 812 762L818 772Q700 738 594 774Z", "#ffe3b0"),
      ),
      kelp(420, 1010, 1.2, -40, "#06201f"),
      kelp(1360, 1010, 1.1, 40, "#06201f"),
      kelp(1470, 1010, 1.6, -50, "#06201f"),
    ),

  /* ---- a sheet nobody has painted yet ---- */
  blankSky: () =>
    sheet(
      `<rect x="-10" y="-10" width="1820" height="1020" fill="#d8ead0"/>`,
      `<path d="M900 330m-130 0a130 130 0 1 0 260 0a130 130 0 1 0 -260 0" fill="none" stroke="#6fa08c" stroke-width="5" stroke-dasharray="22 16"/>`,
    ),
  blankHills: () =>
    sheet(
      path(
        "M-20 1000V700C240 600 420 660 600 560C760 470 860 470 980 560C1120 660 1400 520 1820 640V1000Z",
        "#eef6dd",
      ),
      `<path d="M300 720C420 700 480 700 620 610C760 520 860 520 960 600C1100 712 1300 640 1500 620M800 1000V760H850V716H900V672H950" fill="none" stroke="#6fa08c" stroke-width="5" stroke-dasharray="22 16"/>`,
    ),
  blankFront: () =>
    sheet(
      waves(890, 200, 46, 60, "#fffbe6"),
      waves(930, 230, 40, 160, "#e3f0d3", 'filter="url(#g)"'),
    ),
};

const drawn = new Map<SheetId, string>();

/** The sheet as an address that works for a picture and for a texture. */
export function sheetUrl(id: SheetId) {
  let url = drawn.get(id);
  if (!url) {
    const svg = drawings[id]().replace(/\s+/g, " ");
    url = `data:image/svg+xml,${encodeURIComponent(svg).replace(/%20/g, " ").replace(/%22/g, "'").replace(/%3D/g, "=").replace(/%2F/g, "/").replace(/%3A/g, ":")}`;
    drawn.set(id, url);
  }
  return url;
}
