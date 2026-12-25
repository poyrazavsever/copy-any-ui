import s from "./about-leaf.module.css";

const Pot = ({ fill, edge }: { fill: string; edge: string }) => (
  <>
    <path d="M118 318H222L212 396Q211 402 204 402H136Q129 402 128 396Z" fill={fill} />
    <path d="M118 318H222L219.500 337H120.500Z" fill={edge} />
  </>
);

/** Sword leaves, every one with a bright rim. */
export function Snake() {
  const leaves = [
    [150, 118, -13, 21],
    [190, 96, 12, 22],
    [136, 182, -25, 18],
    [208, 176, 25, 18],
    [170, 52, 0, 25],
    [158, 210, -6, 17],
    [186, 224, 8, 16],
  ];
  return (
    <svg className={s.plant} viewBox="0 0 340 404" aria-hidden="true">
      {leaves.map(([x, top, turn, w], i) => (
        <g key={`${x}${top}`} transform={`rotate(${turn} ${x} 330)`}>
          <path
            d={`M${x - w * 0.6} 330C${x - w * 1.3} ${top + 130} ${x - w} ${top + 50} ${x} ${top}C${x + w} ${top + 50} ${x + w * 1.3} ${top + 130} ${x + w * 0.6} 330Z`}
            fill="#c9cf83"
          />
          <path
            d={`M${x - w * 0.35} 330C${x - w} ${top + 135} ${x - w * 0.7} ${top + 60} ${x} ${top + 18}C${x + w * 0.7} ${top + 60} ${x + w} ${top + 135} ${x + w * 0.35} 330Z`}
            fill={i % 2 ? "#2f6b48" : "#24573b"}
          />
        </g>
      ))}
      <Pot fill="#d9744a" edge="#c4623a" />
    </svg>
  );
}

const lobed =
  "M0 0C-8-22-34-30-46-12-60 8-58 34-44 50L-20 44-42 62C-40 76-34 88-26 96L-10 80-20 104C-12 114-6 120 0 128 6 120 12 114 20 104L10 80 26 96C34 88 40 76 42 62L20 44 44 50C58 34 60 8 46-12 34-30 8-22 0 0Z";

export function Monstera() {
  const leaves: [number, number, number, number, string][] = [
    [104, 176, 62, 0.9, "#24573b"],
    [240, 168, -62, 0.92, "#2f6b48"],
    [132, 96, 128, 0.94, "#3d7d4c"],
    [214, 92, -132, 0.98, "#24573b"],
    [172, 172, 176, 1.02, "#2f6b48"],
    [226, 246, -48, 0.68, "#3d7d4c"],
  ];
  return (
    <svg className={s.plant} viewBox="0 0 340 404" aria-hidden="true">
      <g fill="none" stroke="#5b8a4e" strokeWidth="5" strokeLinecap="round">
        {leaves.map(([x, y]) => (
          <path key={x} d={`M170 330Q${170 + (x - 170) * 0.2} ${y + 60} ${x} ${y}`} />
        ))}
      </g>
      {leaves.map(([x, y, turn, size, fill]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
          <path d={lobed} fill={fill} />
          <path
            d="M0 0V118M0 22-30 12M0 22 30 12M0 50-34 58M0 50 34 58M0 78-18 92M0 78 18 92"
            fill="none"
            stroke="#a9c58a"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      ))}
      <Pot fill="#e8e0cc" edge="#d3c9b0" />
    </svg>
  );
}

export function Rubber() {
  const leaves: [number, number, number][] = [
    [258, -28, 78],
    [250, 208, 82],
    [212, -44, 96],
    [200, 218, 100],
    [160, -50, 104],
    [148, 226, 104],
    [108, -62, 100],
    [100, 240, 96],
    [72, -90, 74],
  ];
  return (
    <svg className={s.plant} viewBox="0 0 340 404" aria-hidden="true">
      <path d="M170 330V70" stroke="#6b4a36" strokeWidth="7" strokeLinecap="round" />
      {leaves.map(([y, turn, long], i) => (
        <g key={y} transform={`translate(170 ${y}) rotate(${turn})`}>
          <path
            d={`M0 0C${long * 0.15}-${long * 0.32} ${long * 0.7}-${long * 0.36} ${long} 0 ${long * 0.7} ${long * 0.36} ${long * 0.15} ${long * 0.32} 0 0Z`}
            fill={i % 3 === 1 ? "#4a3a35" : "#274a3a"}
          />
          <path
            d={`M0 0C${long * 0.15}-${long * 0.32} ${long * 0.7}-${long * 0.36} ${long} 0Z`}
            fill={i % 3 === 1 ? "#6a4d43" : "#38654c"}
          />
          <path d={`M0 0H${long * 0.96}`} stroke="#c98d72" strokeWidth="2.200" />
        </g>
      ))}
      <Pot fill="#2f4a40" edge="#233a32" />
    </svg>
  );
}
