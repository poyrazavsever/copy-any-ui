import { X } from "lucide-react";
import { useState } from "react";
import { colourFor, kindName, pounds, type Seat, type Wish } from "./seats";
import s from "./shop-filters.module.css";

const gap = 34;
const person = 46;

/** One unit of the drawing is one centimetre, for the seats and for the person. */
function Scale({ seats, wish }: { seats: Seat[]; wish: Wish }) {
  let x = person + gap;
  const spots = seats.map((seat) => {
    const at = x;
    x += seat.w + gap;
    return { seat, at };
  });
  const width = x - gap;
  return (
    <svg
      className={s.scale}
      viewBox={`-4 -174 ${width + 8} 180`}
      role="img"
      aria-label={`To scale beside a person of 170 cm: ${seats.map((x) => `${x.name}, ${x.h} cm high`).join("; ")}`}
    >
      <path className={s.floor} d="M-2000 1h5000" />
      <g className={s.person}>
        <circle cx="23" cy="-159" r="11" />
        <rect x="9" y="-145" width="28" height="70" rx="13" />
        <rect x="0.5" y="-142" width="7.5" height="70" rx="3.7" />
        <rect x="38" y="-142" width="7.5" height="70" rx="3.7" />
        <rect x="8" y="-92" width="14" height="92" rx="5" />
        <rect x="24" y="-92" width="14" height="92" rx="5" />
      </g>
      {spots.map(({ seat, at }) => (
        <image
          key={seat.id}
          href={seat.colours[colourFor(seat, wish)].photo}
          x={at}
          y={-seat.h}
          width={seat.w}
          height={seat.h}
          preserveAspectRatio="xMidYMax meet"
        />
      ))}
    </svg>
  );
}

export function Tray({
  seats,
  wish,
  onRemove,
  onClear,
}: {
  seats: Seat[];
  wish: Wish;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const [isOpen, setOpen] = useState(false);
  if (!seats.length) return null;
  return (
    <section className={s.tray} aria-label="Compare" data-open={isOpen}>
      {isOpen && (
        <div className={s.trayIn}>
          <figure>
            <Scale seats={seats} wish={wish} />
            <figcaption>Drawn to scale. The person is 170 cm tall.</figcaption>
          </figure>
          <table>
            <thead>
              <tr>
                <td />
                {seats.map((x) => (
                  <th key={x.id} scope="col">
                    {x.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Price", (x) => pounds(x.price)],
                  ["Width", (x) => `${x.w} cm`],
                  ["Depth", (x) => `${x.d} cm`],
                  ["Height", (x) => `${x.h} cm`],
                  ["Seat height", (x) => `${x.sit} cm`],
                ] as [string, (x: Seat) => string][]
              ).map(([term, write]) => (
                <tr key={term}>
                  <th scope="row">{term}</th>
                  {seats.map((x) => (
                    <td key={x.id}>{write(x)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className={s.trayBar}>
        <ul>
          {seats.map((x) => (
            <li key={x.id}>
              {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
              <img src={x.colours[colourFor(x, wish)].photo} alt="" />
              <span>{x.name}</span>
              <button
                type="button"
                aria-label={`Take ${x.name} ${kindName[x.kind]} out`}
                onClick={() => onRemove(x.id)}
              >
                <X aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <button className={s.quiet} type="button" onClick={onClear}>
          Clear
        </button>
        <button
          className={s.button}
          type="button"
          aria-expanded={isOpen}
          onClick={() => setOpen(!isOpen)}
        >
          {isOpen ? "Close" : "See them to scale"}
        </button>
      </div>
    </section>
  );
}
