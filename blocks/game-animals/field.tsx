import s from "./game-animals.module.css";

const tufts = [
  [90, 806],
  [402, 846],
  [1150, 800],
  [1322, 846],
  [1520, 790],
  [38, 700],
];

/** Three hills and a barn. The lamp in the barn comes on when everybody sleeps. */
export const Field = () => (
  <svg
    className={s.field}
    viewBox="0 0 1600 1000"
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <path className={s.far} d="M0 560c240-70 470-60 760 6s590 40 840-46v480H0z" />
    <path className={s.mid} d="M0 700c190-66 420-52 700 10s610 66 900-60v350H0z" />
    <g transform="translate(150 655)">
      <path className={s.barn} d="M0 116V52L52 8l52 44v64z" />
      <path className={s.roof} d="M-10 56 52 2l62 54" />
      <path className={s.window} d="M38 46h28v24H38z" />
      <path className={s.door} d="M32 116V84h40v32M32 84l40 32m0-32-40 32" />
    </g>
    <path className={s.near} d="M0 770c260 -40 480 40 800 26s560-70 800-20v224H0z" />
    {tufts.map(([x, y]) => (
      <path
        key={x}
        className={s.tuft}
        d={`M${x} ${y}q-3-14-11-19m11 19q0-17 3-25m-3 25q5-13 13-16`}
      />
    ))}
  </svg>
);
