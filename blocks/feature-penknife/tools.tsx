import type { ToolName } from "./features";

/**
 * The drawings. Every tool lies along the x axis with the pin at 0 0. The outline is also used for
 * the flat shadow, so it is kept apart from the details.
 */

const TANG = "M-34 0A34 34 0 0 1 0 -34";

export const OUTLINE: Record<ToolName, string> = {
  ruler: `${TANG}C22 -34 32 -27 56 -27H412Q434 -27 434 -5V5Q434 27 412 27H56C32 27 22 34 0 34A34 34 0 0 1 -34 0z`,
  brush: `${TANG}C26 -34 60 -15 120 -13L214 -17L226 -34H300C330 -36 372 -30 424 -8Q432 -2 424 5C378 32 330 37 300 34H226L214 17L120 13C60 15 26 34 0 34A34 34 0 0 1 -34 0z`,
  key: `${TANG}C30 -34 34 -13 70 -13H92V-19H112V-13H436Q446 -13 446 -3V3Q446 13 436 13H422V50H402V32H386V50H362V38H344V13H112V19H92V13H70C34 13 30 34 0 34A34 34 0 0 1 -34 0z`,
  pen: `${TANG}C30 -34 50 -21 90 -21H262V-25H286V-21C312 -34 340 -31 368 -22Q412 -8 442 0Q412 8 368 22C340 31 312 34 286 21V25H262V21H90C50 21 30 34 0 34A34 34 0 0 1 -34 0z`,
  lens: `${TANG}C30 -34 40 -14 80 -14H262A67 67 0 1 1 262 14H80C40 14 30 34 0 34A34 34 0 0 1 -34 0z`,
};

const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const HAIRS = [-24, -17, -10, -3, 4, 11, 18, 25];

function Detail({ tool }: { tool: ToolName }) {
  switch (tool) {
    case "ruler":
      return (
        <>
          <path d="M56 9H433Q431 27 412 27H56z" fill="#8795a6" opacity=".35" />
          <g stroke="#1b2242" strokeWidth="2">
            {MONTHS.map((m) => (
              <path key={m} d={`M${62 + m * 28} -27v20M${76 + m * 28} -27v11`} />
            ))}
          </g>
          <g
            fill="#1b2242"
            fontSize="14"
            fontWeight="600"
            textAnchor="middle"
            fontFamily="var(--font-body)"
          >
            {MONTHS.map((m) => (
              <text key={m} x={62 + m * 28} y="10">
                {m}
              </text>
            ))}
          </g>
        </>
      );
    case "brush":
      return (
        <>
          <path d="M226 -34H300V34H226z" fill="#8795a6" />
          <path d="M226 -34H300V-10H226z" fill="#eef3f8" />
          <path d="M226 -10H300V4H226z" fill="#c3ceda" />
          <path d="M240 -34V34M286 -34V34" stroke="#5b687c" strokeWidth="3" />
          <path
            d="M300 -34C330 -36 372 -30 424 -8Q432 -2 424 5C378 32 330 37 300 34z"
            fill="#1b2242"
          />
          <path
            d="M352 -32C378 -27 398 -19 424 -8Q432 -2 424 5C398 18 376 27 352 32Q364 20 354 10Q368 0 355 -10Q364 -22 352 -32z"
            fill="var(--handle)"
          />
          <g stroke="#fff" strokeOpacity=".2" strokeWidth="2" fill="none" strokeLinecap="round">
            {HAIRS.map((y) => (
              <path key={y} d={`M304 ${y}Q360 ${y * 1.05} 408 ${y * 0.32 - 1}`} />
            ))}
          </g>
        </>
      );
    case "key":
      return (
        <>
          <path d="M70 -13H446V-5H70z" fill="#fff" opacity=".85" />
          <path d="M70 5H446V13H70z" fill="#7a899b" opacity=".6" />
          <path d="M344 13H422V19H344z" fill="#5b687c" opacity=".55" />
          <path d="M92 -19H112V19H92z" fill="#8795a6" />
          <path d="M92 -19H112V-7H92z" fill="#eef3f8" />
        </>
      );
    case "pen":
      return (
        <>
          <path d="M90 -21H262V-9H90z" fill="#fff" opacity=".85" />
          <path d="M90 11H262V21H90z" fill="#7a899b" opacity=".6" />
          <path d="M262 -25H286V25H262z" fill="var(--handle)" />
          <path d="M262 -25H286V-13H262z" fill="var(--handle-light)" />
          <path d="M286 -21C312 -34 340 -31 368 -22Q412 -8 442 0H286z" fill="#fff" opacity=".75" />
          <path d="M340 0H440" stroke="#1b2242" strokeWidth="2.5" />
          <circle cx="336" cy="0" r="7" fill="#1b2242" />
        </>
      );
    case "lens":
      return (
        <>
          <path d="M80 -14H266V-5H80z" fill="#fff" opacity=".85" />
          <path d="M80 6H266V14H80z" fill="#7a899b" opacity=".6" />
          <circle
            cx="328"
            cy="0"
            r="67"
            fill="none"
            stroke="#5b687c"
            strokeOpacity=".5"
            strokeWidth="2"
          />
          <circle cx="328" cy="0" r="52" fill="var(--glass)" />
          <circle cx="328" cy="0" r="52" fill="none" stroke="#5b687c" strokeWidth="3" />
          <path d="M290 -26A46 46 0 0 1 334 -46Q300 -32 290 -26z" fill="#fff" />
          <path d="M296 24L352 -36L368 -22L310 40z" fill="#fff" opacity=".45" />
        </>
      );
  }
}

export function ToolDrawing({ tool }: { tool: ToolName }) {
  const steel =
    tool === "lens" ? `${OUTLINE.lens}M380 0A52 52 0 1 0 276 0A52 52 0 1 0 380 0z` : OUTLINE[tool];
  return (
    <>
      <clipPath id={`knife-${tool}`}>
        <path d={steel} clipRule="evenodd" />
      </clipPath>
      <path d={steel} fillRule="evenodd" fill="url(#knife-steel)" />
      <Detail tool={tool} />
      <g clipPath={`url(#knife-${tool})`}>
        <path data-glint="" d="M-30 -80H14L-26 80H-70z" fill="#fff" opacity=".5" />
      </g>
      <path
        d={steel}
        fill="none"
        stroke="#3c4860"
        strokeOpacity=".55"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </>
  );
}

/** Own silhouette: a pebble that is thicker where the palm holds it. */
export const HANDLE =
  "M-62 0C-62 -40 -34 -62 4 -62C80 -62 130 -50 214 -52C300 -54 360 -76 430 -74C486 -72 520 -38 520 6C520 52 484 84 428 84C352 84 296 62 214 60C134 58 78 64 4 62C-34 60 -62 38 -62 0z";
