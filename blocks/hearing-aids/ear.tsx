"use client";

import { useState } from "react";
import { useChoice } from "./choice";
import { BODY } from "./device";
import s from "./hearing-aids.module.css";

const SKIN = "#cf8f6b";
const LIGHT = "#e3aa87";
const SHADE = "#ae6d4d";
const DEEP = "#7d4430";
const HAIR = "#12333a";

/** The right ear from the side: nose to the right, hair to the left. Ear 64 mm, aid 27 mm. */
function SideView() {
  return (
    <svg
      viewBox="-40 -28 720 730"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="An ear from the side"
    >
      <defs>
        <linearGradient
          id="ear-skin"
          gradientUnits="userSpaceOnUse"
          x1="350"
          y1="0"
          x2="436"
          y2="0"
        >
          <stop offset="0" stopColor={LIGHT} />
          <stop offset="1" stopColor={SKIN} />
        </linearGradient>
      </defs>
      <rect x="-400" y="-400" width="1440" height="1440" fill={SKIN} />
      <path
        d="M-400 -400H1040V-10C900 -30 610 20 520 110C480 150 470 205 440 262L300 420L204 470C186 530 160 590 120 640L-60 1040H-400Z"
        fill={HAIR}
      />
      <path
        d="M426 290C436 168 352 100 262 116C160 134 114 230 134 332C150 412 198 452 218 514C236 572 294 602 344 576C378 557 390 524 404 494Z"
        fill={DEEP}
        opacity="0.42"
        transform="translate(-8 16)"
      />
      <g className={s.worn} data-part="side">
        <g transform="translate(160 204) rotate(24) scale(0.4) translate(-250 -380)">
          <path d={BODY} className={s.bodyFlat} />
          <path
            d="M286 166C210 192 160 290 150 400"
            fill="none"
            className={s.glint}
            strokeWidth="12"
            strokeLinecap="round"
          />
        </g>
      </g>
      <path
        d="M452 262C436 168 352 100 262 116C160 134 114 230 134 332C150 412 198 452 218 514C236 572 294 602 344 576C396 548 398 496 452 462Z"
        fill="url(#ear-skin)"
      />
      {/* the hollow inside the rim */}
      <path
        d="M414 256C400 184 342 138 272 150C194 164 160 238 176 320C188 380 226 416 246 466C254 440 232 396 226 352C214 270 246 210 308 204C356 200 390 222 414 256Z"
        fill={SHADE}
      />
      {/* the bowl */}
      <path
        d="M440 306C392 272 330 274 300 320C270 370 282 446 330 470C372 490 412 470 440 440Z"
        fill={SHADE}
      />
      <path
        d="M440 346C398 320 356 330 342 366C328 408 354 444 388 440C410 438 424 430 440 410Z"
        fill={DEEP}
      />
      <g className={s.worn} data-part="wire">
        <ellipse cx="394" cy="384" rx="29" ry="33" fill="#f5dfd0" />
        <ellipse cx="386" cy="376" rx="12" ry="15" fill="#fff" opacity="0.7" />
        <path
          d="M246 120C348 88 424 150 430 232C434 288 410 318 394 360"
          fill="none"
          stroke={DEEP}
          strokeOpacity="0.4"
          strokeWidth="8"
          strokeLinecap="round"
          transform="translate(4 5)"
        />
        <path
          d="M246 120C348 88 424 150 430 232C434 288 410 318 394 360"
          fill="none"
          stroke="#fbe9dc"
          strokeWidth="5.500"
          strokeLinecap="round"
        />
      </g>
      {/* the small flap in front of the canal */}
      <path d="M480 258C442 296 410 340 408 382C407 410 428 424 446 462H480Z" fill={SKIN} />
    </svg>
  );
}

/** The same ear from behind: the back of the head to the left. */
function BackView() {
  return (
    <svg
      viewBox="0 0 640 640"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="The same ear from behind"
    >
      <path
        d="M-400 -400H170C300 -20 372 180 362 320C354 430 318 500 306 640L300 1040H-400Z"
        fill={SKIN}
      />
      <path
        d="M-400 -400H170C296 -24 372 176 364 300C330 330 300 372 276 430C250 480 60 506 -400 510Z"
        fill={HAIR}
      />
      <path
        d="M350 200C392 92 520 92 548 192C572 284 520 372 474 428C446 464 440 522 396 526C352 528 336 470 340 420Z"
        fill={LIGHT}
      />
      <path
        d="M350 200C378 150 420 128 458 134C424 190 424 260 436 320C446 380 420 430 392 470C372 490 342 470 340 420Z"
        fill={SHADE}
      />
      <g className={s.worn} data-part="back">
        <path
          d="M384 204C398 158 428 128 470 118"
          fill="none"
          stroke="#fbe9dc"
          strokeWidth="5.500"
          strokeLinecap="round"
        />
        <path
          d="M364 196C382 180 410 190 410 220C410 270 418 310 414 352C410 386 362 388 356 352C350 306 346 226 364 196Z"
          fill={DEEP}
          opacity="0.55"
          transform="translate(9 9)"
        />
        <path
          d="M364 196C382 180 410 190 410 220C410 270 418 310 414 352C410 386 362 388 356 352C350 306 346 226 364 196Z"
          className={s.bodyFlat}
        />
        <path
          d="M366 222C362 256 363 296 367 332"
          fill="none"
          className={s.glint}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="392" cy="352" r="6" fill="#ff5f47" />
      </g>
    </svg>
  );
}

export function Ear() {
  const { tone } = useChoice();
  const [worn, setWorn] = useState(true);
  return (
    <section className={s.fit} id="fit" aria-labelledby="fit-title">
      <div className={s.fitHead}>
        <h2 id="fit-title">What other people see</h2>
        <button
          type="button"
          className={s.switch}
          aria-pressed={worn}
          onClick={() => setWorn(!worn)}
        >
          <i aria-hidden="true" />
          Hearing aid on
        </button>
      </div>
      <div className={s.views} data-worn={worn} data-tone={tone}>
        <figure className={s.side}>
          <SideView />
          <figcaption>
            <b>From the side</b> A clear wire, and a soft tip that rests in the ear canal.
          </figcaption>
        </figure>
        <figure className={s.back}>
          <BackView />
          <figcaption>
            <b>From behind</b> The body, 27 mm long. About as long as a £2 coin is wide.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
