"use client";

import { useEffect, useRef } from "react";
import type { Road } from "./road";
import s from "./scooter-rental.module.css";
import { type Kind, ROAD_MILES } from "./shop";
import { leg, REST, Vehicle } from "./vehicles";

const RIDER = { shirt: "#fff", helmet: "var(--sec-sun)", trousers: "var(--sec-navy)" };

/** Pixels of road per millisecond: a scooter visibly overtakes a bike. */
const PACE: Record<Kind, number> = { bike: 0.42, ebike: 0.56, scooter: 0.8 };
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * The rider runs to the last stop in reach and turns round. A new choice starts from
 * wherever the rider is, so nothing ever has to finish first.
 */
function useRider(road: Road, kind: Kind, share: number, scale: number) {
  const mover = useRef<SVGGElement>(null);
  const place = useRef(0);
  const first = useRef(true);

  useEffect(() => {
    const g = mover.current;
    const body = g?.firstElementChild as SVGGElement | null;
    if (!g || !body) return;
    const spokes = g.querySelectorAll<SVGElement>("[data-spokes]");
    const near = g.querySelector("[data-leg=near]");
    const far = g.querySelector("[data-leg=far]");

    const face = (right: boolean) => {
      body.style.transform = right ? "none" : "scaleX(-1)";
    };
    const draw = (at: number) => {
      place.current = at;
      const p = road.at(at);
      g.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const turn = (at * road.length) / (19 * scale);
      for (const w of spokes) w.style.transform = `rotate(${turn}rad)`;
      near?.setAttribute("d", leg(REST + turn * 0.5));
      far?.setAttribute("d", leg(REST + Math.PI + turn * 0.5));
      return p;
    };

    const from = place.current;
    const way = share - from;
    const homeward = () => face(!road.at(share).right);

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !g.getClientRects().length) {
      draw(share);
      homeward();
      first.current = false;
      return;
    }

    const long = Math.min(
      Math.max((Math.abs(way) * WIDTH) / PACE[kind], way ? 700 : 0),
      kind === "bike" ? 3000 : 2400,
    );
    const wait = first.current ? 700 : 0;
    let frame = 0;
    let timer = 0;
    let begin = 0;
    const step = (now: number) => {
      begin ||= now + wait;
      const t = Math.min(Math.max((now - begin) / (long || 1), 0), 1);
      if (t > 0) first.current = false;
      const p = draw(from + way * smooth(t));
      if (way && t > 0) face(way > 0 ? p.right : !p.right);
      if (t < 1) frame = requestAnimationFrame(step);
      else timer = window.setTimeout(homeward, 260);
    };
    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [road, kind, share, scale]);

  return mover;
}
/** Both drawings ride at the pace of the wide one. */
const WIDTH = 1450;

function Shop() {
  return (
    <g>
      <rect x={8} y={34} width={84} height={46} fill="#fff" />
      <path d="M0 36L14 8H86L100 36Z" fill="var(--sec-sun)" />
      <rect x={20} y={46} width={20} height={34} fill="var(--sec-navy)" />
      <rect x={50} y={46} width={32} height={20} fill="var(--sec-sea)" />
    </g>
  );
}

function Lighthouse() {
  return (
    <g>
      <path d="M-17 0L-11 -118H11L17 0Z" fill="#fff" />
      <path d="M-14.700 -45L-12.700 -84H12.700L14.700 -45Z" fill="var(--sec-sun)" />
      <path d="M2 0L2 -118H11L17 0Z" fill="var(--sec-navy)" opacity={0.14} />
      <rect x={-17} y={-124} width={34} height={6} fill="var(--sec-navy)" />
      <rect x={-8} y={-142} width={16} height={18} fill="var(--sec-lamp)" />
      <path d="M-12 -142L0 -156L12 -142Z" fill="var(--sec-navy)" />
    </g>
  );
}

function Pine({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M-3 0V-12H-22L-8 -34H-16L0 -62L16 -34H8L22 -12H3V0Z"
      fill="var(--sec-pine)"
    />
  );
}

function Sail({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0 -52V-6H-26Z" fill="#fff" />
      <path d="M5 -44V-6H24Z" fill="#fff" />
      <path d="M-30 0H30L20 11H-20Z" fill="var(--sec-navy)" />
    </g>
  );
}

type Props = { road: Road; kind: Kind; share: number; index: number; low: number };

/** The road, its lit part, the stops and the rider: the same in both drawings. */
function Route({
  road,
  kind,
  share,
  index,
  width,
  scale,
}: Omit<Props, "low"> & { width: number; scale: number }) {
  const mover = useRider(road, kind, share, scale);
  const start = road.at(0);
  return (
    <g>
      <path
        d={`M-1200 ${start.y + 10}L${road.d.slice(1)}`}
        fill="none"
        stroke="var(--sec-road)"
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className={s.lit}
        d={road.d}
        pathLength={1}
        fill="none"
        stroke="var(--sec-sun)"
        strokeWidth={width}
        strokeLinecap="round"
        style={{ strokeDasharray: `${share} 2` }}
      />
      {road.stops.map((p, i) => (
        <circle
          key={`${p.x}-${p.y}`}
          cx={p.x}
          cy={p.y}
          r={width * (i <= index ? 0.32 : 0.26)}
          fill={i <= index ? "#fff" : "var(--sec-navy)"}
        />
      ))}
      <g ref={mover} transform={`translate(${start.x} ${start.y})`}>
        <g className={s.turning}>
          <g transform={`scale(${scale}) translate(-60 -78)`} color="var(--sec-navy)">
            <Vehicle kind={kind} frame="var(--sec-navy)" rider={RIDER} />
          </g>
        </g>
      </g>
    </g>
  );
}

const view = ({ view: v }: Road) => `0 ${v.y} ${v.w} ${v.h}`;

export function WideCoast({ road, kind, share, index, low }: Props) {
  const beach = `M-1200 598L${road.d.slice(1)}`;
  return (
    <svg className={s.coast} viewBox={view(road)} aria-hidden="true">
      <circle
        className={s.sun}
        cx={862}
        cy={240}
        r={96}
        fill="var(--sec-sun)"
        style={{ transform: `translateY(${-68 * (1 - low)}px)` }}
      />
      <rect x={-1200} y={240} width={3900} height={800} fill="var(--sec-sea)" />
      <g fill="var(--sec-sun)">
        <rect x={792} y={250} width={140} height={6} rx={3} />
        <rect x={815} y={266} width={94} height={6} rx={3} />
        <rect x={837} y={282} width={50} height={6} rx={3} />
      </g>
      <Sail x={690} y={476} k={0.9} />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={beach} stroke="var(--sec-foam)" strokeWidth={112} />
        <path d={beach} stroke="var(--sec-sand)" strokeWidth={92} />
      </g>
      <path
        d="M-1200 624L140 610C330 582 480 644 680 626C860 610 960 626 1084 613C1268 602 1334 505 1296 408C1268 342 1170 312 1052 322C1110 300 1160 262 1230 236C1330 200 1480 176 1700 168L2700 150V1500H-1200Z"
        fill="var(--sec-navy)"
      />
      <Pine x={1106} y={646} k={0.8} />
      <Pine x={1142} y={650} k={1.05} />
      <Pine x={1180} y={642} k={0.8} />
      <g transform="translate(1024 340)">
        <Lighthouse />
      </g>
      <g transform="translate(40 500)">
        <Shop />
      </g>
      <Route road={road} kind={kind} share={share} index={index} width={22} scale={0.72} />
    </svg>
  );
}

export function TallCoast({ road, kind, share, index, low }: Props) {
  const beach = `M-1200 430L${road.d.slice(1)}`;
  return (
    <svg className={s.coast} viewBox={view(road)} aria-hidden="true">
      <circle
        className={s.sun}
        cx={120}
        cy={92}
        r={50}
        fill="var(--sec-sun)"
        style={{ transform: `translateY(${-30 * (1 - low)}px)` }}
      />
      <rect x={-1200} y={92} width={2800} height={800} fill="var(--sec-sea)" />
      <g fill="var(--sec-sun)">
        <rect x={82} y={98} width={76} height={4} rx={2} />
        <rect x={95} y={108} width={50} height={4} rx={2} />
        <rect x={107} y={118} width={26} height={4} rx={2} />
      </g>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={beach} stroke="var(--sec-foam)" strokeWidth={66} />
        <path d={beach} stroke="var(--sec-sand)" strokeWidth={54} />
      </g>
      <path
        d="M-1200 444L50 434C130 422 190 446 272 434C352 427 374 374 362 308C351 250 368 212 344 172C326 142 292 130 246 131C280 118 300 96 336 82C372 68 420 62 500 58L1600 40V1200H-1200Z"
        fill="var(--sec-navy)"
      />
      <g transform="translate(231 141) scale(.62)">
        <Lighthouse />
      </g>
      <g transform="translate(6 364) scale(.54)">
        <Shop />
      </g>
      <Route road={road} kind={kind} share={share} index={index} width={14} scale={0.46} />
    </svg>
  );
}

export const shareOf = (miles: number) => miles / ROAD_MILES;
