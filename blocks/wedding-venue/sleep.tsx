"use client";

import { pounds, ROOMS } from "./seating";
import { useWedding } from "./wedding";
import s from "./wedding-venue.module.css";

/** Rooms from above, 20 units to the metre. */
function Bed({ x, wide }: { x: number; wide: boolean }) {
  const w = wide ? 32 : 18;
  return (
    <g transform={`translate(${x} 10)`}>
      <rect className={s.sheet} width={w} height="42" />
      <rect className={s.blanket} y="14" width={w} height="28" />
      <path className={s.pillow} d={wide ? "M3 3h11v7H3ZM18 3h11v7H18Z" : "M3 3h12v7H3Z"} />
    </g>
  );
}

function Rooms({ count, width, beds }: { count: number; width: number; beds: number[] }) {
  return (
    <svg viewBox={`-4 -4 ${count * width + 8} 96`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => i * width).map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <rect className={s.room} width={width} height="88" />
          <path className={s.sill} d={`M${width - 26} 88h18`} />
          {beds.map((b, i) => (
            <Bed key={b} x={b} wide={i === 0} />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Sleep() {
  const { extras, toggle } = useWedding();
  const added = extras.includes("rooms");
  return (
    <section className={s.sleep} id="rooms" aria-labelledby="wv-sleep">
      <h2 id="wv-sleep">Beds for twenty-four</h2>
      <div className={s.rooms}>
        <figure>
          <Rooms count={6} width={64} beds={[16]} />
          <figcaption>
            <h3>The cowhouse</h3>
            <p>Six doubles, each with a shower. {pounds(110)} a room.</p>
          </figcaption>
        </figure>
        <figure>
          <Rooms count={2} width={104} beds={[12, 54, 78]} />
          <figcaption>
            <h3>The granary</h3>
            <p>Two family rooms for four. {pounds(160)} a room.</p>
          </figcaption>
        </figure>
        <figure>
          <Rooms count={2} width={52} beds={[10]} />
          <figcaption>
            <h3>Two huts</h3>
            <p>One double in each. {pounds(90)} a hut.</p>
          </figcaption>
        </figure>
      </div>
      <div className={s.allRooms}>
        <p>
          All ten come to <b>{pounds(ROOMS)}</b> a night, with breakfast until eleven. Farrowdine
          has an inn and taxis, two miles away.
        </p>
        <button type="button" aria-pressed={added} onClick={() => toggle("rooms")}>
          {added ? "Added to your total" : "Add all ten rooms"}
        </button>
      </div>
    </section>
  );
}
