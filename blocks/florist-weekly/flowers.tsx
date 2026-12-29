import type { Flower } from "./bunch";

const around = (count: number, from = 0) =>
  Array.from({ length: count }, (_, i) => from + (360 / count) * i);

/** Small florets spread evenly over the front of a ball. */
const globe = Array.from({ length: 46 }, (_, i) => {
  const z = 1 - (i + 0.5) / 46;
  const r = Math.sqrt(1 - z * z) * 45;
  const a = i * 2.39996;
  return { x: (r * Math.cos(a)).toFixed(1), y: (r * Math.sin(a)).toFixed(1), id: i };
});

const spire = [
  [-15, -6, 20],
  [16, -16, 20],
  [-13, -36, 19],
  [15, -48, 18],
  [-11, -66, 17],
  [12, -78, 15],
  [-7, -94, 13],
  [8, -106, 11],
  [-2, -120, 9],
];

/** The six flowers, drawn once. Light comes from the left. Colours are read where they are used. */
export function FlowerDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <g id="fw-tulip">
          <path
            d="M0 4C-32 4-43-26-39-56-37-76-31-92-23-101-8-88 2-66 2-40Z"
            fill="color-mix(in srgb, var(--tulip), var(--tulip-2))"
          />
          <path
            d="M0 4C32 4 43-26 39-56 37-76 31-92 23-101 8-88-2-66-2-40Z"
            fill="var(--tulip-2)"
          />
          <path
            d="M0 5C-26 5-31-24-26-49-21-70-10-86 0-94 10-86 21-70 26-49 31-24 26 5 0 5Z"
            fill="var(--tulip)"
          />
        </g>
        <g id="fw-ranunculus">
          {around(6, 20).map((a) => (
            <circle key={a} r="29" cy="-27" transform={`rotate(${a})`} fill="var(--ran-2)" />
          ))}
          <circle r="45" cx="-3" cy="-3" fill="var(--ran)" />
          <circle r="37" cx="3" cy="1" fill="var(--ran-2)" />
          <circle r="33" cx="-1" cy="-3" fill="var(--ran)" />
          <circle r="25" cx="3" cy="1" fill="var(--ran-2)" />
          <circle r="21" cx="0" cy="-2" fill="var(--ran)" />
          <circle r="13" cx="2" cy="0" fill="var(--ran-2)" />
          <circle r="8" cx="0" cy="-1" fill="#7d9a3c" />
        </g>
        <g id="fw-anemone">
          {[...around(3, 60), ...around(3)].map((a, i) => (
            <path
              key={a}
              d="M0 0C-34-10-40-44-19-59-7-66 7-66 19-59 40-44 34-10 0 0Z"
              transform={`rotate(${a})`}
              fill={i < 3 ? "var(--ane-2)" : "var(--ane)"}
            />
          ))}
          <circle
            r="21"
            fill="none"
            stroke="var(--ane-core)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="0.1 9.3"
          />
          <circle r="12" fill="var(--ane-core)" />
        </g>
        <g id="fw-allium">
          <circle r="43" fill="var(--all-2)" />
          {globe.map((f) => (
            <circle key={f.id} cx={f.x} cy={f.y} r="4.6" fill="var(--all)" />
          ))}
        </g>
        <g id="fw-stock">
          <circle cy="-130" r="5" fill="#2f7a4b" />
          {spire.map(([x, y, r]) => (
            <g key={y} transform={`translate(${x} ${y})`}>
              <circle r={r} fill="var(--sto-2)" />
              <circle
                r={(r * 0.84).toFixed(1)}
                cx={(-r * 0.12).toFixed(1)}
                cy={(-r * 0.12).toFixed(1)}
                fill="var(--sto)"
              />
              <circle r={(r * 0.2).toFixed(1)} fill="var(--sto-2)" />
            </g>
          ))}
        </g>
        <g id="fw-daisy">
          {around(13).map((a) => (
            <rect
              key={a}
              x="-8.5"
              y="-56"
              width="17"
              height="48"
              rx="8.5"
              transform={`rotate(${a.toFixed(2)})`}
              fill="var(--dai)"
              stroke="var(--dai-2)"
              strokeWidth="1.5"
            />
          ))}
          <circle r="17" fill="#e39a10" />
          <circle r="14.5" cx="-1.5" cy="-1.5" fill="#ffc52e" />
        </g>
        <path id="fw-leaf" d="M0 26C6-20 34-64 74-92 78-44 52 4 0 26Z" fill="#2f7a4b" />
      </defs>
    </svg>
  );
}

export function Head({ flower }: { flower: Flower }) {
  return <use href={`#fw-${flower}`} />;
}
