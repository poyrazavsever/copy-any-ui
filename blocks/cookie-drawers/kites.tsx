import s from "./cookie-drawers.module.css";

/** Three kites on long strings, all straight lines and one loose tail each. */
export function Kites() {
  return (
    <svg
      className={s.kites}
      viewBox="0 0 900 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g className={s.strings}>
        <path d="M452 318C430 520 300 720 60 930" />
        <path d="M724 566C690 700 560 830 420 930" />
        <path d="M168 196C160 420 90 640-30 800" />
      </g>
      <g transform="translate(452 318) rotate(17)">
        <path className={s.k1} d="M0-262-172-84H0Z" />
        <path className={s.k2} d="M0-262 172-84H0Z" />
        <path className={s.k3} d="M-172-84 0 176V-84Z" />
        <path className={s.k4} d="M172-84 0 176V-84Z" />
        <path className={s.tail} d="M0 176C34 236-46 272-8 334S66 420 20 492" />
        <path className={s.k2} d="m-30 236 34 14-30 24zM4 250l34-14-8 34z" />
        <path className={s.k1} d="m-46 330 38 4-24 28zM-8 334l36-20 0 36z" />
        <path className={s.k2} d="m-2 414 36 8-26 26zM34 422l34-20 2 36z" />
      </g>
      <g transform="translate(724 566) rotate(-14)">
        <path className={s.k4} d="M-104-96H104L0 128Z" />
        <path className={s.k5} d="M-104-96H0V128Z" />
        <path className={s.tail} d="M0 128C-28 176 30 206 4 262" />
      </g>
      <g transform="translate(168 196) rotate(-22)">
        <path className={s.k3} d="M0-104-74-20 0 100 74-20Z" />
        <path className={s.k5} d="M0-104 74-20 0 100Z" />
        <path className={s.tail} d="M0 100C22 138-22 160 0 204" />
      </g>
    </svg>
  );
}
