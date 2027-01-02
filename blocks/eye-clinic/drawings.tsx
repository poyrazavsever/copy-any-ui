import s from "./eye-clinic.module.css";

export function Glasses() {
  return (
    <svg className={s.art} viewBox="3 0 240 110" aria-hidden="true">
      <g className={s.pale}>
        <path d="M18 34h84v20a42 38 0 0 1-84 0z" />
        <path d="M138 34h84v20a42 38 0 0 1-84 0z" />
      </g>
      <g className={s.stroke}>
        <path d="M18 34h84v20a42 38 0 0 1-84 0z" />
        <path d="M138 34h84v20a42 38 0 0 1-84 0z" />
        <path d="M102 46q18-14 36 0M18 38H6M222 38h12" />
      </g>
    </svg>
  );
}

export function ContactLens() {
  return (
    <svg className={s.art} viewBox="52 0 240 110" aria-hidden="true">
      <g transform="rotate(-22 120 55)">
        <path className={s.pale} d="M58 46C70 84 94 96 120 96s50-12 62-50z" />
        <ellipse className={s.hollow} cx="120" cy="46" rx="62" ry="22" />
        <path className={s.stroke} d="M58 46C70 84 94 96 120 96s50-12 62-50" />
        <ellipse className={s.stroke} cx="120" cy="46" rx="62" ry="22" />
      </g>
    </svg>
  );
}

export function Eye() {
  return (
    <svg className={s.art} viewBox="27 0 240 110" aria-hidden="true">
      <path className={s.pale} d="M30 55Q120-36 210 55 120 146 30 55z" />
      <circle className={s.solid} cx="120" cy="55" r="17" />
      <circle className={s.stroke} cx="120" cy="55" r="36" />
      <path className={s.stroke} d="M30 55Q120-36 210 55 120 146 30 55z" />
    </svg>
  );
}

/** Five shapes a three-year-old can name, smaller and smaller, on one line. */
export function PictureChart() {
  return (
    <svg
      className={s.chart}
      viewBox="0 0 640 170"
      role="img"
      aria-label="A picture chart: a house, a boat, a tree, a cup and a star, each smaller than the last"
    >
      <path d="M0 76 80 6l80 70h-16v94h-46v-52H62v52H16V76z" />
      <path d="M207 128h128l-22 42h-84zM264 46v72h-52zM274 62v56h42z" />
      <path d="M433 34l24 40h-11l20 34h-12l21 36h-34v26h-16v-26h-34l21-36h-12l20-34h-11z" />
      <path d="M508 116h42v8h8a14 14 0 0 1 0 28h-9q-3 18-14 18h-12q-15 0-15-20zM550 133v10h6a5 5 0 0 0 0-10z" />
      <path d="m620 136 5.300 11.700 12.700 1.400-9.500 8.600 2.700 12.500-11.200-6.400-11.200 6.400 2.700-12.500-9.500-8.600 12.700-1.400z" />
    </svg>
  );
}
