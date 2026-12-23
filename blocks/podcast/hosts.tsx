/**
 * Four hosts, drawn by hand as SVG. Parts that move carry a data-p name and `pose` turns the voice
 * level into movement, so the drawing and its animation stay in one file.
 */
export type HostId = "goose" | "hound" | "cat" | "frog";

type Mood = {
  /** Mouth, quick. */
  v: number;
  /** Energy, slower than the mouth. */
  e: number;
  /** Seconds of speaking, and how awake the host is (0 paused, 1 playing). */
  t: number;
  on: number;
};

const asleep: Mood = { v: 0, e: 0, t: 0, on: 0 };

const ink = "var(--sec-ink)";
const light = "var(--sec-light)";
const tile = "var(--tile)";

const line = {
  stroke: ink,
  strokeWidth: 7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Goose() {
  const at = poses.goose(asleep);
  return (
    <>
      <path d="M186 312C184 252 232 222 296 226c50 4 78 34 84 86Z" fill={light} {...line} />
      <path
        d="M300 262c16 10 34 10 50 2M292 286c22 10 44 10 64 0"
        fill="none"
        {...line}
        strokeWidth={5}
      />
      <g data-p="neck" transform={at.neck}>
        <path
          d="M262 268C214 226 268 168 236 108"
          fill="none"
          stroke={ink}
          strokeWidth={66}
          strokeLinecap="round"
        />
        <circle cx="230" cy="100" r="46" fill={ink} />
        <path
          d="M262 274C214 230 268 168 236 108"
          fill="none"
          stroke={light}
          strokeWidth={52}
          strokeLinecap="round"
        />
        <circle cx="230" cy="100" r="39" fill={light} />
        <g data-p="gape" transform={at.gape}>
          <path d="M202 98 132 116l68 18Z" fill={ink} />
        </g>
        <g data-p="bill" transform={at.bill}>
          <path d="M200 114c-22 4-50 4-76 0 8 20 46 28 78 18Z" fill={tile} {...line} />
        </g>
        <path d="M200 80c-36 0-70 12-94 30-4 6 0 10 8 10 32-2 58-2 88-4Z" fill={tile} {...line} />
        <path d="M150 98l10-3" fill="none" {...line} strokeWidth={5} />
        <g data-p="hat" transform={at.hat}>
          <path d="M194 62C190 14 272 6 280 54Z" fill={ink} {...line} />
          <path d="M194 52c26 2 56-2 84-11" fill="none" stroke={tile} strokeWidth={8} />
          <path
            d="M174 68c40 4 84-2 124-18"
            fill="none"
            stroke={ink}
            strokeWidth={13}
            strokeLinecap="round"
          />
        </g>
      </g>
      <g data-p="wing" transform={at.wing}>
        <path d="M226 126l24 52" fill="none" stroke={ink} strokeWidth={14} strokeLinecap="round" />
        <circle cx="212" cy="96" r="35" fill={light} {...line} strokeWidth={9} />
        <g data-p="eye" transform={at.eye}>
          <circle cx="208" cy="97" r="17" fill={ink} />
          <circle cx="202" cy="90" r="5.5" fill={light} />
        </g>
        <path
          d="M228 74c6 5 10 11 11 18"
          fill="none"
          stroke={tile}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <path
          d="M342 262c-22-46-54-72-86-88-14-6-26 6-18 18-10 2-12 16-2 22-6 8 2 18 14 18 20 22 50 38 92 30Z"
          fill={light}
          {...line}
        />
        <path
          d="M238 192c10 0 18 4 26 10M236 214c10-2 18 0 26 4"
          fill="none"
          {...line}
          strokeWidth={5}
        />
      </g>
    </>
  );
}

function Ear() {
  return (
    <path
      d="M172 58C130 40 98 84 90 140c-8 56-2 92 24 94 28 2 36-44 40-92 2-28 8-46 20-58Z"
      fill={ink}
      {...line}
    />
  );
}

function Hound() {
  const at = poses.hound(asleep);
  return (
    <>
      <path d="M96 312c0-60 44-92 116-92s118 32 118 92Z" fill={tile} {...line} />
      <path d="M150 312c0-18 4-30 12-40M274 312c0-18-4-30-12-40" fill="none" {...line} />
      <g data-p="head" transform={at.head}>
        <path
          d="M152 108c0-48 24-74 60-74s60 26 60 74c0 22 8 40 12 62 8 42-28 62-72 62s-80-20-72-62c4-22 12-40 12-62Z"
          fill={tile}
          {...line}
        />
        <g data-p="mouth" transform={at.mouth}>
          <path d="M172 192c26 10 54 10 80 0-2 26-16 40-40 40s-38-14-40-40Z" fill={ink} />
          <path d="M192 224c4-12 36-12 40 0-10 9-30 9-40 0Z" fill={light} />
        </g>
        <path d="M212 166v16c-10 20-44 24-62 6M212 182c10 20 44 24 62 6" fill="none" {...line} />
        <ellipse cx="212" cy="150" rx="26" ry="18" fill={ink} />
        <path
          d="M199 144c4-5 10-6 15-5"
          fill="none"
          stroke={light}
          strokeWidth={5}
          strokeLinecap="round"
        />
        <g fill={ink}>
          <circle cx="172" cy="172" r="3" />
          <circle cx="164" cy="182" r="3" />
          <circle cx="252" cy="172" r="3" />
          <circle cx="260" cy="182" r="3" />
        </g>
        <ellipse cx="188" cy="102" rx="17" ry="21" fill={light} {...line} strokeWidth={6} />
        <ellipse cx="236" cy="102" rx="17" ry="21" fill={light} {...line} strokeWidth={6} />
        <g data-p="look" transform={at.look}>
          <circle cx="183" cy="108" r="8" fill={ink} />
          <circle cx="231" cy="108" r="8" fill={ink} />
        </g>
        <g data-p="lids" transform={at.lids}>
          <path
            d="M171 101c0-28 34-28 34 0ZM219 101c0-28 34-28 34 0Z"
            fill={tile}
            {...line}
            strokeWidth={6}
          />
        </g>
        <path
          d="M176 131c7 4 15 4 22 0M226 131c7 4 15 4 22 0"
          fill="none"
          {...line}
          strokeWidth={5}
        />
        <g data-p="earL" transform={at.earL}>
          <Ear />
        </g>
        <g transform="matrix(-1 0 0 1 424 0)">
          <g data-p="earR" transform={at.earR}>
            <Ear />
          </g>
        </g>
      </g>
      <g data-p="mic" transform={at.mic}>
        <path d="M52 312v-70M22 206c0 44 60 44 60 0" fill="none" {...line} />
        <rect x="30" y="150" width="44" height="78" rx="22" fill={light} {...line} />
        <path
          d="M31 176h16M31 192h16M57 176h16M57 192h16M31 208h42"
          fill="none"
          {...line}
          strokeWidth={5}
        />
      </g>
    </>
  );
}

function Cat() {
  const at = poses.cat(asleep);
  return (
    <>
      <g data-p="tail" transform={at.tail}>
        <path
          d="M322 246c62 4 66-46 40-68-18-14-34 6-20 16"
          fill="none"
          stroke={ink}
          strokeWidth={20}
          strokeLinecap="round"
        />
      </g>
      <path d="M84 262h290M312 266v46" fill="none" {...line} strokeWidth={9} />
      <path d="M222 259c-6-60 14-112 58-114 46 0 66 52 58 114Z" fill={ink} {...line} />
      <g data-p="head" transform={at.head}>
        <path
          d="M222 104l-4-56c0-6 6-8 10-4l28 26c12-3 24-3 34 0l30-25c5-4 10-1 10 5l-6 56c6 40-20 58-52 58s-56-20-50-60Z"
          fill={ink}
          {...line}
        />
        <path d="M230 62l14 14-12 10ZM318 63l-15 13 12 10Z" fill={tile} />
        <path
          d="M222 126l-34-8M222 136l-34 4M322 126l34-8M322 136l32 4"
          fill="none"
          {...line}
          strokeWidth={4}
        />
        <ellipse cx="250" cy="106" rx="17" ry="18" fill={light} />
        <ellipse cx="294" cy="106" rx="17" ry="18" fill={light} />
        <g data-p="look" transform={at.look}>
          <ellipse cx="246" cy="110" rx="6" ry="11" fill={ink} />
          <ellipse cx="290" cy="110" rx="6" ry="11" fill={ink} />
        </g>
        <g data-p="lids" transform={at.lids}>
          <path d="M228 78h88v24h-88Z" fill={ink} />
        </g>
        <path
          d="M265 128h14l-7 8Z"
          fill={tile}
          stroke={tile}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <g data-p="mouth" transform={at.mouth}>
          <path d="M260 140c8 4 16 4 24 0 0 14-4 20-12 20s-12-6-12-20Z" fill={tile} />
        </g>
        <path
          d="M258 140c5 5 11 4 14-2 3 6 9 7 14 2"
          fill="none"
          stroke={tile}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
      <g data-p="mug" transform={at.mug}>
        <path d="M112 216c-26-2-26 32 2 30" fill="none" {...line} />
        <path d="M112 206h50l-4 46c0 4-4 6-8 6h-26c-4 0-8-2-8-6Z" fill={light} {...line} />
        <path d="M126 224c6 6 16 6 22 0" fill="none" {...line} strokeWidth={5} />
        <circle cx="128" cy="216" r="3" fill={ink} />
        <circle cx="146" cy="216" r="3" fill={ink} />
      </g>
      <g data-p="paw" transform={at.paw}>
        <path
          d="M250 184c-10 28-36 42-66 44"
          fill="none"
          stroke={ink}
          strokeWidth={28}
          strokeLinecap="round"
        />
        <path
          d="M178 222l8 1M178 233l8-1"
          fill="none"
          stroke={tile}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </g>
    </>
  );
}

function Frog() {
  const at = poses.frog(asleep);
  return (
    <>
      <path d="M118 312c-26-66 12-122 88-122s114 56 88 122Z" fill={tile} {...line} />
      <g data-p="pouch" transform={at.pouch}>
        <circle cx="206" cy="226" r="34" fill={light} {...line} vectorEffect="non-scaling-stroke" />
      </g>
      <path d="M134 312c12-46-6-84-36-80-34 4-36 56-10 80" fill={tile} {...line} />
      <path d="M278 312c-12-46 6-84 36-80 34 4 36 56 10 80" fill={tile} {...line} />
      <path d="M156 312c-4-14-22-14-24 0M280 312c-2-14-20-14-24 0" fill={tile} {...line} />
      <g data-p="head" transform={at.head}>
        <path d="M88 132C84 4 328 4 324 132" fill="none" {...line} strokeWidth={13} />
        <circle cx="150" cy="86" r="34" fill={tile} {...line} />
        <circle cx="262" cy="86" r="34" fill={tile} {...line} />
        <path
          d="M94 150c0-40 40-58 112-58s112 18 112 58-46 62-112 62-112-22-112-62Z"
          fill={tile}
          stroke="none"
        />
        <path
          d="M118 108c-16 10-24 24-24 42 0 40 46 62 112 62s112-22 112-62c0-18-8-32-24-42M184 93c14-2 30-2 44 0"
          fill="none"
          {...line}
        />
        <g data-p="mouth" transform={at.mouth}>
          <path d="M112 148c40 22 148 22 188 0-14 38-46 54-94 54s-80-16-94-54Z" fill={ink} />
          <path d="M160 194c14-18 78-18 92 0-20 11-72 11-92 0Z" fill={light} />
        </g>
        <path d="M108 143c40 26 156 26 196 0M104 150l8-12M308 150l-8-12" fill="none" {...line} />
        <path d="M197 126v1M215 126v1" fill="none" {...line} />
        <circle cx="150" cy="84" r="20" fill={light} {...line} strokeWidth={5} />
        <circle cx="262" cy="84" r="20" fill={light} {...line} strokeWidth={5} />
        <g data-p="look" transform={at.look}>
          <ellipse cx="150" cy="84" rx="12" ry="7.5" fill={ink} />
          <ellipse cx="262" cy="84" rx="12" ry="7.5" fill={ink} />
        </g>
        <rect x="70" y="112" width="32" height="62" rx="14" fill={ink} {...line} />
        <rect x="310" y="112" width="32" height="62" rx="14" fill={ink} {...line} />
      </g>
      <g data-p="fly" transform={at.fly}>
        <ellipse cx="331" cy="88" rx="9" ry="6" fill={ink} />
        <path
          d="M328 84c-10-14-18-6-4 2M334 84c6-16 16-8 3 2"
          fill={light}
          stroke={ink}
          strokeWidth={3}
        />
      </g>
    </>
  );
}

const drawings: Record<HostId, () => React.ReactNode> = {
  goose: Goose,
  hound: Hound,
  cat: Cat,
  frog: Frog,
};

export function Host({ id, className }: { id: HostId; className?: string }) {
  const Drawing = drawings[id];
  return (
    <svg className={className} data-host={id} viewBox="0 0 384 304" aria-hidden="true">
      <Drawing />
    </svg>
  );
}

const turn = (deg: number, x: number, y: number) => `rotate(${deg.toFixed(2)} ${x} ${y})`;
const slide = (x: number, y: number) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;
/** Scale around a point, never quite to nothing. */
const grow = (sx: number, sy: number, x: number, y: number) =>
  `translate(${x} ${y}) scale(${Math.max(sx, 0.001).toFixed(3)} ${Math.max(sy, 0.001).toFixed(3)}) translate(${-x} ${-y})`;

const poses: Record<HostId, (m: Mood) => Record<string, string>> = {
  goose: ({ v, e, t, on }) => ({
    neck: turn(on * (Math.sin(t * 1.9) * 3.5 - e * 4), 280, 290),
    gape: `${grow(1, v * 2, 200, 112)}`,
    bill: turn(-v * 34, 204, 116),
    hat: `${slide(0, -v * v * 13)} ${turn(-v * 7, 236, 62)}`,
    wing: `${slide(on * Math.sin(t * 1.9) * 5 - e * 5, on * Math.sin(t * 1.3) * 5)} ${turn(on * Math.sin(t * 1.3) * 3, 340, 260)}`,
    eye: `${slide(on * Math.sign(Math.sin(t * 1.1)) * Math.min(1, Math.abs(Math.sin(t * 1.1)) * 5) * 7, e * -3)} ${grow(1 + e * 0.25, 1 + e * 0.25, 208, 97)}`,
  }),
  hound: ({ v, e, t, on }) => ({
    head: `${slide(0, v * -5)} ${turn(on * Math.sin(t * 1.2) * 4, 212, 230)}`,
    mouth: grow(0.92 + v * 0.08, v * 1.15, 212, 190),
    earL: turn(v * 13 + e * 9 + on * Math.sin(t * 2.1) * 3, 164, 62),
    earR: turn(v * 11 + e * 12 + on * Math.sin(t * 2.4 + 1) * 3, 164, 62),
    look: slide(on * Math.sin(t * 0.9) * 5, -e * 5),
    lids: slide(0, -e * 11),
    mic: turn(-v * 2.5, 52, 312),
  }),
  cat: ({ v, e, t, on }) => ({
    tail: turn(on * Math.sin(t * 2.6) * 13, 326, 246),
    head: `${turn(on * Math.sin(t * 1.4) * 4 - e * 3, 272, 170)} ${slide(0, -v * 3)}`,
    look: slide(-3 + on * Math.sin(t * 0.8) * 5, 0),
    lids: slide(0, -e * 15),
    mouth: grow(0.8 + v * 0.3, v * 1.2, 272, 140),
    paw: `${turn(v * 5, 250, 184)} ${slide(-v * 13, 0)}`,
    mug: `${slide(-v * 11, 0)} ${turn(-v * 15, 118, 258)}`,
  }),
  frog: ({ v, e, t, on }) => {
    const fx = on * (Math.sin(t * 1.7) * 120 - 110);
    const fy = on * (Math.sin(t * 3.1) * 16 - 52);
    return {
      head: slide(0, -v * 6 - e * 4),
      mouth: grow(1, v * 1.02, 206, 158),
      pouch: `${grow(1 + e * 0.95, 1 + e * 0.85, 206, 200)}`,
      look: slide((on * fx) / 22 + on * 5, on * -4),
      fly: slide(fx, fy),
    };
  },
};

/** Put a host in a pose. Works on any copy of the drawing, large or thumbnail. */
export function pose(svg: Element, id: HostId, mood: Mood) {
  const p = poses[id](mood);
  for (const el of svg.querySelectorAll("[data-p]"))
    el.setAttribute("transform", p[el.getAttribute("data-p") ?? ""] ?? "");
}
