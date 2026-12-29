/** One car from above, nose up, 60 by 120. Its paint is currentColor. */
export function CarSymbol() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <symbol id="ds-car" viewBox="0 0 60 120">
        <path d="M1 41h8v7H4a3 3 0 0 1-3-3zM59 41h-8v7h5a3 3 0 0 0 3-3z" fill="#20262d" />
        <path
          d="M14 6Q30 0 46 6Q55 10 55 26V98Q55 113 46 116Q30 119 14 116Q5 113 5 98V26Q5 10 14 6Z"
          fill="currentColor"
        />
        <path d="M49 8Q55 13 55 26V98Q55 113 46 116Q50 108 50 98V26Q50 14 46 6Z" opacity=".16" />
        <path d="M10 43Q30 33 50 43L45 57Q30 52 15 57Z" fill="#20262d" />
        <path d="M14 93Q30 97 46 93L49 103Q30 108 11 103Z" fill="#20262d" />
        <path d="M9 48L13 60V88L9 98ZM51 48L47 60V88L51 98Z" fill="#20262d" />
        <path
          d="M9 14Q12 8 20 7L18 11Q13 12 10 18ZM51 14Q48 8 40 7L42 11Q47 12 50 18Z"
          fill="#fff"
        />
        <path
          d="M9 107Q11 112 18 114V111Q13 110 11 105ZM51 107Q49 112 42 114V111Q47 110 49 105Z"
          fill="#b3261e"
        />
      </symbol>
    </svg>
  );
}
