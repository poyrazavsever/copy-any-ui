import s from "./city-aquarium.module.css";

type Point = [number, number];

/** A smooth line through the points, as many short steps. */
function smooth(points: Point[], steps = 12): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [
      points[i - 1] ?? points[i],
      points[i],
      points[i + 1],
      points[i + 2] ?? points[i + 1],
    ];
    for (let k = 0; k < steps; k++) {
      const t = k / steps;
      const at = (n: 0 | 1) =>
        0.5 *
        (2 * b[n] +
          (c[n] - a[n]) * t +
          (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
          (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t ** 3);
      out.push([at(0), at(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** A closed limb along a line: `wide` gives its half width from start (0) to end (1). */
function limb(points: Point[], wide: (t: number) => number): string {
  const line = smooth(points);
  const left: string[] = [];
  const right: string[] = [];
  line.forEach(([x, y], i) => {
    const [ax, ay] = line[Math.max(0, i - 1)];
    const [bx, by] = line[Math.min(line.length - 1, i + 1)];
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const w = wide(i / (line.length - 1));
    const nx = (-(by - ay) / long) * w;
    const ny = ((bx - ax) / long) * w;
    left.push(`${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}`);
    right.unshift(`${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}`);
  });
  return `M${[...left, ...right].join("L")}Z`;
}

const taper = (from: number, to: number) => (t: number) => from + (to - from) * t ** 0.8;

const ARMS: { id: string; d: string; back?: boolean }[] = [
  {
    id: "a",
    back: true,
    d: limb(
      [
        [172, 118],
        [214, 128],
        [250, 108],
        [272, 74],
        [256, 56],
        [246, 70],
      ],
      taper(17, 3),
    ),
  },
  {
    id: "b",
    back: true,
    d: limb(
      [
        [128, 124],
        [84, 126],
        [50, 104],
        [34, 70],
        [50, 54],
        [60, 68],
      ],
      taper(17, 3),
    ),
  },
  {
    id: "c",
    back: true,
    d: limb(
      [
        [160, 130],
        [190, 166],
        [226, 168],
        [254, 150],
        [272, 160],
      ],
      taper(17, 3),
    ),
  },
  {
    id: "d",
    back: true,
    d: limb(
      [
        [140, 130],
        [112, 168],
        [72, 172],
        [42, 156],
        [24, 168],
      ],
      taper(17, 3),
    ),
  },
  {
    id: "e",
    d: limb(
      [
        [168, 122],
        [204, 150],
        [214, 190],
        [244, 206],
        [262, 192],
        [250, 182],
      ],
      taper(18, 3),
    ),
  },
  {
    id: "f",
    d: limb(
      [
        [132, 124],
        [98, 150],
        [88, 192],
        [58, 208],
        [38, 194],
        [50, 184],
      ],
      taper(18, 3),
    ),
  },
  {
    id: "g",
    d: limb(
      [
        [158, 128],
        [172, 168],
        [160, 204],
        [184, 222],
        [200, 212],
      ],
      taper(18, 3),
    ),
  },
  {
    id: "h",
    d: limb(
      [
        [142, 128],
        [130, 168],
        [138, 206],
        [112, 224],
        [98, 214],
      ],
      taper(18, 3),
    ),
  },
];

const HORSE: Point[] = [
  [104, 52],
  [124, 74],
  [118, 104],
  [104, 132],
  [114, 166],
  [136, 192],
  [138, 222],
  [112, 234],
  [96, 218],
  [108, 204],
  [120, 212],
];
const HORSE_WIDTH = (t: number) =>
  t < 0.34 ? 13 + 15 * Math.sin((t / 0.34) * 1.5708) : 28 * (1 - (t - 0.34) / 0.66) ** 1.15 + 3;
const HORSE_LINE = smooth(HORSE);

function Jellyfish() {
  return (
    <svg viewBox="0 0 300 240" aria-hidden="true">
      <path
        d={limb(
          [
            [136, 92],
            [124, 140],
            [138, 184],
            [122, 226],
          ],
          taper(13, 2),
        )}
        className={s.soft}
      />
      <path
        d={limb(
          [
            [168, 92],
            [182, 138],
            [166, 180],
            [186, 222],
          ],
          taper(13, 2),
        )}
        className={s.soft}
      />
      <path
        d="M62 104C60 52 100 22 152 22C204 22 244 52 242 104C236 112 228 112 222 106C214 114 204 114 197 107C189 115 178 115 171 108C163 116 151 116 144 109C136 116 124 116 117 108C109 115 99 114 92 107C84 113 68 113 62 104Z"
        className={s.body}
      />
      <path
        d="M104 72A17 12 0 1 1 132 76M138 54A17 11 0 1 1 166 54M172 76A17 12 0 1 1 200 72"
        className={s.detail}
      />
    </svg>
  );
}

function Crab() {
  return (
    <svg viewBox="0 0 300 240" aria-hidden="true">
      <path
        d={limb(
          [
            [150, 158],
            [116, 168],
            [92, 190],
            [84, 216],
          ],
          taper(10, 3),
        )}
        className={s.limb}
      />
      <path
        d={limb(
          [
            [164, 166],
            [140, 184],
            [128, 218],
          ],
          taper(10, 3),
        )}
        className={s.limb}
      />
      <path
        d={limb(
          [
            [180, 170],
            [170, 192],
            [172, 220],
          ],
          taper(10, 3),
        )}
        className={s.limb}
      />
      <path
        d={limb(
          [
            [136, 142],
            [118, 118],
            [112, 98],
          ],
          taper(5, 4),
        )}
        className={s.limb}
      />
      <path
        d={limb(
          [
            [146, 134],
            [136, 106],
            [134, 88],
          ],
          taper(5, 4),
        )}
        className={s.limb}
      />
      <circle cx="111" cy="94" r="8" className={s.ink} />
      <circle cx="134" cy="84" r="8" className={s.ink} />
      <path
        d={limb(
          [
            [150, 148],
            [112, 142],
            [86, 150],
          ],
          taper(14, 10),
        )}
        className={s.limb}
      />
      <path
        d="M96 162C74 176 42 168 32 142C28 128 34 112 46 104C46 116 50 124 60 128C60 116 68 106 82 106C98 108 110 124 108 142C107 151 102 158 96 162Z"
        className={s.limb}
      />
      <path
        d="M142 156C124 104 154 52 204 50C232 49 252 38 270 18C276 48 270 70 264 88C268 136 232 176 184 176C164 176 148 170 142 156Z"
        className={s.body}
      />
      <path
        d="M264 88C240 110 206 106 204 50M260 116C226 140 178 124 166 74M234 158C198 166 160 146 146 112"
        className={s.detail}
      />
    </svg>
  );
}

function Seahorse() {
  return (
    <svg viewBox="0 0 240 250" aria-hidden="true">
      <path d="M138 96C164 92 172 112 168 134C160 146 144 144 132 140Z" className={s.soft} />
      <path d={limb(HORSE, HORSE_WIDTH)} className={s.body} />
      <path
        d="M104 24L96 8L110 16L120 4L122 18L138 16L130 30C142 44 140 66 122 74C104 80 88 72 82 60L44 70C34 72 32 58 42 54L80 42C84 32 92 26 104 24Z"
        className={s.body}
      />
      <path
        d={[20, 26, 32, 38, 44, 50, 56, 62, 68, 74]
          .map((i) => {
            const [x, y] = HORSE_LINE[i];
            const [bx, by] = HORSE_LINE[i + 1];
            const long = Math.hypot(bx - x, by - y) || 1;
            const w = HORSE_WIDTH(i / (HORSE_LINE.length - 1)) * 0.62;
            const nx = (-(by - y) / long) * w;
            const ny = ((bx - x) / long) * w;
            return `M${(x + nx).toFixed(1)} ${(y + ny).toFixed(1)}L${(x - nx).toFixed(1)} ${(y - ny).toFixed(1)}`;
          })
          .join("")}
        className={s.detail}
      />
      <circle cx="102" cy="44" r="6.500" className={s.ink} />
    </svg>
  );
}

function Shark() {
  return (
    <svg viewBox="0 0 420 180" aria-hidden="true">
      <path
        d="M18 88C42 62 92 50 152 52C176 53 196 56 212 59L238 34C244 44 245 54 244 63L284 68L304 50C308 60 308 66 306 71L346 73C368 69 386 62 402 54C396 76 384 88 366 92L354 104C348 96 342 92 334 91C318 92 306 94 296 95L276 114C272 106 268 101 262 98C240 101 228 103 216 104L190 128C186 119 182 112 178 108C160 111 146 112 136 112C134 130 118 148 92 156C96 138 96 122 90 109C60 107 34 101 18 88Z"
        className={s.body}
      />
      <path
        d="M102 76Q97 86 101 97M112 75Q107 86 111 98M122 74Q117 86 121 99"
        className={s.detail}
      />
      <g className={s.spots}>
        {[
          [84, 66],
          [140, 64],
          [158, 78],
          [174, 64],
          [190, 82],
          [206, 70],
          [222, 84],
          [238, 74],
          [256, 84],
          [272, 77],
          [290, 84],
          [308, 80],
          [326, 82],
          [344, 80],
          [148, 92],
          [176, 94],
          [208, 94],
          [362, 78],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.200" />
        ))}
      </g>
      <ellipse cx="58" cy="78" rx="8" ry="4.500" className={s.ink} />
      <path d="M34 96Q52 98 64 92" className={s.detail} />
    </svg>
  );
}

function Lumpsucker() {
  return (
    <svg viewBox="0 0 280 240" aria-hidden="true">
      <path d="M104 190H156L150 210H110Z" className={s.limb} />
      <path
        d="M30 124C34 80 72 48 112 44C122 28 146 22 160 34C172 40 178 52 190 62C206 74 216 90 220 104L258 76C266 102 266 138 258 164L220 142C204 178 164 200 118 196C68 194 32 168 30 124Z"
        className={s.body}
      />
      <g className={s.spots}>
        {[
          [124, 50],
          [144, 46],
          [162, 54],
          [178, 68],
          [98, 76],
          [122, 74],
          [146, 78],
          [168, 90],
          [188, 102],
          [204, 114],
          [130, 104],
          [154, 112],
          [176, 126],
          [196, 138],
          [106, 168],
          [130, 172],
          [154, 168],
          [176, 156],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.500" />
        ))}
      </g>
      <path
        d="M112 122C132 112 152 122 154 140C154 156 138 166 120 160C108 150 106 134 112 122Z"
        className={s.limb}
      />
      <path d="M124 130L144 128M122 140L148 142M122 150L142 155" className={s.detail} />
      <circle cx="74" cy="102" r="13" className={s.white} />
      <circle cx="71" cy="102" r="7.500" className={s.ink} />
      <path d="M32 136Q46 146 62 138" className={s.detail} />
    </svg>
  );
}

function Octopus() {
  return (
    <svg viewBox="0 0 300 240" aria-hidden="true">
      {ARMS.map((a) => (
        <path key={a.id} d={a.d} className={a.back ? s.limb : s.body} />
      ))}
      <path
        d="M112 126C96 108 84 84 90 56C96 28 124 10 156 12C192 14 214 42 208 76C204 96 196 112 188 126C180 146 122 148 112 126Z"
        className={s.body}
      />
      <ellipse cx="122" cy="100" rx="13" ry="10" className={s.white} />
      <ellipse cx="178" cy="100" rx="13" ry="10" className={s.white} />
      <path d="M114 100H130M170 100H186" className={s.pupil} />
    </svg>
  );
}

export const DRAWINGS = {
  jelly: Jellyfish,
  crab: Crab,
  seahorse: Seahorse,
  shark: Shark,
  lump: Lumpsucker,
  octopus: Octopus,
};
