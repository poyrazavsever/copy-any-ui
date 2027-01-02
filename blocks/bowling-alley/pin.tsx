/** The one pin every drawing on this page uses: 15 high, standing on 0, in inches. */
export function PinShapes() {
  return (
    <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}>
      <defs>
        <g id="pinfold-pin">
          <path
            fill="#fff"
            d="M-1.15 0C-1.5-1.5-2.45-3-2.45-4.7C-2.45-7.2-1-8.2-.97-10C-.97-11.4-1.35-12.2-1.35-13.4C-1.35-14.5-.75-15 0-15C.75-15 1.35-14.5 1.35-13.4C1.35-12.2.97-11.4.97-10C1-8.2 2.45-7.2 2.45-4.7C2.45-3 1.5-1.5 1.15 0Z"
          />
          <path
            fill="#bfdcd2"
            d="M0-15C.75-15 1.35-14.5 1.35-13.4C1.35-12.2.97-11.4.97-10C1-8.2 2.45-7.2 2.45-4.7C2.45-3 1.5-1.5 1.15 0H.2C.9-1.5 1.5-3 1.45-4.7C1.35-7.2.4-8.2.38-10C.38-11.4.8-12.2.75-13.4C.7-14.4.4-14.9 0-15Z"
          />
          <path
            fill="#cf1f3c"
            d="M-1.06-9.1Q0-8.75 1.06-9.1L.98-9.75Q0-9.4-.98-9.75ZM-.97-10.35Q0-10 .97-10.35L1.02-11Q0-10.65-1.02-11Z"
          />
        </g>
      </defs>
    </svg>
  );
}
