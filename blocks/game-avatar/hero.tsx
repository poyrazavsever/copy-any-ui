import type { Ref } from "react";
import { FoxEar, fox } from "./critters";
import { Stump } from "./forest";
import { Boot, CoatBody, find, Hat, Lamp, type Look, SleeveFree, SleeveStaff } from "./gear";
import { Form, leaf, Mirror } from "./shapes";

/*
 * Fenn, the lamp keeper. The drawing is a puppet: every group with data-rig is moved by rig.ts.
 * Feet stand at 340, 757. The lamp hangs from the staff at 632, 206.
 */

export const view = { x: -30, y: 0, w: 740, h: 910 };

const tail =
  "M276 610C222 664 132 672 82 612C36 554 40 464 98 412C102 462 122 486 152 494C190 506 216 540 240 566C254 580 268 594 276 610Z";
const tip =
  "M98 412C102 462 122 486 152 494C146 502 138 502 130 498C132 512 122 520 112 516C112 532 98 536 88 528C84 542 66 544 56 534C48 486 62 444 98 412Z";

function Eyes() {
  return (
    <>
      <g data-rig="eyes">
        {[270, 410].map((x) => (
          <g key={x}>
            <ellipse cx={x} cy="312" rx="27" ry="33" fill="url(#ga-iris)" />
            <path
              d={`M${x - 18} 326C${x - 10} 346 ${x + 10} 346 ${x + 18} 326C${x + 8} 336 ${x - 8} 336 ${x - 18} 326Z`}
              fill="#ffb25c"
              opacity="0.5"
            />
          </g>
        ))}
        <g data-rig="shine">
          {[270, 410].map((x) => (
            <g key={x} fill="#fff">
              <ellipse cx={x - 8} cy="297" rx="9.500" ry="11.500" />
              <circle cx={x + 10} cy="327" r="4.500" opacity="0.85" />
            </g>
          ))}
        </g>
        <path
          d="M241 304C246 284 258 276 272 276C286 276 295 284 299 296M439 304C434 284 422 276 408 276C394 276 385 284 381 296"
          stroke="#4a1f22"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <path
        data-rig="shut"
        opacity="0"
        d="M244 318C256 296 284 296 296 318M384 318C396 296 424 296 436 318"
        stroke="#4a1f22"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}

export function Hero({ worn, ref }: { worn: Look; ref: Ref<SVGSVGElement> }) {
  const t = (slot: keyof Look) => find(slot, worn[slot].id).tones[worn[slot].tone];
  const coat = { id: worn.coat.id, t: t("coat") };
  return (
    <svg
      ref={ref}
      viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
      role="img"
      aria-label="Fenn, a young fox with a staff and a lamp, standing on a tree stump"
    >
      <defs>
        <clipPath id="ga-head">
          <path d={fox.head} />
        </clipPath>
      </defs>
      <Stump />
      <ellipse data-rig="shadow" cx="340" cy="760" rx="150" ry="20" fill="url(#ga-ao)" />
      <circle data-rig="halo" cx="632" cy="286" r="230" fill="url(#ga-glow)" />

      <g data-rig="root">
        <g data-rig="tail">
          <Form d={tail} fill={fox.coat} />
          <path
            d="M92 588C132 634 208 632 250 598"
            stroke={fox.dark}
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
            opacity="0.25"
          />
          <Form d={tip} fill={fox.cream} />
        </g>

        <Form d="M268 610H334L330 712H272Z" fill="#4a3440" />
        <Form d="M346 610H412L408 712H350Z" fill="#4a3440" />
        <g data-rig="boots">
          <g transform="translate(298 686)">
            <Boot id={worn.boots.id} t={t("boots")} />
          </g>
          <Mirror x={340}>
            <g transform="translate(298 686)">
              <Boot id={worn.boots.id} t={t("boots")} />
            </g>
          </Mirror>
        </g>

        <g data-rig="body">
          <g data-rig="coat">
            <g data-rig="arm">
              <Form
                d="M202 556C196 570 194 588 204 598C216 608 238 604 244 592C250 580 248 566 244 556Z"
                fill={fox.dark}
              />
              <path
                d="M214 602V592M228 602V592"
                stroke="#331618"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <SleeveFree {...coat} />
            </g>
            <CoatBody {...coat} />
            <SleeveStaff {...coat} />
          </g>
          <ellipse cx="340" cy="446" rx="88" ry="30" fill="url(#ga-ao)" />

          <g data-rig="head">
            <g data-rig="earL">
              <FoxEar />
            </g>
            <g data-rig="earR">
              <Mirror x={340}>
                <FoxEar />
              </Mirror>
            </g>
            <Form d={fox.head} fill={fox.coat} side={0.8} low={0.5} />
            <g clipPath="url(#ga-head)">
              <g data-rig="mask">
                <path d="M90 356H590V470H90Z" fill="#f3dfce" />
                <path d={fox.mask} fill={fox.cream} />
                <path d={fox.mask} fill="url(#ga-low)" opacity="0.5" />
                <path d={fox.mask} fill="url(#ga-side)" opacity="0.7" />
                <path
                  d="M236 262C246 246 268 244 280 254C270 266 250 270 236 262ZM444 262C434 246 412 244 400 254C410 266 430 270 444 262Z"
                  fill={fox.cream}
                  opacity="0.92"
                />
              </g>
            </g>
            <g data-rig="face">
              <ellipse cx="222" cy="368" rx="34" ry="21" fill="url(#ga-blush)" />
              <ellipse cx="458" cy="368" rx="34" ry="21" fill="url(#ga-blush)" />
              <Eyes />
              <g data-rig="snout">
                <path
                  data-rig="calm"
                  d="M340 374V382M313 381C318 397 336 397 340 382C344 397 362 397 367 381"
                  stroke="#4a2224"
                  strokeWidth="5.500"
                  strokeLinecap="round"
                  fill="none"
                />
                <g data-rig="laugh" opacity="0">
                  <path
                    d="M306 380C318 388 332 386 340 381C348 386 362 388 374 380C376 404 360 420 340 420C320 420 304 404 306 380Z"
                    fill="#6b1f2a"
                  />
                  <path
                    d="M319 408C326 398 354 398 361 408C355 416 348 420 340 420C332 420 325 416 319 408Z"
                    fill="#f0776c"
                  />
                  <path
                    d="M340 374V381"
                    stroke="#4a2224"
                    strokeWidth="5.500"
                    strokeLinecap="round"
                  />
                </g>
                <g data-rig="wow" opacity="0">
                  <path
                    d="M340 374V384"
                    stroke="#4a2224"
                    strokeWidth="5.500"
                    strokeLinecap="round"
                  />
                  <ellipse cx="340" cy="396" rx="12" ry="14" fill="#6b1f2a" />
                </g>
                <path
                  d="M320 350C326 342 354 342 360 350C366 360 350 375 340 375C330 375 314 360 320 350Z"
                  fill="#33191c"
                />
                <ellipse cx="332" cy="351" rx="7" ry="3.500" fill="#fff" opacity="0.55" />
              </g>
            </g>
            <g data-rig="hat">
              <Hat id={worn.hat.id} t={t("hat")} />
            </g>
          </g>

          <g data-rig="staff">
            <path
              d="M519 768C530 560 540 380 549 206C552 116 646 112 646 178C646 196 634 204 624 198"
              stroke="#5b3a2c"
              strokeWidth="17"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M523 768C534 560 544 380 553 206C557 124 640 120 641 178"
              stroke="var(--lamp)"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
              opacity="0.5"
            />
            <path
              d="M541 300l10 4M537 380l10 3M529 600l11 3M527 640l10 -4"
              stroke="#38211b"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path d={leaf(552, 170, -52, 38, 20)} fill="#7fa85a" />
            <path d={leaf(552, 172, -100, 26, 15)} fill="#5f8c4a" />
            <g data-rig="lamp">
              <circle cx="0" cy="80" r="92" fill="url(#ga-glow)" opacity="0.8" />
              <Lamp id={worn.lamp.id} t={t("lamp")} />
            </g>
            <Form
              d="M522 488C530 476 556 476 564 486C572 500 570 522 560 530C548 538 530 534 524 524C516 512 516 500 522 488Z"
              fill={fox.dark}
            />
            <path
              d="M542 492C552 490 560 492 565 496M541 506C552 504 562 505 568 509M541 520C550 518 558 520 564 523"
              stroke="#331618"
              strokeWidth="3.500"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
