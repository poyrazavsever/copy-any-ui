"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import s from "./campsite.module.css";
import { momentAt } from "./day";
import { broadTree, flowers, glitter, grass, shore, stars } from "./scenery";
import { HIRE, useStay } from "./stay";
import type { Light, TentKind } from "./tent";
import { TentArt } from "./tent-art";

const START = 6;
const END = 23.4;
const CAMERA = { yaw: -0.62, pitch: 0.14, scale: 92 };
const morning = momentAt(START);

const day = [
  {
    hour: 7,
    time: "07:00",
    title: "Swim before the wind",
    text: "The water is about 15 degrees in June. Most people come out faster than they went in.",
  },
  {
    hour: 11,
    time: "11:00",
    title: "Bread at the gate",
    text: "The van stops for twenty minutes. Rolls, eggs, and the one newspaper we all share.",
  },
  {
    hour: 14.5,
    time: "14:30",
    title: "Nothing",
    text: "This is the part people book for.",
  },
  {
    hour: 19.5,
    time: "19:30",
    title: "Boats back, please",
    text: "Two rowing boats and four canoes, free to take. Tie them up before supper.",
  },
  {
    hour: 22.6,
    time: "22:30",
    title: "Lanterns, then stars",
    text: "Quiet since ten. Walk out on the jetty and wait until your eyes get used to it.",
  },
];

const RIGHT = [broadTree(11, 1480, 706, 118), broadTree(29, 1590, 736, 150)];
const LEFT = [broadTree(5, 26, 672, 84), broadTree(17, 118, 662, 56), broadTree(41, 1290, 652, 54)];

function Trees({ trees }: { trees: ReturnType<typeof broadTree>[] }) {
  return trees.map((tree) => (
    <g key={tree.trunk}>
      <path d={tree.trunk} className={s.trunk} />
      <path d={tree.dark} className={s.leaf} />
      <path d={tree.light} className={s.leafLight} />
    </g>
  ));
}

function FarTent({ x, y, size, tone }: { x: number; y: number; size: number; tone: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} className={tone}>
      <ellipse cx="6" cy="1" rx="42" ry="6" className={s.farShade} />
      <path d="M-30 0-12-34 24-30 40-2Z" className={s.farSide} />
      <path d="M-30 0-12-34 2 2Z" className={s.farFront} />
      <path d="M-19 1-12-24-4 2Z" className={s.farDoor} />
    </g>
  );
}

function Backdrop() {
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMax slice"
      className={s.layer}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="camp-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--lake-far)" />
          <stop offset="1" stopColor="var(--lake-near)" />
        </linearGradient>
        <linearGradient id="camp-grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--grass-far)" />
          <stop offset="0.45" stopColor="var(--grass-mid)" />
          <stop offset="1" stopColor="var(--grass-near)" />
        </linearGradient>
        <linearGradient id="camp-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sky-low)" stopOpacity="0" />
          <stop offset="0.55" stopColor="var(--sky-low)" />
          <stop offset="1" stopColor="var(--sky-low)" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        fill="var(--hill-far)"
        d="M0 436C90 408 150 380 240 386S380 434 470 424 640 336 740 322 900 374 980 362 1160 262 1270 250 1460 330 1600 296V540H0Z"
      />
      <path
        fill="var(--hill-mid)"
        d="M0 478C120 452 230 456 340 470S560 446 680 424 880 446 980 436 1200 374 1330 382 1520 424 1600 408V540H0Z"
      />
      <path
        fill="var(--hill-near)"
        d="M0 506C160 494 300 506 440 504S720 488 860 476 1100 488 1240 470 1480 456 1600 470V540H0Z"
      />
      <path d={shore(7, -10, 1620, 519, 26)} fill="var(--wood)" />
      <rect y="520" width="1600" height="130" fill="url(#camp-lake)" />
      <path
        className={s.mirror}
        d="M0 520H1600V548C1500 566 1380 572 1240 560S980 546 860 556 560 544 440 540 160 548 0 536Z"
      />
      <path d={glitter(23, 70, 1600, 530, 622)} className={s.glitter} />
      <rect y="462" width="1600" height="130" fill="url(#camp-mist)" className={s.mist} />
      <g className={s.jetty}>
        <path d="M640 552H668L694 640H628Z" />
        <path d="M641 556v-15M667 556v-15M634 598v-17M681 598v-17" className={s.posts} />
        <path
          d="M639 562h31M638 573h36M636 585h41M634 598h47M632 612h53M630 627h60"
          className={s.boards}
        />
      </g>
      <g className={s.boat}>
        <path d="M770 590c30 12 78 12 112 0-8 20-24 26-56 26s-48-8-56-26Z" />
        <path d="M770 590c30 12 78 12 112 0-34 6-80 6-112 0Z" className={s.boatRim} />
      </g>
      <path fill="url(#camp-grass)" d="M0 640C200 616 420 630 640 622S1100 606 1600 626V1000H0Z" />
      <path d={grass(3, 110, 0, 1600, 634, 22)} fill="var(--grass-mid)" />
      <Trees trees={LEFT} />
      <FarTent x={232} y={690} size={0.86} tone={s.toneOchre} />
      <FarTent x={420} y={668} size={0.6} tone={s.tonePetrol} />
      <FarTent x={1010} y={664} size={0.62} tone={s.toneTomato} />
      <path
        className={s.mown}
        d="M660 632C640 690 560 720 600 780S900 860 820 1000H1130C1130 900 800 840 730 772S716 690 700 632Z"
      />
      <Trees trees={RIGHT} />
      <path d={flowers(13, 130, 1600, 672, 980)} className={s.petals} />
    </svg>
  );
}

/** The two layers of the picture in front of the tent. */
function Foreground() {
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMax slice"
      className={s.layer}
      aria-hidden="true"
    >
      <path d={grass(31, 170, 0, 1600, 1000, 72)} fill="var(--grass-near)" />
      <path d={grass(77, 200, 0, 1600, 1012, 56)} fill="var(--grass-deep)" />
    </svg>
  );
}

function useDay(wrapper: RefObject<HTMLElement | null>, cards: RefObject<HTMLOListElement | null>) {
  const listeners = useRef(new Set<(light: Light) => void>()).current;
  const subscribe = useCallback(
    (listener: (light: Light) => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    [listeners],
  );

  useEffect(() => {
    const root = wrapper.current;
    if (!root) return;
    let frame = 0;
    let shown = START;
    const apply = () => {
      frame = 0;
      const items = [...(cards.current?.children ?? [])];
      const line = innerHeight * 0.55;
      // Every card knows its hour. The light reaches it when the card is in the middle of the screen.
      const marks: [number, number][] = [[0, START]];
      for (const [i, item] of items.entries()) {
        const box = item.getBoundingClientRect();
        marks.push([scrollY + box.top + box.height / 2 - line, day[i].hour]);
      }
      const end = scrollY + root.getBoundingClientRect().bottom - innerHeight;
      marks.push([Math.max(end, marks[marks.length - 1][0] + 1), END]);
      let hour = END;
      for (let i = 1; i < marks.length; i++) {
        const [[y0, h0], [y1, h1]] = [marks[i - 1], marks[i]];
        if (scrollY <= y1) {
          hour = h0 + (h1 - h0) * Math.max(0, Math.min(1, (scrollY - y0) / (y1 - y0)));
          break;
        }
      }
      if (Math.abs(hour - shown) < 0.004) return;
      shown = hour;
      const moment = momentAt(hour);
      for (const [name, value] of Object.entries(moment.vars)) root.style.setProperty(name, value);
      for (const listener of listeners) listener(moment.light);
    };
    const ask = () => {
      frame ||= requestAnimationFrame(apply);
    };
    ask();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, [wrapper, cards, listeners]);

  return subscribe;
}

/** Uses the small tents that are drawn once, in the meadow of pitches.tsx. */
export function TentIcon({ kind, className }: { kind: TentKind; className?: string }) {
  return (
    <svg viewBox="-82 -66 164 102" className={className} aria-hidden="true">
      <use href={`#camp-${kind}`} />
    </svg>
  );
}

export function Hero() {
  const wrapper = useRef<HTMLElement>(null);
  const cards = useRef<HTMLOListElement>(null);
  const subscribe = useDay(wrapper, cards);
  const { shownTent, chooseTent } = useStay();

  return (
    <section className={s.day} ref={wrapper} style={morning.vars} aria-labelledby="hero-title">
      <div className={s.stage}>
        <svg
          viewBox="0 0 1600 600"
          preserveAspectRatio="xMidYMin slice"
          className={s.stars}
          aria-hidden="true"
        >
          <path d={stars(19, 150, 1600, 470)} />
        </svg>
        <span className={s.sun} />
        <Backdrop />
        <TentArt
          kind={shownTent}
          light={morning.light}
          camera={CAMERA}
          subscribe={subscribe}
          className={s.tent}
        />
        <Foreground />
      </div>

      <div className={s.flow}>
        <div className={s.opening}>
          <header className={s.header}>
            <a href="#top" className={s.brand}>
              Longlight
            </a>
            <nav aria-label="Main">
              <a href="#pitches">Pitches</a>
              <a href="#packing">Packing</a>
              <a href="#rules">Rules</a>
              <a href="#getting-here">Getting here</a>
            </nav>
            <a href="#nights" className={s.headerBook}>
              Book nights
            </a>
          </header>
          <div className={s.lead}>
            <h1 id="hero-title">Early sun or a long lie-in?</h1>
            <p>
              Twenty-four pitches on one meadow by Hare Water, Cumbria. Choose yours by the light.
            </p>
            <a href="#pitches" className={s.button}>
              Find your pitch
            </a>
          </div>
          <fieldset className={s.chooser}>
            <legend>No tent? Ours goes up in a moment.</legend>
            <div>
              {HIRE.map((tent) => (
                <label key={tent.kind}>
                  <input
                    type="radio"
                    name="hero-tent"
                    checked={shownTent === tent.kind}
                    onChange={() => chooseTent(tent.kind)}
                  />
                  <TentIcon kind={tent.kind} />
                  <span>
                    <b>{tent.name}</b>
                    <small>
                      Sleeps {tent.sleeps}, £{tent.price} a night
                    </small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <h2 className={s.hidden}>A day here</h2>
        <ol className={s.hours} ref={cards}>
          {day.map((item) => (
            <li key={item.time}>
              <time>{item.time}</time>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
