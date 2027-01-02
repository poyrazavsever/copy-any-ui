import type { ReactNode } from "react";
import s from "./backpack-shop.module.css";
import type { PartId } from "./data";

/**
 * The bag, drawn once. It is 520 wide and 700 high, lit from the upper left.
 * Cloth takes its colour from --cloth; groups marked data-part can be picked out in CSS.
 */

const BODY =
  "M108 250C97 350 88 500 92 600Q94 652 146 652H374Q426 652 428 600C432 500 423 350 412 250Q260 268 108 250Z";
const POCKET =
  "M176 398H344Q374 398 376 428L384 540Q386 572 354 572H166Q134 572 136 540L144 428Q146 398 176 398Z";
const BASE = "M91 578Q260 602 429 578L428 604Q426 652 374 652H146Q94 652 92 604Z";

const WEB = "#25323e";
const WEB_LIGHT = "#465766";

/** Gradients and the weave, shared by every bag on the page. */
export function BagDefs() {
  return (
    <svg className={s.defs} width="0" height="0" aria-hidden="true">
      <defs>
        <linearGradient id="br-round" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="var(--cloth-shade)" stopOpacity="0.16" />
          <stop offset="0.14" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.34" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.62" stopColor="var(--cloth-shade)" stopOpacity="0.02" />
          <stop offset="1" stopColor="var(--cloth-shade)" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="br-fall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="var(--cloth-shade)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--cloth-shade)" stopOpacity="0.24" />
        </linearGradient>
        <linearGradient id="br-roll" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="0.62" stopColor="var(--cloth-shade)" stopOpacity="0.06" />
          <stop offset="1" stopColor="var(--cloth-shade)" stopOpacity="0.46" />
        </linearGradient>
        <linearGradient id="br-inside" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#8fa3b4" />
          <stop offset="1" stopColor="#2b3b49" />
        </linearGradient>
        <radialGradient id="br-floor">
          <stop offset="0" stopColor="#14283a" stopOpacity="0.42" />
          <stop offset="0.55" stopColor="#14283a" stopOpacity="0.18" />
          <stop offset="1" stopColor="#14283a" stopOpacity="0" />
        </radialGradient>
        <pattern id="br-weave" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0.8H2.5M2.5 3.3H5" stroke="#fff" strokeOpacity="0.13" />
          <path d="M1.2 2.5V5M3.8 0V2.5" stroke="var(--cloth-shade)" strokeOpacity="0.11" />
        </pattern>
      </defs>
    </svg>
  );
}

function Part({ id, children }: { id: PartId; children: ReactNode }) {
  return (
    <g className={s.part} data-part={id}>
      {children}
    </g>
  );
}

function Cloth({ d, shade = "br-round" }: { d: string; shade?: string }) {
  return (
    <>
      <path d={d} fill="var(--cloth)" />
      <path d={d} fill="url(#br-weave)" />
      <path d={d} fill={`url(#${shade})`} />
    </>
  );
}

/** Straps, belt and the far side of the opening. Things lie between this and the front. */
export function BagBack({ shadow = true }: { shadow?: boolean }) {
  return (
    <g>
      {shadow && <ellipse cx="268" cy="650" rx="256" ry="30" fill="url(#br-floor)" />}
      <path
        d="M222 262C222 214 232 204 260 204S298 214 298 262"
        fill="none"
        stroke={WEB}
        strokeWidth="13"
      />
      <Part id="straps">
        {["M132 272C62 300 38 430 92 566", "M388 272C458 300 482 430 428 566"].map((d) => (
          <g key={d} fill="none" strokeLinecap="round">
            <path d={d} stroke={WEB} strokeWidth="32" />
            <path d={d} stroke={WEB_LIGHT} strokeWidth="22" />
            <path d={d} stroke={WEB} strokeWidth="7" strokeDasharray="1 15" />
          </g>
        ))}
      </Part>
      <Part id="belt">
        <path d="M108 578C66 578 34 596 22 628Q18 644 34 642C64 632 82 628 112 630Z" fill={WEB} />
        <path
          d="M412 578C454 578 486 596 498 628Q502 644 486 642C456 632 438 628 408 630Z"
          fill={WEB}
        />
        <path
          d="M100 592C70 594 48 606 36 628M420 592C450 594 472 606 484 628"
          fill="none"
          stroke={WEB_LIGHT}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </Part>
      <g className={s.collar} data-move="collar">
        <path d="M108 262 98 128H422L412 262Z" fill="url(#br-inside)" />
        <path d="M98 128A162 24 0 0 1 422 128A162 24 0 0 1 98 128Z" fill="url(#br-inside)" />
        <path d="M98 128A162 24 0 0 1 422 128" fill="none" stroke="var(--cloth)" strokeWidth="9" />
      </g>
    </g>
  );
}

/** The near side: body, pocket, base, and the top that rolls down. */
export function BagFront({ worn = false }: { worn?: boolean }) {
  return (
    <g>
      <Cloth d="M112 458C80 462 66 516 68 580Q72 642 112 644Z" shade="br-fall" />
      <Cloth d="M408 458C440 462 454 516 452 580Q448 642 408 644Z" shade="br-fall" />
      <path
        d="M408 458C440 462 454 516 452 580Q448 642 408 644Z"
        fill="var(--cloth-shade)"
        fillOpacity="0.24"
      />
      <path
        d="M110 464C86 468 76 500 73 534M410 464C434 468 444 500 447 534"
        fill="none"
        stroke={WEB}
        strokeWidth="6"
        strokeLinecap="round"
      />

      <g className={s.collar} data-move="collar">
        <Cloth d="M104 268 98 128A162 24 0 0 0 422 128L416 268Z" />
        <path
          d="M98 128A162 24 0 0 0 422 128"
          fill="none"
          stroke="var(--cloth-shade)"
          strokeOpacity="0.5"
          strokeWidth="9"
        />
        <path
          d="M152 168 148 246M330 176 338 250"
          fill="none"
          stroke="var(--cloth-shade)"
          strokeOpacity="0.16"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>

      <Cloth d={BODY} />
      <path d={BODY} fill="url(#br-fall)" />
      <g fill="none" stroke="var(--cloth-shade)" strokeLinecap="round">
        <path
          d="M124 300C120 360 112 420 111 470M396 300C402 372 408 430 408 500"
          strokeOpacity="0.16"
          strokeWidth="5"
        />
        <path
          d="M142 352C168 372 176 378 186 380M384 338C366 362 352 372 338 374"
          strokeOpacity="0.13"
          strokeWidth="6"
        />
      </g>

      {[186, 316].map((x) => (
        <g key={x}>
          <rect x={x} y="256" width="18" height="330" fill={WEB} />
          <path d={`M${x + 4} 258V584`} stroke={WEB_LIGHT} strokeWidth="2" />
        </g>
      ))}

      <path d={POCKET} fill="var(--cloth-shade)" fillOpacity="0.26" transform="translate(7 9)" />
      <Cloth d={POCKET} />
      <path d={POCKET} fill="url(#br-fall)" />
      <path
        d="M152 536 158 440M368 536 362 440M168 560H352"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.42"
        strokeWidth="2"
        strokeDasharray="7 5"
      />

      <Part id="zip">
        <path d="M152 428Q260 438 368 428" fill="none" stroke={WEB} strokeWidth="14" />
        <path
          d="M152 428Q260 438 368 428"
          fill="none"
          stroke="#c6d1da"
          strokeWidth="5"
          strokeDasharray="2.5 2.5"
        />
        <rect x="334" y="424" width="15" height="13" rx="3" fill="#e6ecf1" />
        <rect x="337.5" y="434" width="8" height="36" rx="4" fill={WEB} />
      </Part>

      <rect x="216" y="488" width="88" height="34" rx="2" fill="#f1f5f8" />
      <text x="260" y="510.5" textAnchor="middle" className={s.label}>
        Bramlow
      </text>

      <Part id="base">
        <path d={BASE} fill="var(--cloth-deep)" />
        <path d={BASE} fill="url(#br-weave)" />
        <path d={BASE} fill="url(#br-round)" />
        <path
          d="M97 589Q260 612 423 589"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.4"
          strokeWidth="2"
          strokeDasharray="7 5"
        />
      </Part>

      {worn && <Wear />}

      <Part id="roll">
        <g className={s.roll} data-move="roll">
          <rect
            x="102"
            y="268"
            width="316"
            height="16"
            rx="8"
            fill="var(--cloth-shade)"
            fillOpacity="0.28"
          />
          <rect x="92" y="216" width="336" height="58" rx="27" fill="var(--cloth)" />
          <rect x="92" y="216" width="336" height="58" rx="27" fill="url(#br-weave)" />
          <rect x="92" y="216" width="336" height="58" rx="27" fill="url(#br-roll)" />
          <path
            d="M116 256Q260 264 404 256"
            fill="none"
            stroke="var(--cloth-shade)"
            strokeOpacity="0.32"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </Part>

      <Part id="buckle">
        <rect x="248" y="330" width="24" height="70" fill={WEB} />
        <g className={s.clasp} data-move="clasp">
          <rect x="248" y="213" width="24" height="112" rx="4" fill={WEB} />
          <path d="M253 218V320" stroke={WEB_LIGHT} strokeWidth="2" />
        </g>
        <rect x="236" y="312" width="48" height="46" rx="8" fill={worn ? "#eef2f5" : "#16212b"} />
        <path
          d="M245 322V348M275 322V348"
          stroke={worn ? "#9fb0be" : "#5b6d7c"}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <rect x="253" y="322" width="14" height="26" rx="3" fill={worn ? "#c9d4dd" : "#3b4a57"} />
      </Part>
    </g>
  );
}

/** What two years do: pale edges, a scuffed base, one patch, one new buckle. */
function Wear() {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={BODY} fill="#f3f0e6" fillOpacity="0.17" />
      <g stroke="#f6f1e4">
        <path
          d="M113 300C106 380 101 450 98 540M407 300C414 380 419 450 422 540"
          strokeOpacity="0.38"
          strokeWidth="4"
        />
        <path
          d="M146 432C142 470 140 506 139 540Q139 566 166 569M374 432C378 470 380 506 381 540"
          strokeOpacity="0.42"
          strokeWidth="3.5"
        />
        <path
          d="M112 632 134 640M156 626 196 634M214 640 232 636M276 630 322 638M344 622 372 630M388 638 406 628"
          strokeOpacity="0.4"
          strokeWidth="2.5"
        />
        <path
          d="M134 318 172 346M128 336 158 356M352 300 380 318"
          strokeOpacity="0.3"
          strokeWidth="2.5"
        />
      </g>
      <g transform="rotate(-7 338 536)">
        <rect x="306" y="492" width="62" height="62" rx="4" fill="#3f5d78" />
        <rect x="306" y="492" width="62" height="62" rx="4" fill="url(#br-weave)" />
        <rect
          x="311"
          y="497"
          width="52"
          height="52"
          rx="2"
          stroke="#f1f5f8"
          strokeWidth="2.5"
          strokeDasharray="6 5"
        />
      </g>
      <path
        d="M220 282C214 312 226 340 218 384M300 286C308 320 296 350 302 388"
        stroke="var(--cloth-shade)"
        strokeOpacity="0.2"
        strokeWidth="5"
      />
    </g>
  );
}

/** The closed bag as one picture. */
export function Bag({
  worn,
  title,
  className,
  hot,
}: {
  worn?: boolean;
  title?: string;
  className?: string;
  hot?: PartId;
}) {
  return (
    <svg
      className={`${s.bag} ${className ?? ""}`}
      viewBox="0 190 520 500"
      data-hot={hot}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <BagBack />
      <BagFront worn={worn} />
    </svg>
  );
}
