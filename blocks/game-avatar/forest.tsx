import s from "./game-avatar.module.css";
import { leaf, limb, type Point, r1, seeded, smooth } from "./shapes";

/*
 * The forest at night, in flat layers: haze, two rows of trees, ground, and dark trees that frame the picture.
 * Every row has a second copy painted only with lamp light. The hero's lamp fades those copies in and out as it turns.
 * Rendered on the server with a seeded random source, so it costs the browser no script.
 */

type Tree = { roots: string[]; wood: string[]; lines: string[]; moss: string[]; crown: string[] };

/** A bent trunk with roots and branches. `dir` is the side its branches lean to. */
function tree(x: number, foot: number, w: number, lean: number, dir: number, seed: number): Tree {
  const rnd = seeded(seed);
  const top = -40;
  const mid = foot * 0.5;
  const at = (y: number): Point => {
    const t = 1 - (y - top) / (foot - top);
    return [x + lean * t + Math.sin(t * 5 + seed) * w * 0.22, y];
  };
  const a = at(foot);
  const d = at(top);
  const wood = [limb(a, at(mid + 120), at(mid - 120), d, w, w * 0.74)];
  const roots: string[] = [];
  // Roots spread out from the foot.
  for (const [k, len] of [
    [-1, 1.05],
    [-0.55, 0.7],
    [0.5, 0.7],
    [1, 1],
  ] as Point[])
    roots.push(
      limb(
        [a[0] + k * w * 0.12, foot - w * 0.95],
        [a[0] + k * w * 0.42, foot - w * 0.35],
        [a[0] + k * w * 0.7, foot + 4],
        [a[0] + k * w * len, foot + 26 + (1 - Math.abs(k)) * 16],
        w * 0.52,
        3,
      ),
    );
  const moss: string[] = [];
  const crown: string[] = [];
  const branch = (y: number, reach: number, rise: number, thick: number, side: number) => {
    const p = at(y);
    const end: Point = [p[0] + side * reach, y - rise];
    const c: Point = [p[0] + side * reach * 0.62, y - rise * 0.35 + 18];
    wood.push(limb(p, [p[0] + side * reach * 0.3, y + 6], c, end, thick, 5));
    wood.push(
      limb(
        c,
        [c[0] + side * reach * 0.12, c[1] - rise * 0.3],
        [c[0] + side * reach * 0.2, c[1] - rise * 0.7],
        [c[0] + side * reach * 0.18, c[1] - rise * 1.15],
        thick * 0.42,
        3,
      ),
    );
    for (let i = 0; i < 6; i++) {
      const t = 0.3 + rnd() * 0.65;
      const mx = p[0] + side * reach * t;
      const my = y - rise * t * t + 8;
      const len = 40 + rnd() * 110;
      moss.push(
        limb(
          [mx, my - 6],
          [mx + 3, my + len * 0.4],
          [mx - 3, my + len * 0.7],
          [mx + 2, my + len],
          7 + rnd() * 5,
          1,
        ),
      );
    }
    for (let i = 0; i < 16; i++) {
      const lx = end[0] + (rnd() - 0.5) * reach * 0.8;
      const ly = end[1] + (rnd() - 0.5) * 46;
      crown.push(leaf(lx, ly, rnd() * 360, 26 + rnd() * 26, 18 + rnd() * 10));
    }
  };
  branch(foot * 0.42, w * 2.5, foot * 0.16, w * 0.34, dir);
  branch(foot * 0.24, w * 2, foot * 0.12, w * 0.28, -dir);
  const lines = Array.from({ length: 6 }, (_, i) => {
    const o = ((i + 0.5) / 6 - 0.5) * w * 0.68;
    const y0 = 60 + rnd() * foot * 0.4;
    const y1 = y0 + foot * (0.2 + rnd() * 0.24);
    const pts: Point[] = [y0, (y0 + y1) / 2, y1].map((y) => [at(y)[0] + o + (rnd() - 0.5) * 6, y]);
    return smooth(pts);
  });
  return { roots, wood, lines, moss, crown };
}

/** A frond with leaflets on both sides. */
function fern(x: number, y: number, angle: number, len: number, bend: number) {
  const parts: string[] = [];
  const spine: Point[] = [];
  const n = 15;
  let px = x;
  let py = y;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = angle + bend * t * t;
    const rad = (a * Math.PI) / 180;
    spine.push([px, py]);
    if (i > 1) {
      const l = len * 0.3 * Math.sin(Math.PI * (0.16 + t * 0.84)) + 4;
      parts.push(leaf(px, py, a - 62, l, l * 0.34), leaf(px, py, a + 62, l, l * 0.34));
    }
    px += (Math.sin(rad) * len) / n;
    py -= (Math.cos(rad) * len) / n;
  }
  return { leaves: parts.join(""), spine: smooth(spine) };
}

const fronds = [
  [-78, 172, -34],
  [74, 180, 36],
  [-44, 200, -46],
  [42, 196, 44],
  [-10, 208, -26],
  [16, 172, 30],
].map(([angle, len, bend]) => fern(0, 0, angle, len, bend));

/** One clump of ferns, drawn once and reused at every size. */
function Ferns({
  x,
  y,
  size,
  fill,
  vein,
  tilt = 0,
}: {
  x: number;
  y: number;
  size: number;
  fill: string;
  vein: string;
  tilt?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size / 200})`}>
      <use href="#ga-fern" fill={fill} />
      <use href="#ga-vein" stroke={vein} />
    </g>
  );
}

function TreeShape({
  t,
  id,
  fill,
  line,
  moss,
  crown,
}: {
  t: Tree;
  id?: string;
  fill: string;
  line: string;
  moss: string;
  crown: string;
}) {
  return (
    <g>
      <g fill={moss}>
        <path id={id && `${id}-moss`} d={t.moss.join("")} />
      </g>
      <path d={t.roots.join("")} fill={fill} />
      <g fill={fill}>
        <path id={id && `${id}-wood`} d={t.wood.join("")} />
      </g>
      <path
        d={t.lines.join("")}
        stroke={line}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
        opacity="0.6"
      />
      <g fill={crown}>
        <path id={id && `${id}-crown`} d={t.crown.join("")} />
      </g>
    </g>
  );
}

/** The same tree painted with lamp light, on the side that faces the clearing. */
function TreeLit({ id, from, to }: { id: string; from: number; to: number }) {
  return (
    <g>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={from} x2={to} y1="0" y2="0">
          <stop offset="0" stopColor="var(--lamp)" stopOpacity="0.62" />
          <stop offset="0.4" stopColor="var(--lamp)" stopOpacity="0.2" />
          <stop offset="1" stopColor="var(--lamp)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.46" stopColor="#fff" />
          <stop offset="0.72" stopColor="#000" />
        </linearGradient>
        <mask
          id={`${id}-mask`}
          maskUnits="userSpaceOnUse"
          x="-300"
          y="0"
          width="1500"
          height="1000"
        >
          <rect x="-300" width="1500" height="1000" fill={`url(#${id}-fade)`} />
        </mask>
      </defs>
      <g mask={`url(#${id}-mask)`}>
        <use href={`#${id}-moss`} fill={`url(#${id})`} opacity="0.7" />
        <use href={`#${id}-wood`} fill={`url(#${id})`} />
        <use href={`#${id}-crown`} fill={`url(#${id})`} opacity="0.8" />
      </g>
    </g>
  );
}

const far = [
  tree(180, 700, 50, 30, 1, 3),
  tree(330, 690, 34, -20, -1, 8),
  tree(450, 684, 24, 14, 1, 12),
  tree(730, 684, 26, -12, -1, 21),
  tree(850, 690, 38, 24, 1, 26),
  tree(1010, 700, 52, -30, -1, 33),
];
const midLeft = tree(196, 768, 92, -46, 1, 41);
const midRight = tree(1012, 772, 98, 56, -1, 57);
const nearLeft = tree(6, 900, 170, 30, 1, 64);
const nearRight = tree(494, 900, 176, -34, -1, 77);

const lamps = [
  [392, 452, 0.7],
  [512, 398, 0.5],
  [676, 420, 0.55],
  [806, 474, 0.75],
  [560, 520, 0.4],
];

export function Forest() {
  return (
    <>
      <svg
        className={s.wide}
        viewBox="0 0 1200 1000"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <path id="ga-fern" d={fronds.map((f) => f.leaves).join("")} />
          <path id="ga-vein" d={fronds.map((f) => f.spine).join("")} strokeWidth="4" fill="none" />
          <linearGradient id="ga-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f8583" />
            <stop offset="1" stopColor="#6fb0a0" />
          </linearGradient>
          <linearGradient id="ga-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4c8f82" />
            <stop offset="0.3" stopColor="#2c665f" />
            <stop offset="1" stopColor="#0f2f35" />
          </linearGradient>
          <radialGradient id="ga-spot">
            <stop offset="0" stopColor="#ffd98a" />
            <stop offset="0.12" stopColor="#ffc766" stopOpacity="0.75" />
            <stop offset="0.45" stopColor="#ffc766" stopOpacity="0.18" />
            <stop offset="1" stopColor="#ffc766" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g opacity="0.72">
          {far.map((t) => (
            <TreeShape
              key={t.wood[0]}
              t={t}
              fill="url(#ga-far)"
              line="#5a9c92"
              moss="#4b918b"
              crown="#4a918a"
            />
          ))}
        </g>
        {lamps.map(([x, y, k]) => (
          <g key={x} className={s.farLamp}>
            <path d={`M${x} ${y - 60 * k}V${y - 8 * k}`} stroke="#2f6f6c" strokeWidth="2" />
            <circle cx={x} cy={y} r={64 * k} fill="url(#ga-spot)" />
            <rect
              x={x - 6 * k}
              y={y - 9 * k}
              width={12 * k}
              height={18 * k}
              rx={5 * k}
              fill="#fff1c4"
            />
          </g>
        ))}
        <path
          d="M0 700C140 672 260 694 400 682C560 668 700 676 830 684C960 692 1080 672 1200 698V1000H0Z"
          fill="url(#ga-ground)"
        />
      </svg>

      <div className={s.mist} data-row="back" />

      <svg
        className={s.wide}
        viewBox="0 0 1200 1000"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="ga-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#143f48" />
            <stop offset="1" stopColor="#2b6463" />
          </linearGradient>
          <linearGradient id="ga-turf" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f6d60" />
            <stop offset="0.45" stopColor="#1a4a4a" />
            <stop offset="1" stopColor="#0b262e" />
          </linearGradient>
        </defs>
        <TreeShape
          t={midLeft}
          id="ga-lit-l"
          fill="url(#ga-mid)"
          line="#0f343d"
          moss="#1f5657"
          crown="#1d5352"
        />
        <TreeShape
          t={midRight}
          id="ga-lit-r"
          fill="url(#ga-mid)"
          line="#0f343d"
          moss="#1f5657"
          crown="#1d5352"
        />
        <path
          d="M0 768C120 742 250 770 380 776C520 784 700 782 830 774C960 764 1090 744 1200 770V1000H0Z"
          fill="url(#ga-turf)"
        />
        <Ferns x={300} y={790} size={96} fill="#2c6f60" vein="#1c504b" />
        <Ferns x={934} y={792} size={104} fill="#2a6a5e" vein="#1c504b" />
        <Ferns x={120} y={812} size={120} fill="#1f5953" vein="#143f40" tilt={8} />
        <Ferns x={1080} y={814} size={126} fill="#1f5953" vein="#143f40" tilt={-8} />
        <g fill="#275e5a">
          <path d="M770 806C772 780 806 768 834 778C856 784 866 800 866 814C834 824 794 822 770 806Z" />
          <path d="M836 816C840 798 866 794 884 802C896 808 898 816 896 822C876 828 852 826 836 816Z" />
        </g>
        <path
          d="M782 792C794 778 816 774 834 782"
          stroke="#4d8f7e"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.7"
        />
      </svg>

      <svg
        className={s.wide}
        data-lit="left"
        viewBox="0 0 1200 1000"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <TreeLit id="ga-lit-l" from={330} to={90} />
      </svg>
      <svg
        className={s.wide}
        data-lit="right"
        viewBox="0 0 1200 1000"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        <TreeLit id="ga-lit-r" from={880} to={1120} />
      </svg>

      <div className={s.mist} data-row="front" />
    </>
  );
}

/** Dark trees and ferns close to the viewer. They keep to the edges at any width. */
export function Thicket() {
  return (
    <>
      <svg
        className={s.edge}
        data-side="left"
        viewBox="0 0 800 1000"
        preserveAspectRatio="xMinYMax slice"
        aria-hidden="true"
      >
        <TreeShape
          t={nearLeft}
          id="ga-lit-nl"
          fill="#0a2730"
          line="#061b23"
          moss="#0d3039"
          crown="#0c2e36"
        />
        <path d="M0 902C70 884 170 900 236 940C262 962 280 984 292 1000H0Z" fill="#081f28" />
        <Ferns x={92} y={960} size={190} fill="#0e3a3f" vein="#082a31" tilt={10} />
        <Ferns x={-10} y={1000} size={230} fill="#0a2c34" vein="#061f27" tilt={18} />
      </svg>
      <svg
        className={s.edge}
        data-side="right"
        viewBox="-300 0 800 1000"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <TreeShape
          t={nearRight}
          id="ga-lit-nr"
          fill="#0a2730"
          line="#061b23"
          moss="#0d3039"
          crown="#0c2e36"
        />
        <path d="M500 902C430 884 330 900 264 940C238 962 220 984 208 1000H500Z" fill="#081f28" />
        <Ferns x={408} y={960} size={190} fill="#0e3a3f" vein="#082a31" tilt={-10} />
        <Ferns x={510} y={1000} size={230} fill="#0a2c34" vein="#061f27" tilt={-18} />
      </svg>
      <svg
        className={s.edge}
        data-side="left"
        data-lit="nearLeft"
        viewBox="0 0 800 1000"
        preserveAspectRatio="xMinYMax slice"
        aria-hidden="true"
      >
        <TreeLit id="ga-lit-nl" from={180} to={0} />
      </svg>
      <svg
        className={s.edge}
        data-side="right"
        data-lit="nearRight"
        viewBox="-300 0 800 1000"
        preserveAspectRatio="xMaxYMax slice"
        aria-hidden="true"
      >
        <TreeLit id="ga-lit-nr" from={320} to={500} />
      </svg>
    </>
  );
}

const rings = [0.86, 0.68, 0.5, 0.33, 0.17];

/** The stump the keeper stands on, in hero coordinates. */
export function Stump() {
  const rnd = seeded(9);
  const tufts = Array.from({ length: 26 }, (_, i) => {
    const a = Math.PI * (0.06 + (i / 25) * 0.88);
    return leaf(
      r1(340 + Math.cos(a) * 226),
      r1(764 + Math.sin(a) * 44),
      180 + (rnd() - 0.5) * 50,
      16 + rnd() * 22,
      13,
    );
  });
  return (
    <g>
      <defs>
        <linearGradient id="ga-stump" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1f2f37" />
          <stop offset="0.45" stopColor="#4b4a47" />
          <stop offset="0.8" stopColor="#7a5a44" />
          <stop offset="1" stopColor="#4a3b3a" />
        </linearGradient>
        <linearGradient id="ga-stump-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.2" stopColor="#0b262e" stopOpacity="0" />
          <stop offset="1" stopColor="#0b262e" stopOpacity="0.92" />
        </linearGradient>
        <radialGradient id="ga-cut" cx="0.66" cy="0.4" r="0.75">
          <stop offset="0" stopColor="#e8bd86" />
          <stop offset="0.6" stopColor="#b98b66" />
          <stop offset="1" stopColor="#7d6458" />
        </radialGradient>
      </defs>
      <ellipse cx="340" cy="884" rx="330" ry="40" fill="url(#ga-ao)" />
      <path
        d="M112 762C116 806 104 838 60 866C46 878 70 886 108 882C140 878 158 872 178 884C214 904 262 896 296 890C330 884 372 902 412 896C452 892 470 876 506 882C548 890 600 890 624 876C632 868 606 860 590 846C570 824 566 796 568 762Z"
        fill="url(#ga-stump)"
      />
      <path
        d="M146 800C148 826 140 850 128 866M204 812C204 840 202 862 196 876M276 818V880M348 820C350 844 350 866 346 884M424 816C426 842 432 864 440 880M494 808C498 836 508 856 522 872M544 796C548 816 556 836 570 852"
        stroke="#1b272e"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <path
        d="M112 762C116 806 104 838 60 866C46 878 70 886 108 882C140 878 158 872 178 884C214 904 262 896 296 890C330 884 372 902 412 896C452 892 470 876 506 882C548 890 600 890 624 876C632 868 606 860 590 846C570 824 566 796 568 762Z"
        fill="url(#ga-stump-fade)"
      />
      <path d={tufts.join("")} fill="#4d8350" />
      <ellipse cx="340" cy="766" rx="230" ry="47" fill="#5d8f52" />
      <ellipse cx="340" cy="761" rx="222" ry="43" fill="#6d4a3c" />
      <ellipse cx="340" cy="758" rx="212" ry="39" fill="url(#ga-cut)" />
      <g fill="none" stroke="#8a5f45" strokeWidth="2.4" opacity="0.6">
        {rings.map((k) => (
          <ellipse key={k} cx={340 + (1 - k) * 18} cy="758" rx={r1(212 * k)} ry={r1(39 * k)} />
        ))}
        <path d="M200 744L290 756M452 780L398 766" strokeWidth="3" />
      </g>
      <g>
        <path
          d="M118 822C116 806 118 794 122 784M148 838C148 824 150 816 152 808"
          stroke="#f0dfc2"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M92 790C94 768 110 758 124 760C142 762 152 776 150 792C132 798 108 798 92 790Z"
          fill="#d9604a"
        />
        <path
          d="M130 812C132 796 144 790 156 792C168 794 176 804 174 816C160 820 142 820 130 812Z"
          fill="#c94f43"
        />
        <g fill="#fdeed8">
          <circle cx="112" cy="776" r="4.500" />
          <circle cx="130" cy="771" r="3.500" />
          <circle cx="137" cy="784" r="3" />
          <circle cx="152" cy="802" r="3.500" />
        </g>
      </g>
    </g>
  );
}
