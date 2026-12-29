import type { FruitKey } from "./juice";

/** Ten halves, cut face to the front, drawn flat on a 100 by 100 sheet and reused with <use>. */

const n = (v: number) => Math.round(v * 100) / 100;

/** One rounded segment of a citrus half, pointing up from the middle. */
function segments(count: number, inner: number, outer: number) {
  const half = Math.PI / count;
  const x = n(Math.sin(half) * outer * 0.8);
  const y = n(-Math.cos(half) * outer * 0.88);
  const d = `M0 ${-inner}L${x} ${y}Q${n(x * 0.86)} ${-outer} 0 ${-outer}Q${n(-x * 0.86)} ${-outer} ${-x} ${y}Z`;
  return Array.from({ length: count }, (_, i) => n((360 / count) * i)).map((turn) => (
    <path key={turn} d={d} transform={`rotate(${turn})`} />
  ));
}

const around = (count: number, from = 0) =>
  Array.from({ length: count }, (_, i) => n(from + (360 / count) * i));

export function FruitSheet() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="fj-orange" viewBox="0 0 100 100">
        <circle cx="50" cy="52" r="46" fill="#f07a0a" />
        <circle cx="50" cy="52" r="41" fill="#ffe6b8" />
        <g transform="translate(50 52)" fill="#ff9a1a" stroke="#ff9a1a" strokeLinejoin="round">
          {segments(10, 7, 38)}
        </g>
      </symbol>

      <symbol id="fj-lemon" viewBox="0 0 100 100">
        <path
          d="M2 56C5 50 9 49 13 43C21 29 34 22 50 22S79 29 87 43C91 49 95 50 98 56C95 62 91 63 87 69C79 83 66 90 50 90S21 83 13 69C9 63 5 62 2 56Z"
          fill="#f5c400"
        />
        <ellipse cx="50" cy="56" rx="36" ry="29" fill="#fff6c4" />
        <g
          transform="translate(50 56) scale(.9 .71)"
          fill="#ffe13d"
          stroke="#ffe13d"
          strokeLinejoin="round"
        >
          {segments(8, 7, 37)}
        </g>
      </symbol>

      <symbol id="fj-pineapple" viewBox="0 0 100 100">
        <g fill="#2f8f4a">
          <path d="M50 34C42 24 42 10 50 0C58 10 58 24 50 34Z" />
          <path d="M48 35C36 30 30 20 31 7C42 12 49 22 50 34Z" />
          <path d="M52 35C64 30 70 20 69 7C58 12 51 22 50 34Z" />
          <path d="M46 37C35 38 25 32 20 22C32 21 42 26 48 35Z" />
          <path d="M54 37C65 38 75 32 80 22C68 21 58 26 52 35Z" />
        </g>
        <rect x="21" y="33" width="58" height="65" rx="27" fill="#c9821b" />
        <rect x="26" y="38" width="48" height="55" rx="22" fill="#ffd23f" />
        <rect x="44" y="42" width="12" height="47" rx="6" fill="#fff0ae" />
        <g stroke="#eeb21f" strokeWidth="2.4" strokeLinecap="round">
          <path d="M39 50L31 46M39 60L29 56M39 70L29 67M39 80L32 78M61 50L69 46M61 60L71 56M61 70L71 67M61 80L68 78" />
        </g>
      </symbol>

      <symbol id="fj-carrot" viewBox="0 0 100 100">
        <g fill="none" stroke="#2f8f4a" strokeWidth="5" strokeLinecap="round">
          <path d="M50 24C50 16 50 10 50 3M48 24C44 17 39 13 33 9M52 24C56 17 61 13 67 9" />
        </g>
        <path
          d="M50 20C62 18 71 24 70 35C68 58 60 82 52 97Q50 100 48 97C40 82 32 58 30 35C29 24 38 18 50 20Z"
          fill="#f26a0f"
        />
        <path
          d="M50 27C58 26 63 30 62 37C60 56 56 72 50 86C44 72 40 56 38 37C37 30 42 26 50 27Z"
          fill="#ffa14a"
        />
        <path
          d="M50 34C53 34 55 36 54.500 40C54 54 52 64 50 73C48 64 46 54 45.500 40C45 36 47 34 50 34Z"
          fill="#ffc887"
        />
      </symbol>

      <symbol id="fj-watermelon" viewBox="0 0 100 100">
        <path d="M0 42H100A50 50 0 0 1 0 42Z" fill="#1f7a45" />
        <path d="M6 42H94A44 44 0 0 1 6 42Z" fill="#dff2c0" />
        <path d="M11 42H89A39 39 0 0 1 11 42Z" fill="#ff5560" />
        <g fill="#4a1420">
          <ellipse cx="28" cy="53" rx="2.300" ry="3.600" transform="rotate(24 28 53)" />
          <ellipse cx="43" cy="56" rx="2.300" ry="3.600" transform="rotate(8 43 56)" />
          <ellipse cx="58" cy="56" rx="2.300" ry="3.600" transform="rotate(-8 58 56)" />
          <ellipse cx="73" cy="53" rx="2.300" ry="3.600" transform="rotate(-24 73 53)" />
          <ellipse cx="38" cy="68" rx="2.300" ry="3.600" transform="rotate(14 38 68)" />
          <ellipse cx="63" cy="68" rx="2.300" ry="3.600" transform="rotate(-14 63 68)" />
        </g>
      </symbol>

      <symbol id="fj-strawberry" viewBox="0 0 100 100">
        <path
          d="M50 24C62 16 88 20 88 42C88 64 66 88 50 98C34 88 12 64 12 42C12 20 38 16 50 24Z"
          fill="#e0213c"
        />
        <path
          d="M50 34C60 27 78 30 78 45C78 60 62 77 50 86C38 77 22 60 22 45C22 30 40 27 50 34Z"
          fill="#ff7a83"
        />
        <path
          d="M50 42C57 38 65 41 64 49C63 58 56 67 50 73C44 67 37 58 36 49C35 41 43 38 50 42Z"
          fill="#fff0ec"
        />
        <path
          d="M50 29C42 33 33 32 26 25C32 21 37 19 43 20C41 15 43 9 47 5H53C57 9 59 15 57 20C63 19 68 21 74 25C67 32 58 33 50 29Z"
          fill="#2f8f4a"
        />
      </symbol>

      <symbol id="fj-beetroot" viewBox="0 0 100 100">
        <g fill="none" stroke="#c2185b" strokeWidth="6" strokeLinecap="round">
          <path d="M50 24V4M46 24C44 16 40 10 34 6M54 24C56 16 60 10 66 6" />
        </g>
        <path
          d="M50 18C76 18 90 32 90 50C90 70 70 79 58 84C53 87 52 93 50 100C48 93 47 87 42 84C30 79 10 70 10 50C10 32 24 18 50 18Z"
          fill="#6d0a37"
        />
        <ellipse cx="50" cy="50" rx="34" ry="27" fill="#b3155a" />
        <ellipse cx="50" cy="50" rx="27" ry="21" fill="#e0588f" />
        <ellipse cx="50" cy="50" rx="22" ry="17" fill="#b3155a" />
        <ellipse cx="50" cy="50" rx="14" ry="10.500" fill="#e0588f" />
        <ellipse cx="50" cy="50" rx="9.500" ry="7" fill="#b3155a" />
      </symbol>

      <symbol id="fj-apple" viewBox="0 0 100 100">
        <path
          d="M50 26C49 17 51 10 56 4"
          fill="none"
          stroke="#6b4423"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M56 17C62 6 73 3 84 6C80 17 69 22 56 17Z" fill="#2f8f4a" />
        <path
          d="M50 27C60 18 92 18 92 50C92 76 74 98 61 98C56 98 54 95 50 95S44 98 39 98C26 98 8 76 8 50C8 18 40 18 50 27Z"
          fill="#7fb927"
        />
        <path
          d="M50 34C59 26 86 25 86 51C86 73 71 92 61 92C56 92 54 89 50 89S44 92 39 92C29 92 14 73 14 51C14 25 41 26 50 34Z"
          fill="#fbf7d4"
        />
        <path
          d="M50 42C62 42 68 51 68 60C68 70 59 77 50 79C41 77 32 70 32 60C32 51 38 42 50 42Z"
          fill="none"
          stroke="#d5dc8a"
          strokeWidth="3"
        />
        <path
          d="M43 53C47 57 47 65 44 69C39 66 38 58 43 53ZM57 53C53 57 53 65 56 69C61 66 62 58 57 53Z"
          fill="#6b4423"
        />
      </symbol>

      <symbol id="fj-kiwi" viewBox="0 0 100 100">
        <ellipse cx="50" cy="56" rx="47" ry="41" fill="#7d5a2c" />
        <ellipse cx="50" cy="56" rx="43" ry="37" fill="#8ac62e" />
        <g transform="translate(50 56) scale(1 .86)">
          <g stroke="#b7e060" strokeWidth="3" strokeLinecap="round">
            {around(18, 10).map((turn) => (
              <path key={turn} d="M0 -17V-34" transform={`rotate(${turn})`} />
            ))}
          </g>
          <circle r="15" fill="#f4f6cf" />
          <g fill="#2a2016">
            {around(18).map((turn) => (
              <ellipse key={turn} cy="-22" rx="1.700" ry="3.400" transform={`rotate(${turn})`} />
            ))}
          </g>
        </g>
      </symbol>

      <symbol id="fj-cucumber" viewBox="0 0 100 100">
        <g transform="rotate(38 50 52)">
          <rect x="29" y="-2" width="42" height="108" rx="21" fill="#2c7d3f" />
          <rect x="34" y="3" width="32" height="98" rx="16" fill="#d9f0a8" />
          <rect x="42" y="13" width="16" height="78" rx="8" fill="#b4dc78" />
          <g fill="#f3fbd8">
            {[22, 34, 46, 58, 70, 82].map((y) => (
              <g key={y}>
                <ellipse cx="46.500" cy={y} rx="1.900" ry="4" />
                <ellipse cx="53.500" cy={y} rx="1.900" ry="4" />
              </g>
            ))}
          </g>
        </g>
      </symbol>

      <symbol id="fj-bottle" viewBox="0 0 60 172">
        <rect x="19" y="0" width="22" height="13" rx="3" fill="var(--bottle-line)" />
        <path
          d="M22 16H38V36C38 48 56 52 56 72V156Q56 170 42 170H18Q4 170 4 156V72C4 52 22 48 22 36Z"
          fill="var(--bottle)"
          stroke="var(--bottle-line)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M13 78V150"
          stroke="#fff"
          strokeOpacity=".4"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </symbol>
    </svg>
  );
}

export function FruitHalf({ name, className }: { name: FruitKey; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <use href={`#fj-${name}`} />
    </svg>
  );
}
