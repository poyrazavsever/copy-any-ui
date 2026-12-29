import s from "./locksmith.module.css";

/** Our van from the side. Flat shapes and one weight for every seam. */
export function Van() {
  return (
    <svg
      className={s.van}
      viewBox="14 0 832 370"
      role="img"
      aria-label="A yellow van with a large number seven on its side"
    >
      <path
        className={s.vanBody}
        d="M20 316V66Q20 36 50 36H560Q596 36 620 62L704 156L800 180Q838 190 840 226V316Z"
      />
      <path className={s.vanDark} d="M582 74Q596 76 606 87L672 160H556V74Z" />
      <path className={s.vanDark} d="M14 298H846V318Q846 326 838 326H22Q14 326 14 318V298Z" />
      <path className={s.vanLight} d="M838 214H812Q800 214 800 226V232H840Q840 222 838 214Z" />
      <path className={s.vanSeam} d="M536 60V298M694 176V298M556 190H584" />
      {[166, 704].map((x) => (
        <g key={x}>
          <path className={s.vanDark} d={`M${x - 68} 326V316A68 68 0 0 1 ${x + 68} 316V326Z`} />
          <circle className={s.vanTyre} cx={x} cy={316} r={54} />
          <circle className={s.vanLight} cx={x} cy={316} r={30} />
          <circle className={s.vanDark} cx={x} cy={316} r={9} />
        </g>
      ))}
      <text className={s.vanName} x={56} y={196}>
        Pinwell
      </text>
      <text className={s.vanSeven} x={418} y={222}>
        7
      </text>
    </svg>
  );
}
