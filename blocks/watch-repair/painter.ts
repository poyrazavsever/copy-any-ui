import { disc, escapeWheel, gear, hand, lever as leverShape, line, pallet, spiral } from "./shapes";
import {
  at,
  escapeLocal,
  escapement,
  leverLine,
  PIN,
  type Point,
  radius,
  TAU,
  train,
  type Wheel,
} from "./works";

/*
 * Draws the movement as ten layers in parallel projection. Every part is a flat outline with a
 * height, so a tilt shows its flank and the layers can be lifted off each other.
 */

export type Pose = {
  /** Where the point (tx, ty) of the focused layer lands on the canvas, in CSS pixels. */
  x: number;
  y: number;
  /** Pixels per unit. */
  scale: number;
  /** 0 looks straight down on the dial, a quarter turn would see it edge-on. */
  tilt: number;
  spin: number;
  tx: number;
  ty: number;
  /** Space between two layers, and extra space round the focused one. */
  gap: number;
  spread: number;
  focus: number;
  /** 1 shows nothing but the escapement. */
  bare: number;
};

export type Paint = {
  plate: string;
  plateEdge: string;
  ruby: string;
  face: string;
  ink: string;
  hand: string;
  axis: string;
  font: string;
};

export const layers = 10;
/** Height of each layer above the back of the plate when everything is put together. */
const rest = [0, 4, 9, 13, 16.5, 19, 24, 27.5, 31, 33];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function layerZ(pose: Pose, layer: number) {
  const open = (l: number) =>
    rest[l] + l * pose.gap + pose.spread * Math.tanh((l - pose.focus) * 1.6);
  // the balance stays in reach of its lever while only the escapement is shown
  if (layer === 5) return mix(open(5), open(4) + rest[5] - rest[4], pose.bare);
  return open(layer);
}

const focusZ = (pose: Pose) => {
  const low = Math.min(layers - 1, Math.max(0, Math.floor(pose.focus)));
  const high = Math.min(layers - 1, low + 1);
  return mix(layerZ(pose, low), layerZ(pose, high), pose.focus - low);
};

export function project(pose: Pose, x: number, y: number, z: number): Point {
  const [c, s] = [Math.cos(pose.spin), Math.sin(pose.spin)];
  const [dx, dy] = [x - pose.tx, y - pose.ty];
  return [
    pose.x + pose.scale * (c * dx - s * dy),
    pose.y +
      pose.scale *
        ((s * dx + c * dy) * Math.cos(pose.tilt) - (z - focusZ(pose)) * Math.sin(pose.tilt)),
  ];
}

const steel = {
  light: "#f4f8f7",
  mid: "#c2cdca",
  dark: "#8d9b98",
  deep: "#5d6c69",
  edge: "#fbfdfc",
};

type Ctx = CanvasRenderingContext2D;
/** Paints the top of a part. `turned` is its angle against the light, which stays where it is. */
type Top = (c: Ctx, turned: number) => void;
type Outline = { path: Path2D; width?: number };

const brushed = (c: Ctx, turned: number, stops = 3) => {
  const g = c.createConicGradient(-turned - 0.7, 0, 0);
  for (let i = 0; i <= stops * 2; i++)
    g.addColorStop(i / (stops * 2), i % 2 ? steel.dark : steel.light);
  return g;
};

const flank = (c: Ctx, turned: number, r: number, tone: string[]) => {
  const [x, y] = [Math.cos(turned) * r, -Math.sin(turned) * r];
  const g = c.createLinearGradient(-x, -y, x, y);
  for (const [i, t] of tone.entries()) g.addColorStop(i / (tone.length - 1), t);
  return g;
};
const rubyFlank = ["#5c0d1c", "#a3263c", "#5c0d1c", "#8a1c31", "#480914"];
const steelFlank = ["#53625f", "#a9b6b3", "#4c5a57", "#7f8e8b", "#3f4c49"];

function jewel(c: Ctx, x: number, y: number, r: number, ruby: string) {
  const dot = (radius: number, fill: string | CanvasGradient) => {
    c.beginPath();
    c.arc(x, y, radius, 0, TAU);
    c.fillStyle = fill;
    c.fill();
  };
  dot(r * 1.62, steel.deep);
  dot(r * 1.5, steel.edge);
  dot(r * 1.12, steel.deep);
  dot(r, ruby);
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r);
  g.addColorStop(0, "rgb(255 190 200 / 0.75)");
  g.addColorStop(0.45, "rgb(255 120 140 / 0.1)");
  g.addColorStop(1, "rgb(60 0 12 / 0.4)");
  dot(r, g);
  dot(r * 0.36, "#40101a");
  dot(r * 0.24, steel.light);
}

function screw(c: Ctx, x: number, y: number, r: number, slot: number) {
  c.beginPath();
  c.arc(x, y, r * 1.18, 0, TAU);
  c.fillStyle = "rgb(20 45 38 / 0.55)";
  c.fill();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  const g = c.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.5, "#aebab7");
  g.addColorStop(1, "#e6edeb");
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  c.moveTo(x - Math.cos(slot) * r, y - Math.sin(slot) * r);
  c.lineTo(x + Math.cos(slot) * r, y + Math.sin(slot) * r);
  c.lineWidth = r * 0.3;
  c.strokeStyle = "#43524f";
  c.stroke();
}

/** Two bridges as branching bars: a rim piece with fingers that end on the jewels. */
function fingers(points: Point[][]) {
  const p = new Path2D();
  for (const [a, b, d] of points) {
    p.moveTo(...a);
    if (d) p.quadraticCurveTo(...b, ...d);
    else p.lineTo(...b);
  }
  return p;
}
const rimPoint = (deg: number, r = 78): Point => [
  Math.cos((deg * TAU) / 360) * r,
  Math.sin((deg * TAU) / 360) * r,
];
function rimArc(p: Path2D, from: number, to: number, r = 78) {
  p.moveTo(...rimPoint(from, r));
  p.arc(0, 0, r, (from * TAU) / 360, (to * TAU) / 360);
  return p;
}

const wheelShapes = () => ({
  barrel: gear("barrel"),
  centrePinion: gear("centrePinion"),
  centre: gear("centre", 5),
  thirdPinion: gear("thirdPinion"),
  third: gear("third", 5),
  fourthPinion: gear("fourthPinion"),
  fourth: gear("fourth", 5),
  escapePinion: gear("escapePinion"),
  escape: escapeWheel(),
  cannon: gear("cannon"),
  minute: gear("minute", 4),
  minutePinion: gear("minutePinion"),
  hour: gear("hour", 4),
});

const BALANCE_R = 29;

function pinShape() {
  const p = new Path2D();
  p.arc(PIN, 0, 0.72, 0, TAU);
  return p;
}

export function createPainter(make: () => HTMLCanvasElement) {
  const wheels = wheelShapes();
  const shape = {
    plate: disc(100),
    drum: disc(radius("barrel") * 0.86, radius("barrel") * 0.78),
    mainspring: spiral(5, radius("barrel") * 0.76, 8.5, 0.6),
    lever: leverShape(),
    entry: pallet("entry"),
    exit: pallet("exit"),
    rim: disc(BALANCE_R, BALANCE_R - 2.6),
    arms: line([
      [-BALANCE_R + 2, 0],
      [BALANCE_R - 2, 0],
    ]),
    roller: disc(5.3),
    pin: pinShape(),
    chapter: disc(98, 85),
    small: disc(17.4, 12.6),
    strut: line([rimPoint(21, 34 + 14.5), rimPoint(21, 87)]),
    trainBridge: rimArc(
      fingers([
        [rimPoint(-44), [44, -30], at.third],
        [rimPoint(-4), [56, 2], at.fourth],
        [rimPoint(33), [54, 36], at.escape],
      ]),
      -48,
      37,
    ),
    barrelBridge: rimArc(
      fingers([
        [rimPoint(-135), at.barrel],
        [rimPoint(162), [-42, 4], at.centre],
      ]),
      158,
      229,
    ),
    cock: rimArc(fingers([[rimPoint(126), [-24, 62], at.balance]]), 114, 138),
    hourHand: hand(48, 13, 2.5, 1.7, 5.2),
    minuteHand: hand(79, 16, 2.1, 1.1, 4.4),
    secondHand: hand(15.6, 5, 0.75, 0.4, 1.9),
    marks: new Path2D(),
    hours: new Path2D(),
    screws: new Path2D(),
  };
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const p = i % 5 ? shape.marks : shape.hours;
    p.moveTo(c * 96.4, s * 96.4);
    p.lineTo(c * (i % 5 ? 94 : 91.8), s * (i % 5 ? 94 : 91.8));
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    shape.screws.moveTo(Math.cos(a) * (BALANCE_R - 0.5), Math.sin(a) * (BALANCE_R - 0.5));
    shape.screws.lineTo(Math.cos(a) * (BALANCE_R + 1.9), Math.sin(a) * (BALANCE_R + 1.9));
  }
  const under = make();
  const over = make();
  let known = "";

  /** One part: soft shadow while it lies on something, its flank, then its top. */
  function part(
    c: Ctx,
    pose: Pose,
    dpr: number,
    [x, y]: Point,
    z: number,
    height: number,
    angle: number,
    outline: Outline[],
    top: Top,
    { r = 30, mirror = 1, tone = steelFlank, shade = 1 } = {},
  ) {
    const place = (level: number, dx = 0, dy = 0) => {
      const [px, py] = project(pose, x, y, level);
      const a = pose.spin + angle;
      const k = pose.scale * dpr;
      const flat = Math.cos(pose.tilt);
      const [cos, sin] = [Math.cos(a), Math.sin(a)];
      c.setTransform(
        k * cos,
        k * sin * flat,
        -k * sin * mirror,
        k * cos * flat * mirror,
        px * dpr + dx * k,
        py * dpr + dy * k,
      );
    };
    const cast = (style: string | CanvasGradient) => {
      for (const { path, width } of outline)
        if (width) {
          c.strokeStyle = style;
          c.lineWidth = width;
          c.lineCap = "round";
          c.lineJoin = "round";
          c.stroke(path);
        } else {
          c.fillStyle = style;
          c.fill(path, "evenodd");
        }
    };
    const resting = Math.max(0, 1 - pose.gap / 6) * shade * (1 - pose.bare);
    if (resting > 0.01)
      for (let i = 1; i <= 4; i++) {
        place(z, i * 0.42, i * 0.85);
        cast(`rgb(8 34 27 / ${0.105 * resting})`);
      }
    const rise = height * Math.sin(pose.tilt) * pose.scale;
    const slices = Math.min(9, Math.ceil(rise / 1.4));
    for (let i = 0; i < slices; i++) {
      place(z + (height * i) / slices);
      if (i === 0) cast(tone[4]);
      else cast(flank(c, pose.spin + angle, r, tone));
    }
    place(z + height);
    top(c, (pose.spin + angle) * mirror);
  }

  const steelTop =
    (path: Path2D, r: number, stops = 3, grooves: number[] = []): Top =>
    (c, turned) => {
      c.fillStyle = brushed(c, turned, stops);
      c.fill(path, "evenodd");
      c.lineWidth = 0.22;
      c.strokeStyle = "rgb(255 255 255 / 0.9)";
      c.stroke(path);
      c.lineWidth = 0.3;
      c.strokeStyle = "rgb(40 60 55 / 0.28)";
      for (const g of grooves) {
        c.beginPath();
        c.arc(0, 0, r * g, 0, TAU);
        c.stroke();
      }
    };

  /** A wheel on its pinion, with the arbor through both. */
  function wheelAndPinion(
    c: Ctx,
    pose: Pose,
    dpr: number,
    where: Point,
    z: number,
    [wheel, angle]: [Wheel, number],
    [pinion, pinionAngle]: [Wheel, number],
    pinionBelow: boolean,
    stops = 3,
  ) {
    const r = radius(wheel);
    const drawWheel = (level: number) =>
      part(
        c,
        pose,
        dpr,
        where,
        level,
        1.5,
        angle,
        [{ path: wheels[wheel] }],
        steelTop(wheels[wheel], r, stops, [0.13, 0.87]),
        { r },
      );
    const drawPinion = (level: number) =>
      part(
        c,
        pose,
        dpr,
        where,
        level,
        2.6,
        pinionAngle,
        [{ path: wheels[pinion] }],
        (k, turned) => {
          steelTop(wheels[pinion], radius(pinion), 2)(k, turned);
          k.beginPath();
          k.arc(0, 0, 0.9, 0, TAU);
          k.fillStyle = steel.deep;
          k.fill();
        },
        { r: radius(pinion) },
      );
    if (pinionBelow) {
      drawPinion(z);
      drawWheel(z + 2.4);
    } else {
      drawWheel(z);
      drawPinion(z + 1.5);
    }
  }

  const bar = (
    c: Ctx,
    pose: Pose,
    dpr: number,
    z: number,
    path: Path2D,
    width: number,
    pads: [Point, number][],
    details: (c: Ctx) => void,
  ) => {
    const p = [
      { path, width },
      ...pads.map(([[x, y], r]) => {
        const pad = new Path2D();
        pad.moveTo(x, y);
        pad.lineTo(x + 0.01, y);
        return { path: pad, width: r * 2 };
      }),
    ];
    part(
      c,
      pose,
      dpr,
      [0, 0],
      z,
      3,
      0,
      p,
      (k) => {
        const stripes = k.createLinearGradient(-90, -60, 90, 60);
        for (let i = 0; i <= 26; i++) {
          stripes.addColorStop(i / 26, i % 2 ? "#a9b6b3" : "#eef4f2");
          if (i < 26) stripes.addColorStop((i + 0.92) / 26, i % 2 ? "#dfe7e5" : "#c3cecb");
        }
        for (const [inset, style] of [
          [0, steel.edge],
          [0.8, "#90a09c"],
          [1.15, stripes],
        ] as const)
          for (const { path: q, width: w } of p) {
            k.lineCap = "round";
            k.lineJoin = "round";
            k.lineWidth = w - inset;
            k.strokeStyle = style;
            k.stroke(q);
          }
        details(k);
      },
      { r: 90 },
    );
  };

  /** Thin centre lines that show where a lifted layer belongs. */
  function axes(c: Ctx, pose: Pose, dpr: number, layer: number, paint: Paint) {
    if (pose.gap < 1 || layer === 0) return;
    const points: Point[] = [
      ...(layer <= 3 ? [at.barrel, at.third] : []),
      ...(layer <= 6 ? [at.balance] : []),
      at.centre,
    ];
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.lineWidth = 1;
    c.strokeStyle = paint.axis;
    c.globalAlpha = Math.min(1, pose.gap / 20) * (1 - pose.bare);
    for (const [x, y] of points) {
      c.beginPath();
      c.moveTo(...project(pose, x, y, layerZ(pose, layer - 1) + 3));
      c.lineTo(...project(pose, x, y, layerZ(pose, layer)));
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  function lower(c: Ctx, pose: Pose, dpr: number, a: ReturnType<typeof train>, paint: Paint) {
    const z = (l: number) => layerZ(pose, l);
    const edge = [paint.plateEdge, paint.plate, paint.plateEdge, paint.plate, paint.plateEdge];
    const [x, y] = project(pose, 4, 9, z(0));
    const lying = Math.max(0, 1 - pose.gap / 30);
    c.setTransform(
      pose.scale * dpr,
      0,
      0,
      pose.scale * dpr * Math.cos(pose.tilt),
      x * dpr,
      y * dpr,
    );
    const soft = c.createRadialGradient(0, 0, 84, 0, 0, 112);
    soft.addColorStop(0, `rgb(8 44 34 / ${0.34 * lying})`);
    soft.addColorStop(0.4, `rgb(8 44 34 / ${0.17 * lying})`);
    soft.addColorStop(0.75, `rgb(8 44 34 / ${0.04 * lying})`);
    soft.addColorStop(1, "rgb(8 44 34 / 0)");
    c.fillStyle = soft;
    c.fillRect(-115, -115, 230, 230);
    part(
      c,
      pose,
      dpr,
      [0, 0],
      z(0),
      4,
      0,
      [{ path: shape.plate }],
      (k, turned) => {
        k.fillStyle = paint.plate;
        k.fill(shape.plate);
        const sheen = k.createConicGradient(-turned - 0.7, 0, 0);
        for (let i = 0; i <= 8; i++)
          sheen.addColorStop(i / 8, i % 2 ? "rgb(0 20 14 / 0.3)" : "rgb(190 255 225 / 0.17)");
        k.fillStyle = sheen;
        k.fill(shape.plate);
        // recesses for the barrel, the train and the balance
        for (const [[x, y], r] of [
          [at.barrel, 39],
          [at.balance, 32.5],
        ] as [Point, number][]) {
          k.beginPath();
          k.arc(x, y, r, 0, TAU);
          k.fillStyle = "rgb(0 18 12 / 0.26)";
          k.fill();
          k.lineWidth = 0.4;
          k.strokeStyle = "rgb(200 255 230 / 0.28)";
          k.stroke();
        }
        k.lineWidth = 0.9;
        k.strokeStyle = steel.mid;
        k.beginPath();
        k.arc(0, 0, 99.5, 0, TAU);
        k.stroke();
        for (const p of [at.centre, at.third, at.fourth, at.escape, at.lever, at.balance])
          jewel(k, ...p, 2.1, paint.ruby);
        for (const [d, slot] of [
          [-90, 0.4],
          [70, 1.9],
          [180, 2.6],
          [98, 1.1],
          [246, 0.9],
          [-62, 2.2],
        ])
          screw(k, ...rimPoint(d, 91), 2.3, slot);
      },
      { r: 100, tone: edge, shade: 0 },
    );

    axes(c, pose, dpr, 1, paint);
    part(
      c,
      pose,
      dpr,
      at.barrel,
      z(1),
      1.6,
      a.barrel,
      [{ path: wheels.barrel }],
      (k, turned) => {
        steelTop(wheels.barrel, 36, 3, [0.92])(k, turned);
      },
      { r: 36 },
    );
    part(
      c,
      pose,
      dpr,
      at.barrel,
      z(1) + 1.6,
      3,
      a.barrel,
      [{ path: shape.drum }],
      (k, turned) => {
        k.beginPath();
        k.arc(0, 0, 28.6, 0, TAU);
        k.fillStyle = "#1d2b28";
        k.fill();
        k.lineWidth = 1.5;
        k.strokeStyle = flank(k, turned, 28, [
          "#6d7b78",
          "#eaf0ee",
          "#7b8986",
          "#f6faf9",
          "#64726f",
        ]);
        k.stroke(shape.mainspring);
        k.fillStyle = brushed(k, turned, 4);
        k.fill(shape.drum, "evenodd");
        k.beginPath();
        k.arc(0, 0, 5.6, 0, TAU);
        k.fillStyle = brushed(k, turned, 2);
        k.fill();
        k.fillStyle = "#33423f";
        k.fillRect(-2, -2, 4, 4);
      },
      { r: 31 },
    );

    axes(c, pose, dpr, 2, paint);
    wheelAndPinion(
      c,
      pose,
      dpr,
      at.centre,
      z(2),
      ["centre", a.centre],
      ["centrePinion", a.centrePinion],
      false,
    );
    wheelAndPinion(
      c,
      pose,
      dpr,
      at.third,
      z(2) - 0.4,
      ["third", a.third],
      ["thirdPinion", a.thirdPinion],
      true,
      4,
    );
    wheelAndPinion(
      c,
      pose,
      dpr,
      at.fourth,
      z(2) - 0.8,
      ["fourth", a.fourth],
      ["fourthPinion", a.fourthPinion],
      true,
    );

    axes(c, pose, dpr, 3, paint);
    bar(
      c,
      pose,
      dpr,
      z(3),
      shape.barrelBridge,
      11,
      [
        [at.barrel, 7],
        [at.centre, 7],
      ],
      (k) => {
        jewel(k, ...at.barrel, 2.6, paint.ruby);
        jewel(k, ...at.centre, 2.6, paint.ruby);
        screw(k, ...rimPoint(162), 2.7, 0.7);
        screw(k, ...rimPoint(195), 2.7, 2.3);
        screw(k, ...rimPoint(225), 2.7, 1.5);
      },
    );
    bar(
      c,
      pose,
      dpr,
      z(3),
      shape.trainBridge,
      9,
      [
        [at.third, 6],
        [at.fourth, 6],
        [at.escape, 6],
      ],
      (k) => {
        for (const p of [at.third, at.fourth, at.escape]) jewel(k, ...p, 2.3, paint.ruby);
        for (const [d, slot] of [
          [-44, 1.2],
          [-4, 0.3],
          [33, 2.4],
        ])
          screw(k, ...rimPoint(d), 2.7, slot);
      },
    );
  }

  function live(
    c: Ctx,
    pose: Pose,
    dpr: number,
    seconds: number,
    gone: number,
    blur: number,
    paint: Paint,
  ) {
    const e = escapement(seconds);
    const a = train(gone);
    const z = layerZ(pose, 4);
    const turned = leverLine + Math.PI - e.balance;
    // the roller carries the ruby pin that moves the lever; alone with the lever it lies below it
    const roller = (level: number) =>
      part(
        c,
        pose,
        dpr,
        at.balance,
        level,
        1,
        turned,
        [{ path: shape.roller }],
        steelTop(shape.roller, 5.3, 2, [0.4]),
        { r: 5, shade: 0 },
      );
    const pin = (level: number) =>
      part(
        c,
        pose,
        dpr,
        at.balance,
        level,
        0.4,
        turned,
        [{ path: shape.pin }],
        (k) => {
          k.fillStyle = paint.ruby;
          k.fill(shape.pin);
          k.lineWidth = 0.14;
          k.strokeStyle = "#ffd5da";
          k.stroke(shape.pin);
        },
        { r: 5, shade: 0, tone: rubyFlank },
      );
    axes(c, pose, dpr, 4, paint);
    if (pose.bare > 0.5) roller(z - 1.6);
    part(
      c,
      pose,
      dpr,
      at.escape,
      z - 1.6,
      1.6,
      a.escapePinion,
      [{ path: wheels.escapePinion }],
      steelTop(wheels.escapePinion, 2, 2),
      { r: 2.4 },
    );
    part(
      c,
      pose,
      dpr,
      at.escape,
      z,
      1.3,
      leverLine - escapeLocal(gone),
      [{ path: wheels.escape }],
      (k, turned) => {
        steelTop(wheels.escape, 14, 3, [0.13, 0.66])(k, turned);
        k.beginPath();
        k.arc(0, 0, 1.3, 0, TAU);
        k.fillStyle = steel.deep;
        k.fill();
      },
      { r: 14, mirror: -1 },
    );
    const swing = leverLine - e.lever;
    for (const s of ["entry", "exit"] as const)
      part(
        c,
        pose,
        dpr,
        at.lever,
        z - 0.3,
        1.9,
        swing,
        [{ path: shape[s] }],
        (k) => {
          k.fillStyle = paint.ruby;
          k.fill(shape[s]);
          k.lineWidth = 0.16;
          k.strokeStyle = "rgb(255 205 212 / 0.85)";
          k.stroke(shape[s]);
        },
        { r: 6, mirror: -1, tone: rubyFlank },
      );
    part(
      c,
      pose,
      dpr,
      at.lever,
      z + 0.4,
      1.4,
      swing,
      [{ path: shape.lever }],
      (k, turned) => {
        k.fillStyle = flank(k, turned, 14, ["#cfd9d6", "#f5f9f8", "#aab7b4", "#e9f0ee"]);
        k.fill(shape.lever);
        k.lineWidth = 0.2;
        k.strokeStyle = "rgb(255 255 255 / 0.95)";
        k.stroke(shape.lever);
        jewel(k, 0, 0, 1.15, paint.ruby);
      },
      { r: 14, mirror: -1 },
    );

    const b = layerZ(pose, 5);
    axes(c, pose, dpr, 5, paint);
    if (pose.bare <= 0.5) roller(b - 1.4);
    pin(pose.bare > 0.5 ? z + 1.8 : b - 0.4);
    if (pose.bare > 0.99) return;
    c.globalAlpha = 1 - pose.bare;
    const parts: Outline[] = [{ path: shape.rim }, { path: shape.arms, width: 2.4 }];
    part(
      c,
      pose,
      dpr,
      at.balance,
      b,
      pose.bare > 0 ? 0 : 2,
      turned,
      parts,
      (k, t) => {
        const still = k.globalAlpha;
        // at speed the arms and screws are drawn along their path, as an eye would see them
        const ghosts = Math.abs(blur) > 0.12 ? 4 : 1;
        k.globalAlpha = still * (ghosts > 1 ? 0.42 : 1);
        for (let i = 0; i < ghosts; i++) {
          k.save();
          k.rotate((-blur * i) / ghosts);
          k.lineCap = "butt";
          k.lineWidth = 2.4;
          k.strokeStyle = steel.mid;
          k.stroke(shape.arms);
          k.lineWidth = 1.7;
          k.strokeStyle = steel.light;
          k.stroke(shape.arms);
          k.lineWidth = 2.1;
          k.strokeStyle = steel.dark;
          k.stroke(shape.screws);
          k.restore();
        }
        k.globalAlpha = still;
        steelTop(shape.rim, BALANCE_R, 4)(k, t);
        k.beginPath();
        k.arc(0, 0, 3.4, 0, TAU);
        k.fillStyle = brushed(k, t, 2);
        k.fill();
      },
      { r: BALANCE_R, shade: 0.8 },
    );
    const stud = 126 * (TAU / 360);
    const spring = spiral(2.4, 15.5, 9, stud, -e.balance);
    part(
      c,
      pose,
      dpr,
      at.balance,
      b + 3,
      0,
      0,
      [{ path: spring, width: 0.5 }],
      (k) => {
        k.lineWidth = 0.52;
        k.strokeStyle = "#2f4a43";
        k.stroke(spring);
      },
      { r: 15, shade: 0.5 },
    );
    c.globalAlpha = 1;
  }

  function upper(c: Ctx, pose: Pose, dpr: number, a: ReturnType<typeof train>, paint: Paint) {
    const z = (l: number) => layerZ(pose, l);
    axes(c, pose, dpr, 6, paint);
    bar(c, pose, dpr, z(6), shape.cock, 10, [[at.balance, 7]], (k) => {
      jewel(k, ...at.balance, 3, paint.ruby);
      screw(k, ...rimPoint(126), 3, 0.9);
    });
    axes(c, pose, dpr, 7, paint);
    wheelAndPinion(
      c,
      pose,
      dpr,
      at.minute,
      z(7) - 0.6,
      ["minute", a.minute],
      ["minutePinion", a.minutePinion],
      false,
      4,
    );
    wheelAndPinion(
      c,
      pose,
      dpr,
      at.centre,
      z(7) - 0.6,
      ["hour", a.hour],
      ["cannon", a.cannon],
      true,
      3,
    );

    axes(c, pose, dpr, 8, paint);
    const ring: Outline[] = [{ path: shape.chapter }, { path: shape.strut, width: 3 }];
    part(
      c,
      pose,
      dpr,
      [0, 0],
      z(8),
      1.6,
      0,
      ring,
      (k) => {
        k.lineWidth = 3;
        k.strokeStyle = paint.face;
        k.stroke(shape.strut);
        k.fillStyle = paint.face;
        k.fill(shape.chapter, "evenodd");
        k.lineWidth = 0.3;
        k.strokeStyle = "rgb(20 60 48 / 0.25)";
        k.stroke(shape.chapter);
        k.lineCap = "butt";
        k.strokeStyle = paint.ink;
        k.lineWidth = 0.32;
        k.stroke(shape.marks);
        k.lineWidth = 0.75;
        k.stroke(shape.hours);
        k.fillStyle = paint.ink;
        k.font = `300 3.9px ${paint.font}`;
        k.textAlign = "center";
        k.textBaseline = "middle";
        for (let i = 1; i <= 12; i++) {
          const [x, y] = rimPoint(i * 30 - 90, 88.2);
          k.fillText(String(i * 5), x, y + 0.2);
        }
      },
      { r: 98 },
    );
    part(
      c,
      pose,
      dpr,
      at.fourth,
      z(8),
      1.6,
      0,
      [{ path: shape.small }],
      (k) => {
        k.fillStyle = paint.face;
        k.fill(shape.small, "evenodd");
        k.lineWidth = 0.25;
        k.strokeStyle = "rgb(20 60 48 / 0.25)";
        k.stroke(shape.small);
        k.save();
        k.scale(0.172, 0.172);
        k.lineCap = "butt";
        k.strokeStyle = paint.ink;
        k.lineWidth = 1.3;
        k.stroke(shape.marks);
        k.lineWidth = 2.6;
        k.stroke(shape.hours);
        k.restore();
      },
      { r: 17, shade: 0.6 },
    );

    axes(c, pose, dpr, 9, paint);
    const lay = (
      where: Point,
      level: number,
      angle: number,
      path: Path2D,
      colour: string,
      r: number,
      eye: number,
    ) =>
      part(
        c,
        pose,
        dpr,
        where,
        z(9) + level,
        0.9,
        angle,
        [{ path }],
        (k) => {
          // a pale edge keeps a dark hand readable on the plate
          k.lineJoin = "round";
          k.lineWidth = 1.1;
          k.strokeStyle = steel.edge;
          k.stroke(path);
          k.fillStyle = colour;
          k.fill(path);
          k.beginPath();
          k.arc(0, 0, eye, 0, TAU);
          k.fillStyle = steel.light;
          k.fill();
        },
        { r, tone: [paint.ink, paint.ink, paint.ink, paint.ink, paint.ink] },
      );
    lay(at.fourth, -1, a.secondHand, shape.secondHand, paint.ruby, 15, 0.8);
    lay(at.centre, 0, a.hourHand, shape.hourHand, paint.hand, 48, 2.6);
    lay(at.centre, 1.4, a.minuteHand, shape.minuteHand, paint.hand, 79, 1.9);
  }

  /**
   * `seconds` drives the balance and lever, `gone` the train and hands; both are the time of day.
   * Layers that did not change since the last call are taken from a copy.
   */
  return function paint(
    c: Ctx,
    size: { width: number; height: number; dpr: number },
    pose: Pose,
    seconds: number,
    gone: number,
    look: Paint,
    blur = 0,
  ) {
    const { width, height, dpr } = size;
    const [w, h] = [Math.round(width * dpr), Math.round(height * dpr)];
    const now = `${w} ${h} ${gone.toFixed(5)} ${Object.values(pose)
      .map((n) => n.toFixed(4))
      .join()}`;
    if (now !== known) {
      known = now;
      const a = train(gone);
      for (const [sheet, draw] of [
        [under, lower],
        [over, upper],
      ] as const) {
        if (sheet.width !== w || sheet.height !== h) {
          sheet.width = w;
          sheet.height = h;
        }
        const k = sheet.getContext("2d");
        if (!k) return;
        k.setTransform(1, 0, 0, 1, 0, 0);
        k.clearRect(0, 0, w, h);
        if (pose.bare < 0.99) draw(k, pose, dpr, a, look);
      }
    }
    const seen = 1 - pose.bare;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    c.globalAlpha = seen;
    if (seen > 0.01) c.drawImage(under, 0, 0);
    c.globalAlpha = 1;
    live(c, pose, dpr, seconds, gone, blur, look);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = seen;
    if (seen > 0.01) c.drawImage(over, 0, 0);
    c.globalAlpha = 1;
  };
}
