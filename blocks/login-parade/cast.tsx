import type { ReactNode } from "react";
import s from "./login-parade.module.css";
import { blend, bones, HIP, type Mood, mix, n, type Pose, person, step, wave } from "./rig";

export type Actor = {
  name: string;
  size: number;
  /** Room to the one behind, and how far they stick out in front and at the back. */
  gap: number;
  front: number;
  back: number;
  pose: (m: Mood) => Pose;
  draw: (v: Pose) => ReactNode;
};

/* ---------- parts everybody shares ---------- */

function Limb({
  v,
  p,
  w = 17,
  fill = "white",
}: {
  v: Pose;
  p: string;
  w?: number;
  fill?: "white" | "ink";
}) {
  return (
    <>
      <path data-p={p} d={v[p]} className={s.halo} strokeWidth={w + 4} />
      <path data-p={p} d={v[p]} className={s.bone} strokeWidth={w} />
      {fill === "white" && <path data-p={p} d={v[p]} className={s.flesh} strokeWidth={w - 5} />}
    </>
  );
}

function Shoe({ v, p, dark = false }: { v: Pose; p: string; dark?: boolean }) {
  return (
    <g data-p={p} transform={v[p]}>
      <path
        className={dark ? s.solid : s.line}
        d="M-8-9H7C8-2 13-1 19 1 23 2 24 5 24 10H-9C-11 3-9-3-8-9Z"
      />
      <path className={dark ? s.chalk : s.thin} d="M-9 5.500H23.500" />
    </g>
  );
}

const Hand = ({ v, p }: { v: Pose; p: string }) => (
  <g data-p={p} transform={v[p]}>
    <circle r="7" className={s.line} />
  </g>
);

function Head({ v, children, hat }: { v: Pose; children?: ReactNode; hat?: ReactNode }) {
  return (
    <>
      <path className={s.bone} strokeWidth="16" d="M1-160 3-174" />
      <path className={s.flesh} strokeWidth="11" d="M1-157 3-174" />
      <g data-p="head" transform={v.head}>
        <path
          className={s.line}
          d="M-17-3C-18-18-8-24 3-24 13-24 18-17 18-9L25 2C27 5 24 7 19 7L18 13C17 19 11 21 5 20L-6 18C-13 16-16 8-17-3Z"
        />
        <circle cx="10.500" cy="-4" r="2.100" className={s.dot} />
        <path className={s.thin} d="M12 13 17 12" />
        {children}
        <g data-p="hat" transform={v.hat}>
          {hat}
        </g>
      </g>
    </>
  );
}

const torso = "M-17-156C-10-164 11-165 18-155 22-138 21-116 19-93H-17C-19-116-22-140-17-156Z";

/** Cloth that hangs over the legs and follows the knees. */
function hem(knees: string, waist: number, y: number, spread: number) {
  const [a, b] = knees.split(",").map(Number);
  const back = Math.min(a, b, -4) - spread;
  const ahead = Math.max(a, b, 4) + spread;
  return `M-17 ${n(waist)}H19L${n(ahead)} ${n(y)}Q${n((back + ahead) / 2)} ${n(y + 7)} ${n(back)} ${n(y)}Z`;
}

/* ---------- the walkers ---------- */

const baker: Actor = {
  name: "baker",
  size: 1,
  gap: 205,
  front: 78,
  back: 36,
  pose: (m) => ({
    ...person(m, { far: { x: 41, y: -146 - m.cheer * 26 } }),
    tray: `translate(43 ${n(-155 - m.cheer * 26 - m.trip * 16)})rotate(${n(m.go * 1.6 * wave(m.far / 100) + m.trip * 13)})`,
  }),
  draw: (v) => (
    <>
      <Limb v={v} p="legF" fill="ink" />
      <Shoe v={v} p="shoeF" />
      <Limb v={v} p="legN" fill="ink" />
      <Shoe v={v} p="shoeN" />
      <g data-p="body" transform={v.body}>
        <Limb v={v} p="armF" />
        <Hand v={v} p="handF" />
        <g data-p="tray" transform={v.tray}>
          <path className={s.line} d="M-22-2C-24-22-6-30 4-28 18-26 20-10 16-2Z" />
          <path className={s.thin} d="M-11-20-6-9M0-23 4-11" />
          <path className={s.line} d="M16-2C14-16 24-20 30-17 37-14 37-6 34-2Z" />
          <path className={s.solid} d="M-32-2H40V3H-32Z" />
        </g>
        <path className={s.line} d={torso} />
        <path className={s.line} d="M-8-140H20C22-120 23-95 24-66H-11C-9-95-8-118-8-140Z" />
        <path className={s.thin} d="M-8-138-14-157M14-139 12-159M-9-112H-19M2-100H16V-88H2Z" />
        <Head
          v={v}
          hat={
            <path
              className={s.line}
              d="M-17-14C-17-20-18-26-20-30-32-34-29-52-15-50-12-64 14-65 16-50 29-51 30-34 18-30L18-15C7-19-6-19-17-14Z"
            />
          }
        >
          <path className={s.solid} d="M10 9C15 4 21 6 25 11 20 13 14 13 10 9Z" />
          <path className={s.solid} d="M-17-12H-9V4L-13 6C-16 2-17-5-17-12Z" />
        </Head>
        <Limb v={v} p="armN" />
        <Hand v={v} p="handN" />
      </g>
    </>
  ),
};

const dogLegs = [
  ["a", -26, 0.5],
  ["b", 27, 0.75],
  ["c", -31, 0],
  ["d", 22, 0.25],
] as const;

const dog: Actor = {
  name: "dog",
  size: 1,
  gap: 195,
  front: 72,
  back: 56,
  pose: (m) => {
    const phase = m.far / 58;
    const bob = m.go * 1.6 * Math.cos(phase * Math.PI * 4) + m.trip * 8;
    const out: Pose = {};
    for (const [k, x, shift] of dogLegs) {
      const w = step(phase + shift, 34, 9);
      const hind = x < 0;
      const foot = {
        x: x + mix(0, w.x, m.go) + (hind ? -m.hop * 0.3 : m.hop * 0.4) + m.trip * (hind ? -8 : 14),
        y: mix(-4, Math.min(-4, w.y + 6), m.go) - m.hop * 0.85,
      };
      const leg = bones({ x, y: -42 + bob - m.hop }, foot, 20, 21, hind ? 1 : -1);
      out[k] = `${leg.d}l6 0`;
    }
    out.body = `translate(0 ${n(bob - m.hop)})rotate(${n(m.trip * 9 - Math.min(m.hop, 10) * 0.7)} 0 -45)`;
    const wag =
      wave(m.time * (m.cheer > 0.1 ? 4.5 : m.go > 0.5 ? 1.6 : 2.6)) *
      (10 + m.cheer * 14) *
      (1 - m.hide);
    out.tail = `rotate(${n(wag + m.hide * 62)} -40 -58)`;
    const flip = Math.abs(m.turn) < 0.12 ? 0.12 * Math.sign(m.turn || 1) : m.turn;
    out.head = `translate(${n(38 - (1 - m.turn) * 5)} ${n(-72 + m.hide * 13)})rotate(${n((m.tilt + m.go * 2 * wave(phase) + m.hide * 13 - m.cheer * 12) * Math.sign(flip))})scale(${n(flip)} 1)`;
    out.ear = `rotate(${n(m.go * 6 * wave(phase * 2) - m.hide * 74 + Math.min(26, m.hop) + m.trip * 40)} -7 -12)`;
    return out;
  },
  draw: (v) => (
    <>
      {(["a", "b"] as const).map((k) => (
        <Limb key={k} v={v} p={k} w={11} fill="ink" />
      ))}
      <g data-p="body" transform={v.body}>
        <g data-p="tail" transform={v.tail}>
          <path className={s.bone} strokeWidth="9" d="M-40-58C-50-62-55-72-53-84" />
          <path className={s.flesh} strokeWidth="4" d="M-40-58C-50-62-55-72-53-84" />
        </g>
      </g>
      {(["c", "d"] as const).map((k) => (
        <Limb key={k} v={v} p={k} w={12} />
      ))}
      <g data-p="body" transform={v.body}>
        <path
          className={s.line}
          d="M-42-60C-34-68-6-66 14-67 24-70 30-82 38-84L50-66C46-54 42-42 32-36 18-31-18-34-30-33-44-36-48-50-42-60Z"
        />
        <path className={s.solid} d="M-29-65C-16-67-4-66 5-66.500 6-52-24-45-29-65Z" />
        <path className={s.bone} strokeWidth="6" d="M27-77 47-62" />
        <g data-p="head" transform={v.head}>
          <path
            className={s.line}
            d="M-16-8C-14-22 2-26 12-18L18-11 36-7C42-5 42 4 36 7L16 11C4 16-10 14-15 4Z"
          />
          <path className={s.solid} d="M34-8C42-9 44-1 39 1 35 1 33-4 34-8Z" />
          <circle cx="11" cy="-8" r="2.100" className={s.dot} />
          <path
            className={s.line}
            d="M2 6C12 2 54 1 62 5 66 8 64 13 60 14 44 16 16 17 5 14 0 12-1 8 2 6Z"
          />
          <path className={s.thin} d="M17 5 21 14M43 4.500 47 14M53 5 56 13" />
          <path className={s.flesh} strokeWidth="5" d="M24 6H38" />
          <path className={s.thin} d="M20 7.500 36 6.500" />
          <g data-p="ear" transform={v.ear}>
            <path className={s.solid} d="M-13-15C-4-20 2-14 0-6-2 4-6 13-14 14-22 12-20-6-13-15Z" />
          </g>
        </g>
      </g>
    </>
  ),
};

const ladder: Actor = {
  name: "ladder",
  size: 1.02,
  gap: 240,
  front: 98,
  back: 98,
  pose: (m) => ({
    ...person(m, { far: { x: 31, y: -150 } }),
    ladder: `translate(0 ${n(-m.trip * 8)})rotate(${n(-5 + m.go * 1.7 * wave(m.far / 50 + 0.2) + m.trip * 15 - m.cheer * 9)} 6 -158)`,
  }),
  draw: (v) => (
    <>
      <Limb v={v} p="legF" />
      <Shoe v={v} p="shoeF" dark />
      <Limb v={v} p="legN" />
      <Shoe v={v} p="shoeN" dark />
      <g data-p="body" transform={v.body}>
        <g data-p="ladder" transform={v.ladder}>
          <path className={s.line} d="M-94-172H100V-165H-94Z" />
          {[-78, -49, -20, 38, 67, 88].map((x) => (
            <path key={x} className={s.line} d={`M${x}-165H${x + 6}V-147H${x}Z`} />
          ))}
          <path className={s.line} d="M-94-147H100V-140H-94Z" />
        </g>
        <Limb v={v} p="armF" />
        <Hand v={v} p="handF" />
        <path className={s.solid} d={torso} />
        <path className={s.line} d="M-18-104H20L20-90H-18Z" />
        <path className={s.line} d="M-14-103H-5V-76L-9-74-14-76Z" />
        <Head
          v={v}
          hat={
            <>
              <path
                className={s.solid}
                d="M-18-8C-20-28-6-31 4-30 15-29 19-22 19-13L35-10 34-6 16-8C4-11-8-11-18-8Z"
              />
              <circle cx="1" cy="-31" r="2.500" className={s.dot} />
            </>
          }
        >
          <path className={s.thin} d="M-6 0C-10-2-11 5-6 6M4 15 6 17M9 17 11 18M-1 14 1 16" />
        </Head>
        <Limb v={v} p="armN" fill="ink" />
        <Hand v={v} p="handN" />
      </g>
    </>
  ),
};

const kid: Actor = {
  name: "kid",
  size: 0.74,
  gap: 175,
  front: 62,
  back: 40,
  pose: (m) => {
    const hand = { x: 40, y: -174 - m.cheer * 30 };
    const pull = -m.go * 20 + 5 * wave(m.time / 3) + m.trip * 26;
    const top = { x: 38 + pull, y: -276 - m.cheer * 18 + 3 * wave(m.time / 2.3) };
    return {
      ...person(m, { far: hand }),
      string: `M${hand.x} ${n(hand.y)}Q${n(48 + pull * 0.2)} ${n(hand.y - 34)} ${n(top.x)} ${n(top.y)}`,
      balloon: `translate(${n(top.x)} ${n(top.y)})rotate(${n(pull * 0.6)})`,
    };
  },
  draw: (v) => (
    <>
      <Limb v={v} p="legF" w={16} />
      <Shoe v={v} p="shoeF" dark />
      <Limb v={v} p="legN" w={16} />
      <Shoe v={v} p="shoeN" dark />
      <g data-p="body" transform={v.body}>
        <path data-p="string" className={s.thin} d={v.string} />
        <g data-p="balloon" transform={v.balloon}>
          <path
            className={s.solid}
            d="M0 0-6 7H6ZM0 1C-20-8-36-30-35-51-34-72-19-85 0-85S34-72 35-51C36-30 20-8 0 1Z"
          />
          <path className={s.chalk} d="M12-72C20-68 24-60 24-52" />
        </g>
        <Limb v={v} p="armF" w={16} />
        <Hand v={v} p="handF" />
        <path className={s.line} d={torso} />
        <path className={s.stripe} d="M-18-148H20M-19-132H21M-19-116H21" />
        <path className={s.solid} d="M-18-106H20L25-66H4L1-84-3-66H-24Z" />
        <Head v={v}>
          <path
            className={s.solid}
            d="M-19 2C-26-10-22-30-6-33-2-38 6-36 7-33 16-33 22-24 20-14 10-14 4-16-1-20-3-12-6-8-10-6L-12 3Z"
          />
        </Head>
        <Limb v={v} p="armN" w={16} />
        <Hand v={v} p="handN" />
      </g>
    </>
  ),
};

const heron: Actor = {
  name: "heron",
  size: 1.08,
  gap: 185,
  front: 74,
  back: 58,
  pose: (m) => {
    const phase = m.far / 80;
    const bob = m.go * 2 * Math.cos(phase * Math.PI * 4) + m.trip * 8;
    const out: Pose = {};
    for (const [k, shift, rest] of [
      ["N", 0, 6],
      ["F", 0.5, -8],
    ] as const) {
      const w = step(phase + shift, 48, 24);
      const foot = {
        x: mix(rest, w.x, m.go) + (k === "N" ? 22 * m.trip : 0),
        y: mix(0, Math.min(0, w.y + 10), m.go) - m.hop * 0.9,
      };
      const leg = bones({ x: -4, y: -84 + bob - m.hop }, foot, 40, 45.5, 1);
      out[`leg${k}`] = leg.d;
      out[`toe${k}`] =
        `translate(${n(leg.end.x)} ${n(leg.end.y)})rotate(${n(w.pitch * m.go * 0.8 + Math.min(40, m.hop * 2))})`;
    }
    out.body = `translate(0 ${n(bob - m.hop)})rotate(${n(m.trip * 16)} 0 -96)`;
    // Birds keep the head still over the ground and then shoot it forward.
    const p = (phase * 2) % 1;
    const thrust = m.go * (p < 0.7 ? mix(9, -9, p / 0.7) : mix(-9, 9, (p - 0.7) / 0.3));
    const up = {
      x: 36 + thrust - (1 - m.turn) * 8 + m.trip * 22,
      y: -178 - bob - m.cheer * 14 + m.trip * 34,
    };
    const head = blend(up, { x: 2, y: -128 }, m.hide);
    const flip = Math.abs(m.turn) < 0.12 ? 0.12 * Math.sign(m.turn || 1) : m.turn;
    out.neck = `M22-104C${n(60 - m.hide * 10)}-112 ${n(head.x - 34 + m.hide * 66)} ${n(mix(-146, -168, m.hide))} ${n(head.x - 2)} ${n(head.y + 2)}`;
    out.head = `translate(${n(head.x)} ${n(head.y)})rotate(${n((m.tilt - m.cheer * 24 + m.hide * 52) * Math.sign(flip))})scale(${n(flip)} 1)`;
    out.wing = `rotate(${n(m.cheer * (104 + 34 * wave(m.time * 3.2)) + m.trip * 80 + m.hide * 8)} 14 -108)`;
    return out;
  },
  draw: (v) => (
    <>
      {(["F", "N"] as const).map((k) => (
        <g key={k}>
          <path data-p={`leg${k}`} d={v[`leg${k}`]} className={s.bone} strokeWidth="4.500" />
          <g data-p={`toe${k}`} transform={v[`toe${k}`]}>
            <path className={s.thin} d="M-10-1.500H0L18-1.500M0-1.500 13-6" />
          </g>
        </g>
      ))}
      <g data-p="body" transform={v.body}>
        <path className={s.solid} d="M-34-92-60-74-52-90-62-90-34-104Z" />
        <path
          className={s.line}
          d="M-38-98C-32-122-2-130 20-120 34-112 32-92 16-83-4-74-30-80-38-98Z"
        />
        <path data-p="neck" d={v.neck} className={s.bone} strokeWidth="14" />
        <path data-p="neck" d={v.neck} className={s.flesh} strokeWidth="9" />
        <g data-p="wing" transform={v.wing}>
          <path
            className={s.line}
            d="M18-114C2-122-26-116-52-86-34-84-24-84-14-86-2-88 16-96 18-114Z"
          />
          <path className={s.solid} d="M-52-86C-46-93-40-99-33-104L-14-86C-24-84-34-84-52-86Z" />
        </g>
        <g data-p="head" transform={v.head}>
          <path className={s.solid} d="M2-10C-10-14-22-10-34 2-22 0-10 0-2 2Z" />
          <path className={s.line} d="M8-7 56 2 8 7Z" />
          <path className={s.thin} d="M14 1 48 1.800" />
          <path className={s.line} d="M-10 1C-11-10 2-14 12-8L13 6C6 13-9 12-10 1Z" />
          <path className={s.solid} d="M-10 0C-11-10 2-14 11-8 6-4-2-2-10 0Z" />
          <circle cx="6" cy="1" r="1.900" className={s.dot} />
        </g>
      </g>
    </>
  ),
};

const cello: Actor = {
  name: "cello",
  size: 1,
  gap: 215,
  front: 42,
  back: 74,
  pose: (m) => {
    const p = person(m, { near: undefined, far: undefined });
    return {
      ...p,
      skirt: hem(p.knees, HIP - 3 - m.hop, -42 - m.hop, 15),
      box: `translate(0 ${n(m.go * 1.4 * wave(m.far / 50 + 0.35) - m.trip * 10 - Math.min(8, m.hop * 0.4))})rotate(${n(-7 + m.go * 1.2 * wave(m.far / 100) + m.trip * 10)} -20 -130)`,
    };
  },
  draw: (v) => (
    <>
      <Limb v={v} p="legF" w={15} />
      <Shoe v={v} p="shoeF" dark />
      <Limb v={v} p="legN" w={15} />
      <Shoe v={v} p="shoeN" dark />
      <path data-p="skirt" className={s.line} d={v.skirt} />
      <g data-p="body" transform={v.body}>
        <Limb v={v} p="armF" />
        <Hand v={v} p="handF" />
        <g data-p="box" transform={v.box}>
          <path
            className={s.solid}
            d="M-46-238C-46-246-28-246-28-238L-26-204C-14-196-8-182-12-168-16-156-14-150-8-140 2-122-2-92-18-84-28-78-46-78-56-84-72-92-76-122-66-140-60-150-58-156-62-168-66-182-60-196-48-204Z"
          />
          <path
            className={s.chalk}
            d="M-58-134C-66-120-62-104-52-98M-50-186C-54-182-54-176-52-170"
          />
          <path className={s.chalk} d="M-42-224H-32" />
        </g>
        <path className={s.line} d={torso} />
        <path className={s.solid} d="M-17-157-9-162 14-100H4Z" />
        <Head v={v}>
          <circle cx="-15" cy="-26" r="11" className={s.solid} />
          <path
            className={s.solid}
            d="M-18 2C-24-14-14-29 4-28 15-27 20-19 19-12 8-11-2-15-6-14-5-6-8 4-13 8Z"
          />
          <circle cx="-7" cy="8" r="2.500" className={s.line} />
        </Head>
        <Limb v={v} p="armN" />
        <Hand v={v} p="handN" />
      </g>
    </>
  ),
};

const leaves = [
  ["q", 16, -76, 2, 1.12],
  ["p", 11, -56, -38, 0.92],
  ["r", 21, -54, 42, 0.92],
  ["s", 12, -32, -74, 0.66],
  ["t", 22, -30, 78, 0.7],
] as const;

const plant: Actor = {
  name: "plant",
  size: 1,
  gap: 205,
  front: 84,
  back: 32,
  pose: (m) => {
    const y = -104 - m.hide * 12 - m.cheer * 34 + m.trip * 6;
    const x = 42 + m.trip * 8;
    const out: Pose = {
      ...person(m, { near: { x: x - 10, y: y + 10 }, far: { x: x + 4, y: y + 12 } }),
      pot: `translate(${n(x)} ${n(y + m.go * 1.3 * wave(m.far / 50))})rotate(${n(m.trip * 16)})`,
    };
    for (const [i, [k, lx, ly, turn, big]] of leaves.entries()) {
      const sway =
        m.go * 5 * wave(m.far / 100 + i * 0.17) + 2 * wave(m.time / 4 + i * 0.3) + m.trip * 18;
      out[k] = `translate(${lx - 16} ${ly})rotate(${n(turn + sway)})scale(${big})`;
    }
    return out;
  },
  draw: (v) => (
    <>
      <Limb v={v} p="legF" fill="ink" />
      <Shoe v={v} p="shoeF" />
      <Limb v={v} p="legN" fill="ink" />
      <Shoe v={v} p="shoeN" />
      <g data-p="body" transform={v.body}>
        <Limb v={v} p="armF" />
        <path className={s.line} d={torso} />
        <path className={s.solid} d="M-10-138H20C21-122 20-108 19-93H-17C-15-108-12-122-10-138Z" />
        <path className={s.bone} strokeWidth="5" d="M-7-138-10-159M13-138 11-160" />
        <Head
          v={v}
          hat={
            <>
              <path className={s.line} d="M-18-12C-20-32-6-38 3-37 14-36 20-28 19-13Z" />
              <path className={s.solid} d="M-20-17C-7-22 8-22 21-18V-9C8-13-7-13-20-8Z" />
              <circle cx="0" cy="-40" r="6" className={s.line} />
            </>
          }
        />
        <g data-p="pot" transform={v.pot}>
          <path
            className={s.thin}
            d="M-2-24C-4-40-6-50-4-58M0-24C0-44 0-60 0-72M3-24C5-40 6-48 4-56M-4-24-6-34M6-24 8-32"
          />
          {leaves.map(([k]) => (
            <g key={k} data-p={k} transform={v[k]}>
              <path
                className={s.halo}
                strokeWidth="8"
                d="M0 4C-14 2-24-12-21-28L-12-24-18-38C-14-48-6-54 0-60 6-54 14-48 18-38L12-24 21-28C24-12 14 2 0 4Z"
              />
              <path
                className={s.solid}
                d="M0 4C-14 2-24-12-21-28L-12-24-18-38C-14-48-6-54 0-60 6-54 14-48 18-38L12-24 21-28C24-12 14 2 0 4Z"
              />
              <path className={s.chalk} d="M0-2V-46M0-14-11-22M0-14 11-22M0-28-9-36M0-28 9-36" />
            </g>
          ))}
          <path className={s.line} d="M-25-26H27V-16H23L18 18H-16L-21-16H-25Z" />
          <path className={s.thin} d="M-21-16H23" />
        </g>
        <Limb v={v} p="armN" />
        <Hand v={v} p="handN" />
      </g>
    </>
  ),
};

const uncle: Actor = {
  name: "uncle",
  size: 1.03,
  gap: 200,
  front: 52,
  back: 40,
  pose: (m) => {
    const hand = { x: 33, y: -100 - m.cheer * 80 };
    const p = person(m, { far: hand });
    // The cane is planted and left behind like a third foot.
    const tip = step(m.far / 100 + 0.12, 46, 16);
    const x = mix(42, 40 + tip.x, m.go);
    const y = Math.min(0, mix(0, tip.y + 10, m.go)) - m.cheer * 150 - m.hop;
    return {
      ...p,
      coat: hem(p.knees, HIP - 6 - m.hop, -46 - m.hop, 13),
      cane: `M${n(x)} ${n(y)}L${n(hand.x + 1)} ${n(hand.y - 6 - m.hop)}q-2-12-12-9`,
    };
  },
  draw: (v) => (
    <>
      <path data-p="cane" className={s.cane} d={v.cane} />
      <Limb v={v} p="legF" />
      <Shoe v={v} p="shoeF" dark />
      <Limb v={v} p="legN" />
      <Shoe v={v} p="shoeN" dark />
      <path data-p="coat" className={s.solid} d={v.coat} />
      <g data-p="body" transform={v.body}>
        <Limb v={v} p="armF" fill="ink" />
        <Hand v={v} p="handF" />
        <path className={s.solid} d={torso} />
        <path className={s.chalk} d="M11-140V-98M4-126H4.100M4-112H4.100" />
        <Head
          v={v}
          hat={
            <>
              <path className={s.solid} d="M-15-14C-18-38-6-42 3-42 14-42 20-34 18-14Z" />
              <path
                className={s.solid}
                d="M-26-15C-14-20 16-20 29-15 28-9 16-11 2-11S-24-8-26-15Z"
              />
              <path className={s.chalk} d="M-14-21C-4-24 8-24 17-21" />
            </>
          }
        >
          <path
            className={s.line}
            d="M-14-3C-10 2-4 3 1 4 8 3 14 4 19 8 24 16 18 38 6 42-8 40-16 20-14-3Z"
          />
          <path className={s.thin} d="M10 10C14 8 17 9 20 12M2 20C4 26 6 30 7 35" />
        </Head>
        <Limb v={v} p="armN" fill="ink" />
        <Hand v={v} p="handN" />
      </g>
    </>
  ),
};

/** The first one leads, on the right. The dog has its reasons to follow the baker. */
export const CAST: Actor[] = [baker, dog, cello, kid, plant, heron, ladder, uncle];
