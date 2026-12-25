import s from "./disk-stack.module.css";
import type { Release } from "./releases";

const BODY =
  "M11 0H289a11 11 0 0 1 11 11V272a8 8 0 0 1-2.3 5.7L277.7 297.7A8 8 0 0 1 272 300H11a11 11 0 0 1-11-11V11A11 11 0 0 1 11 0Z";
const PLATE =
  "M132 206H258a4 4 0 0 1 4 4V300H128V210a4 4 0 0 1 4-4ZM222 226V284a3 3 0 0 0 3 3H247a3 3 0 0 0 3-3V226a3 3 0 0 0-3-3H225a3 3 0 0 0-3 3Z";

/** Gradients shared by all six disks. They only lighten and darken, the colour comes from the skin. */
export function DiskDefs() {
  return (
    <svg className={s.defs} aria-hidden="true">
      <defs>
        <linearGradient id="ds-shade" x1="0" y1="0" x2="0.75" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.34" />
          <stop offset="0.42" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="ds-metal" x1="0" y1="0" x2="1" y2="0.24">
          <stop offset="0" stopColor="#8f9294" />
          <stop offset="0.2" stopColor="#e9eaea" />
          <stop offset="0.38" stopColor="#b4b7b9" />
          <stop offset="0.62" stopColor="#dcdedf" />
          <stop offset="0.82" stopColor="#a2a5a8" />
          <stop offset="1" stopColor="#c9cbcd" />
        </linearGradient>
        <linearGradient id="ds-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.1" />
          <stop offset="0.05" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="0.12" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="ds-media">
          <stop offset="0.2" stopColor="#5b4132" />
          <stop offset="0.6" stopColor="#35241b" />
          <stop offset="1" stopColor="#1f1510" />
        </radialGradient>
        <linearGradient id="ds-gleam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0.2" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.42" stopColor="#ffe9d2" stopOpacity="0.38" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.86" stopColor="#ffe9d2" stopOpacity="0.2" />
          <stop offset="0.95" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** A small print along the bottom of each label, one idea per release. */
function Print({ skin }: { skin: Release["skin"] }) {
  switch (skin) {
    case "rose":
      return (
        <g fill="currentColor">
          {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <circle key={i} cx={50 + i * 20} cy={i % 2 ? 152 : 134} r={2.5 + (i % 4) * 1.6} />
          ))}
        </g>
      );
    case "pine":
      return (
        <path
          d="M46 130H254M46 139H226M46 148H190M46 157H140"
          stroke="currentColor"
          strokeWidth="4"
        />
      );
    case "cobalt":
      return (
        <path
          d="M46 158a26 26 0 0 1 52 0M98 158a26 26 0 0 1 52 0M150 158a26 26 0 0 1 52 0M202 158a26 26 0 0 1 52 0M59 158a13 13 0 0 1 26 0M111 158a13 13 0 0 1 26 0M163 158a13 13 0 0 1 26 0M215 158a13 13 0 0 1 26 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
      );
    case "butter":
      return (
        <path
          d="M46 128H94V158H46ZM99 128H147V158H99ZM153 128H201V158H153ZM206 128H254V158H206Z"
          fill="currentColor"
        />
      );
    case "tomato":
      return (
        <path
          d="M46 126V160M56 128V158M66 130V156M76 132V154M86 133.5V152.5M96 135V151M106 136V150M116 137V149M126 138V148M136 138.5V147.5M146 139V147M156 139.5V146.5M166 140V146M176 140.5V145.5M186 141V145M196 141.3V144.7M206 141.6V144.4M216 142V144M226 142.2V143.8M236 142.4V143.6"
          stroke="currentColor"
          strokeWidth="4"
        />
      );
    default:
      return null;
  }
}

export function Disk({ release }: { release: Release }) {
  const clear = release.skin === "clear";
  return (
    <>
      <span className={s.shadow} />
      <svg viewBox="0 0 300 306" className={s.drawing} aria-hidden="true">
        <path d={BODY} className={s.side} transform="translate(0 5)" />
        <path d={BODY} className={s.plastic} />
        {clear && (
          <g>
            <circle cx="150" cy="156" r="132" fill="url(#ds-media)" />
            <circle cx="150" cy="156" r="132" fill="url(#ds-gleam)" />
            <g fill="none" stroke="#fff" strokeOpacity="0.07">
              <circle cx="150" cy="156" r="118" />
              <circle cx="150" cy="156" r="96" />
              <circle cx="150" cy="156" r="74" />
            </g>
            <circle cx="150" cy="156" r="37" fill="url(#ds-metal)" />
            <path d="M144 150h12v12h-12zM170 146h7v16h-7z" fill="#2a1c15" />
            <path d={BODY} fill="#dfeef2" fillOpacity="0.2" />
          </g>
        )}
        <path d={BODY} fill="url(#ds-shade)" />
        <path
          d={BODY}
          fill="none"
          stroke="#fff"
          strokeOpacity="0.55"
          strokeWidth="1.5"
          transform="translate(1.2 1.2) scale(0.992)"
        />
        {/* write-protect holes, ridges, arrow */}
        <g className={s.dent}>
          <rect x="8" y="14" width="14" height="16" rx="2" />
          <rect x="278" y="14" width="14" height="16" rx="2" />
          <path d="M20 254h22l-11 16z" />
          <path d="M72 206H262V300H72z" opacity="0.4" />
        </g>
        <path d="M20 200H52M20 208H52M20 216H52" className={s.ridge} />
        {/* media window, then the shutter that slides over it */}
        <rect x="174" y="222" width="32" height="66" rx="3" fill="#1c120d" />
        <path d="M180 222h8v66h-8z" fill="#5b4132" />
        <g className={s.shutter}>
          <path
            d={PLATE}
            fill="#000"
            fillOpacity="0.28"
            fillRule="evenodd"
            transform="translate(2 2)"
          />
          <path d={PLATE} fill="url(#ds-metal)" fillRule="evenodd" />
          <path d="M134 206.7H256" stroke="#fff" strokeOpacity="0.8" strokeWidth="1.4" />
          <path
            d="M144 226V284M150 226V284M156 226V284"
            stroke="#000"
            strokeOpacity="0.16"
            strokeWidth="2"
          />
        </g>
        {/* label */}
        <path
          d={
            clear
              ? "M30 0H270V88a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7Z"
              : "M30 0H270V169a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7Z"
          }
          className={s.label}
        />
        <path
          d={
            clear
              ? "M30 0H270V88a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7Z"
              : "M30 0H270V169a7 7 0 0 1-7 7H37a7 7 0 0 1-7-7Z"
          }
          fill="url(#ds-paper)"
        />
        <g className={s.print}>
          <text x="43" y="58" className={s.version}>
            {release.id}
          </text>
          <text x="46" y={clear ? 83 : 86} className={s.name}>
            {release.name}
          </text>
          <text x="254" y="30" textAnchor="end" className={s.maker}>
            Oddtape
          </text>
          {!clear && (
            <path d="M46 106H254" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
          )}
          <Print skin={release.skin} />
        </g>
      </svg>
      <span className={s.sheen}>
        <span />
      </span>
    </>
  );
}
