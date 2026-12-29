import s from "./tailor-alterations.module.css";

const r = (n: number) => Math.round(n * 10) / 10;
const JOIN = 430;
/** Half the opening of the zip at a height: closed below the slider, a wide curve above it. */
const gap = (y: number) => (y > JOIN ? 0 : 150 * ((JOIN - y) / JOIN) ** 1.7);
const TEETH = Array.from({ length: 41 }, (_, i) => 10 + i * 18);
const EDGE = Array.from({ length: 22 }, (_, i) => i * 20);

export function Zip() {
  const left = EDGE.map((y) => `${r(200 - gap(y))} ${y}`).join("L");
  const right = EDGE.map((y) => `${r(200 + gap(y))} ${y}`);
  const up = [...right].reverse().join("L");
  return (
    <svg className={s.zip} viewBox="0 0 400 760" aria-hidden="true">
      <path className={s.lining} d={`M${left}L200 ${JOIN}L${up}Z`} />
      <path className={s.tape} d={`M0 0L${left}L200 ${JOIN}V760H140V450C140 270 90 150 0 60Z`} />
      <path
        className={s.tape}
        d={`M400 0L${right.join("L")}L200 ${JOIN}V760H260V450C260 270 310 150 400 60Z`}
      />
      <g className={s.teeth}>
        {TEETH.map((y) => {
          const lean = (Math.atan((gap(y - 5) - gap(y + 5)) / 10) * 180) / Math.PI;
          return (
            <g key={y}>
              <rect
                x="-13"
                y="-4.5"
                width="19"
                height="9"
                rx="2"
                transform={`translate(${r(200 - gap(y))} ${y}) rotate(${r(lean)})`}
              />
              <rect
                x="-6"
                y="-4.5"
                width="19"
                height="9"
                rx="2"
                transform={`translate(${r(200 + gap(y + 9))} ${y + 9}) rotate(${r(-lean)})`}
              />
            </g>
          );
        })}
      </g>
      <path className={s.slider} d="M166 398Q200 420 234 398L226 474H174Z" />
      <rect className={s.slider} x="184" y="440" width="32" height="104" rx="6" />
      <rect className={s.tape} x="193" y="506" width="14" height="26" rx="4" />
    </svg>
  );
}
