import type { Letter } from "./letters";

/** Three vegetables in flat colour, light from the upper left. */
export function Drawing({ of, className }: { of: Letter["drawing"]; className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 120" aria-hidden="true">
      {of === "beans" && (
        <>
          <g transform="rotate(-24 60 60)">
            <path
              d="M14 46C14 24 34 12 58 14c26 2 44 16 44 34 0 14-10 20-20 18-9-2-14-6-24-6-11 0-14 8-25 7-12-1-19-9-19-21Z"
              fill="#0f5a40"
            />
            <path
              d="M25 42c2-12 15-19 32-18"
              fill="none"
              stroke="#8fc4a4"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <g transform="rotate(16 70 88)">
            <path
              d="M32 90c0-18 16-28 37-27 23 1 38 12 38 27 0 12-8 18-17 16-8-2-12-5-21-5-9 0-12 7-21 6-10-1-16-7-16-17Z"
              fill="#f4623f"
            />
            <path
              d="M42 86c2-9 13-14 27-13"
              fill="none"
              stroke="#ffc4b0"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </>
      )}
      {of === "onion" && (
        <>
          <path
            d="M60 4c2 14 7 21 21 28 20 10 31 24 31 42 0 23-22 38-52 38S8 97 8 74c0-18 11-32 31-42C53 25 58 18 60 4Z"
            fill="#f4623f"
          />
          <g fill="none" stroke="#fffdf9" strokeWidth="4.5">
            <path d="M60 28c4 9 11 13 20 18 13 7 19 16 19 28 0 16-16 26-39 26S21 90 21 74c0-12 6-21 19-28 9-5 16-9 20-18Z" />
            <path d="M60 47c3 6 8 9 14 12 8 4 12 9 12 16 0 9-10 14-26 14s-26-5-26-14c0-7 4-12 12-16 6-3 11-6 14-12Z" />
            <path d="M60 63c2 4 12 7 12 13 0 3-5 4-12 4s-12-1-12-4c0-6 10-9 12-13Z" />
          </g>
        </>
      )}
      {of === "pear" && (
        <>
          <path
            d="M62 30c-1-9 2-17 9-23"
            fill="none"
            stroke="#05291d"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M62 24c13 0 19 10 20 23 1 12 20 20 20 40 0 18-17 28-41 28S20 105 20 87c0-20 20-28 21-40 1-13 8-23 21-23Z"
            fill="#f4623f"
          />
          <path
            d="M34 86c0-11 12-17 16-27"
            fill="none"
            stroke="#ffc4b0"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
