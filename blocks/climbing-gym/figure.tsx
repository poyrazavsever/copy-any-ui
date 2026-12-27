import { BONES, type LimbPose, type Pose } from "./body";

const deg = (rad: number) => (rad * 180) / Math.PI;
const r = (n: number) => Math.round(n * 100) / 100;

type XY = { x: number; y: number };
type Part = { move: string; upper: number };

/** Lays a part drawn along the x axis from one joint to the next. */
function along(a: XY, b: XY, length: number, least = 0.3): Part {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const angle = Math.atan2(dy, dx);
  const stretch = Math.max(least, Math.hypot(dx, dy) / length);
  // which long edge of the part looks at the lamp, up and to the left
  const lit = Math.sin(angle) * -0.54 + Math.cos(angle) * 0.84;
  return {
    move: `translate(${r(a.x)} ${r(a.y)}) rotate(${r(deg(angle))}) scale(${r(stretch)} 1)`,
    upper: r(0.5 + 0.5 * lit),
  };
}

const limbParts = (limb: LimbPose, arm: boolean): [Part, Part, Part] =>
  arm
    ? [
        along(limb.root, limb.mid, BONES.upperArm),
        along(limb.mid, limb.wrist, BONES.forearm),
        along(limb.wrist, limb.tip, BONES.hand, 0.8),
      ]
    : [
        along(limb.root, limb.mid, BONES.thigh),
        along(limb.mid, limb.wrist, BONES.shin),
        along(limb.wrist, limb.tip, BONES.foot, 0.85),
      ];

const turn = (at: XY, angle: number) => `translate(${r(at.x)} ${r(at.y)}) rotate(${r(deg(angle))})`;

const trunk = (pose: Pose) => {
  const waist = { x: (pose.hip.x + pose.chest.x) / 2, y: (pose.hip.y + pose.chest.y) / 2 };
  return {
    pelvis: turn(pose.hip, pose.tilt * 0.6),
    waist: turn({ x: waist.x, y: waist.y + 12 }, pose.tilt),
    chest: turn(pose.chest, pose.tilt),
    neck: turn(pose.neck, pose.tilt),
    head: turn(pose.head, Math.atan2(pose.head.x - pose.neck.x, pose.neck.y - pose.head.y)),
  };
};

/** The shadow falls down and to the right, further the more a joint stands off the wall. */
export function shadowOf(pose: Pose) {
  const drop = (p: XY, z: number) => `${r(p.x + z * 0.5)} ${r(p.y + z * 0.78)}`;
  const limbs = pose.limbs
    .map(
      (l) =>
        `M${drop(l.root, l.root.z)}L${drop(l.mid, l.mid.z)}L${drop(l.wrist, l.wrist.z)}L${drop(l.tip, 8)}`,
    )
    .join("");
  return {
    limbs,
    trunk: `M${drop(pose.chest, 46)}L${drop(pose.hip, 46)}`,
    head: `M${drop(pose.head, 40)}l.1 0`,
  };
}

const NAMES = ["upper", "fore", "hand", "thigh", "shin", "shoe"] as const;

function Bone({ part, name }: { part: Part; name: (typeof NAMES)[number] }) {
  return (
    <g data-bone transform={part.move}>
      <use href={`#hp-${name}`} />
      {name === "shoe" ? null : (
        <>
          <use href={`#hp-${name}-edge`} fill="url(#hp-lit)" opacity={part.upper} />
          <use href={`#hp-${name}-edge`} fill="url(#hp-dim)" opacity={r(1 - part.upper)} />
        </>
      )}
      {name === "hand" ? <use href="#hp-fingers" /> : null}
    </g>
  );
}

/** Order from the wall outwards: what is nearest to the wall is drawn first. */
const ORDER = [
  [2, 2],
  [3, 2],
  [0, 2],
  [1, 2],
  [2, 1],
  [3, 1],
  [0, 1],
  [1, 1],
  [2, 0],
  [3, 0],
  [0, 0],
  [1, 0],
] as const;

export function Figure({ pose }: { pose: Pose }) {
  const parts = pose.limbs.map((limb, i) => limbParts(limb, i < 2));
  const body = trunk(pose);
  return (
    <>
      {ORDER.map(([limb, piece]) => (
        <Bone
          key={`${limb}-${piece}`}
          part={parts[limb][piece]}
          name={NAMES[(limb < 2 ? 0 : 3) + piece]}
        />
      ))}
      <g data-trunk transform={body.neck}>
        <use href="#hp-neck" />
      </g>
      <g data-trunk transform={body.pelvis}>
        <use href="#hp-pelvis" />
      </g>
      <g data-trunk transform={body.waist}>
        <use href="#hp-waist" />
      </g>
      <g data-trunk transform={body.chest}>
        <use href="#hp-chest" />
      </g>
      <g data-trunk transform={body.head}>
        <use href="#hp-head" />
      </g>
      <g data-trunk transform={body.pelvis}>
        <use href="#hp-bag" />
      </g>
    </>
  );
}

/** Moves a drawn figure without going through React. */
export function paintFigure(root: SVGGElement, pose: Pose) {
  const bones = root.querySelectorAll<SVGGElement>("[data-bone]");
  const parts = pose.limbs.map((limb, i) => limbParts(limb, i < 2));
  ORDER.forEach(([limb, piece], i) => {
    const part = parts[limb][piece];
    bones[i].setAttribute("transform", part.move);
    if (piece === 2 && limb > 1) return;
    bones[i].children[1].setAttribute("opacity", String(part.upper));
    bones[i].children[2].setAttribute("opacity", String(r(1 - part.upper)));
  });
  const body = trunk(pose);
  const order = [body.neck, body.pelvis, body.waist, body.chest, body.head, body.pelvis];
  root.querySelectorAll<SVGGElement>("[data-trunk]").forEach((g, i) => {
    g.setAttribute("transform", order[i]);
  });
}

const OUTLINES = {
  upper:
    "M-3-10C10-14 34-14 46-10C54-8 60-8 62-6L62 6C60 8 54 8 46 10C34 14 10 14-3 10C-9 6-9-6-3-10Z",
  fore: "M-3-8C6-12 22-12 34-9C46-6 52-6 60-5L60 5C52 6 46 6 34 9C22 12 6 12-3 8C-8 5-8-5-3-8Z",
  hand: "M-3-6C4-9 9-11 15-10C22-10 27-7 27-1C27 5 24 9 17 9C10 10 3 8-3 6Z",
  thigh:
    "M-6-13C12-19 38-18 56-13C68-10 76-10 80-8L80 8C76 10 68 10 56 13C38 18 12 19-6 13C-13 8-13-8-6-13Z",
  shin: "M-4-10C8-15 26-15 42-11C56-8 66-6 76-6L76 6C66 6 56 8 42 11C26 15 8 15-4 10C-10 6-10-6-4-10Z",
} as const;

/** Every piece of the figure once; each figure on the page points here. */
export function FigureParts() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="hp-lit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3dc" stopOpacity=".5" />
          <stop offset=".22" stopColor="#fff3dc" stopOpacity=".62" />
          <stop offset=".48" stopColor="#fff3dc" stopOpacity="0" />
          <stop offset=".56" stopColor="#5b2c0c" stopOpacity="0" />
          <stop offset=".88" stopColor="#5b2c0c" stopOpacity=".55" />
          <stop offset="1" stopColor="#5b2c0c" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id="hp-dim" href="#hp-lit" y1="1" y2="0" x1="0" x2="0" />
        <radialGradient id="hp-ball" cx=".34" cy=".26" r=".8">
          <stop offset="0" stopColor="#f6dcb0" />
          <stop offset=".45" stopColor="#d9a566" />
          <stop offset="1" stopColor="#8a5527" />
        </radialGradient>
        <radialGradient id="hp-round" cx=".3" cy=".16" r="1">
          <stop offset="0" stopColor="#fae3ba" />
          <stop offset=".4" stopColor="#e2b276" />
          <stop offset=".78" stopColor="#bb8145" />
          <stop offset="1" stopColor="#8d5828" />
        </radialGradient>
        <linearGradient id="hp-leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d5d72" />
          <stop offset=".5" stopColor="#2b3747" />
          <stop offset="1" stopColor="#1a2330" />
        </linearGradient>
        {Object.entries(OUTLINES).map(([name, d]) => (
          <path key={name} id={`hp-${name}-edge`} d={d} />
        ))}
        <g id="hp-upper">
          <circle r="11.5" fill="url(#hp-ball)" />
          <path d={OUTLINES.upper} fill="#d6a262" />
          <path
            d="M4-3C20-7 40-5 56-2M8 4C24 6 40 5 54 3"
            stroke="#a86d35"
            strokeOpacity=".4"
            fill="none"
          />
        </g>
        <g id="hp-fore">
          <circle r="9" fill="url(#hp-ball)" />
          <path d={OUTLINES.fore} fill="#d6a262" />
          <path d="M4 2C20-3 36 1 54 0" stroke="#a86d35" strokeOpacity=".4" fill="none" />
          <circle cx="58" r="5.5" fill="url(#hp-ball)" />
        </g>
        <g id="hp-hand">
          <path d={OUTLINES.hand} fill="#e3b67c" />
        </g>
        <path
          id="hp-fingers"
          d="M15-5.4H25.6M14-.6H26.6M15 4.2H25.4"
          stroke="#8a5527"
          strokeOpacity=".7"
          strokeLinecap="round"
          fill="none"
        />
        <g id="hp-thigh">
          <circle r="14" fill="url(#hp-ball)" />
          <path d={OUTLINES.thigh} fill="#d6a262" />
          <path
            d="M6-5C28-9 54-6 74-3M8 6C30 9 52 7 72 4"
            stroke="#a86d35"
            strokeOpacity=".4"
            fill="none"
          />
        </g>
        <g id="hp-shin">
          <circle r="11" fill="url(#hp-ball)" />
          <path d={OUTLINES.shin} fill="#d6a262" />
          <path d="M6 2C26-4 48 1 70 0" stroke="#a86d35" strokeOpacity=".4" fill="none" />
        </g>
        <g id="hp-shoe">
          <path
            d="M-10-9C-4-13 5-11 12-9C20-7 31-6 31 1C31 8 20 9 10 10C0 12-7 11-10 8C-13 4-13-5-10-9Z"
            fill="url(#hp-leather)"
          />
          <path
            d="M-10-9C-7-11-4-11.5-1-11.3C1-4 1 4-1 10.7C-5 11-8 10-10 8C-13 4-13-5-10-9Z"
            fill="var(--figure-heel)"
          />
          <path
            d="M14-6.5C20-5 27-4.5 28.5-.5"
            stroke="#7f90a6"
            strokeOpacity=".7"
            fill="none"
            strokeLinecap="round"
          />
        </g>
        <g id="hp-neck">
          <path d="M-8 14C-9 4-8-6-6-12H6C8-6 9 4 8 14Z" fill="#c18a4c" />
        </g>
        <g id="hp-pelvis">
          <path
            d="M-19-24C-9-28 9-28 19-24C27-14 30 2 26 13C17 23-17 23-26 13C-30 2-27-14-19-24Z"
            fill="url(#hp-round)"
          />
          <path
            d="M0 2V20"
            stroke="#7d4c20"
            strokeOpacity=".6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
        <g id="hp-waist">
          <ellipse rx="17" ry="14" fill="url(#hp-ball)" />
        </g>
        <g id="hp-chest">
          <path
            d="M-29-23C-17-29 17-29 29-23C40-18 40-2 35 14C31 31 26 42 18 48C8 53-8 53-18 48C-26 42-31 31-35 14C-40-2-40-18-29-23Z"
            fill="url(#hp-round)"
          />
          <path
            d="M0-20C-1.5 0-1.5 24 0 44"
            stroke="#7d4c20"
            strokeOpacity=".5"
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M-27-10C-22 8-18 24-11 42M-19-19C-14 2-11 20-6 45M20-20C15 2 12 20 7 45M28-8C24 8 19 26 12 42"
            stroke="#9c6430"
            strokeOpacity=".32"
            fill="none"
          />
        </g>
        <g id="hp-head">
          <path
            d="M0-28C14-28 20-16 19-3C18 12 10 24 0 24C-10 24-18 12-19-3C-20-16-14-28 0-28Z"
            fill="url(#hp-round)"
          />
          <path
            d="M-11-19C-15-4-10 12-4 21M-4-25C-8-6-5 10 0 22M5-25C8-8 6 8 4 20M12-19C15-6 13 6 9 15"
            stroke="#9c6430"
            strokeOpacity=".34"
            fill="none"
          />
        </g>
        <g id="hp-bag">
          <path d="M-27-13C-14-6 14-6 27-13" stroke="#1f2a38" strokeWidth="3" fill="none" />
          <path d="M-11-10H11L10 13C10 19-10 19-10 13Z" fill="var(--figure-bag)" />
          <path d="M4-10H11L10 13C10 16 6 17.5 2 17.7Z" fill="#101826" fillOpacity=".22" />
          <ellipse cy="-10" rx="11.5" ry="4.2" fill="#1f2a38" />
          <ellipse cy="-9.6" rx="8.5" ry="2.5" fill="#f4f6f4" />
        </g>
      </defs>
    </svg>
  );
}
