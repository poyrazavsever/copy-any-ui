import { LIFTS, RUNS } from "./data";

/** The mountain itself, lit from the left: three planes of snow, a wood and a village. */

const RIDGE =
  "M0 760L64 634L96 574L148 446L190 396L222 332L300 246L338 236L385 212L446 236L520 158L556 138L592 98L640 62L694 126L722 138L765 190L830 166L862 138L900 128L956 204L990 232L1040 322L1090 356L1130 404L1200 438V760Z";

const SHADE = [
  "M640 62L694 126L722 138L765 190L742 262L786 330L752 420L792 520L700 470L716 372L668 300L690 214L652 150Z",
  "M385 212L446 236L470 262L452 330L496 420L430 392L412 306Z",
  "M900 128L956 204L990 232L1040 322L1090 356L1130 404L1200 438V640L1096 560L1040 470L972 420L984 330L936 262L944 196Z",
  "M300 246L338 236L322 290L270 352L286 420L226 372L262 318Z",
];

const ROCK = [
  "M640 62L694 126L722 138L706 152L684 142L662 112L648 108Z",
  "M900 128L956 204L990 232L972 236L936 198L918 160L904 156Z",
  "M765 190L830 166L812 186L786 204Z",
];

/** Trees on a loose grid below the tree line, kept clear of every run, lift and house. */
const TREES = (() => {
  const keep: [number, number][] = [];
  for (const points of [...RUNS.map((run) => run.points), ...LIFTS.map((l) => [l.from, l.to])]) {
    for (let i = 0; i < points.length - 1; i++) {
      const [x1, y1] = points[i] as [number, number];
      const [x2, y2] = points[i + 1] as [number, number];
      for (let n = 0; n <= 12; n++)
        keep.push([x1 + ((x2 - x1) * n) / 12, y1 + ((y2 - y1) * n) / 12]);
    }
  }
  const trees: { x: number; y: number; size: number }[] = [];
  let seed = 7;
  const next = () => {
    seed = (seed * 1103 + 377) % 4096;
    return seed / 4096;
  };
  for (let y = 420; y < 760; y += 20) {
    for (let x = 60; x < 1200; x += 27) {
      const tx = Math.round(x + next() * 20);
      const ty = Math.round(y + next() * 12);
      const size = Math.round((0.75 + (y - 420) / 700 + next() * 0.25) * 100) / 100;
      const chance = next();
      const village = tx > 470 && tx < 920 && ty > 616;
      const offEdge = tx < 300 && ty < 760 - (tx - 60) * 1.25;
      const wood = tx > 560 && tx < 1000 ? 0.62 : 0.4;
      if (village || offEdge || chance > wood) continue;
      if (keep.some(([kx, ky]) => Math.abs(kx - tx) < 21 && ky - ty < 16 && ty - ky < 34)) continue;
      trees.push({ x: tx, y: ty, size });
    }
  }
  return trees;
})();

const HOUSES = [
  [508, 668, 1],
  [546, 690, 1.25],
  [578, 662, 0.9],
  [662, 676, 1.1],
  [702, 696, 1.3],
  [742, 674, 1],
] as const;

export function Scenery() {
  return (
    <g>
      <defs>
        <g id="ski-tree">
          <path d="M0-26L9-8H5L11 2H-11L-5-8H-9Z" fill="#1d4a72" />
          <path d="M0-26L-9-8H-5L-11 2H-4L-1-10Z" fill="#8fb4d3" />
          <path d="M-1.500 2h3v4h-3z" fill="#123556" />
        </g>
        <g id="ski-house">
          <path d="M-12-11L0-21L12-11V2H-12Z" fill="#123556" />
          <path d="M-16-9L0-24L16-9L13-6L0-18L-13-6Z" fill="#ffffff" stroke="#9dbcd8" />
          <path d="M-5-8h4v5h-4zM2-8h4v5H2z" fill="#ffd27a" />
        </g>
      </defs>
      <path d={RIDGE} fill="#f7fbff" />
      {SHADE.map((d) => (
        <path key={d} d={d} fill="#d6e5f3" />
      ))}
      {ROCK.map((d) => (
        <path key={d} d={d} fill="#6f93b5" />
      ))}
      {TREES.map((tree) => (
        <use
          key={`${tree.x}-${tree.y}`}
          href="#ski-tree"
          transform={`translate(${tree.x} ${tree.y}) scale(${tree.size})`}
        />
      ))}
      {HOUSES.map(([x, y, size]) => (
        <use key={x} href="#ski-house" transform={`translate(${x} ${y}) scale(${size})`} />
      ))}
    </g>
  );
}
