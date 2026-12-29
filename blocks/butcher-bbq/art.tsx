import type { CSSProperties, ReactNode } from "react";
import s from "./butcher-bbq.module.css";
import type { Food, Shape } from "./food";
import { SIZE } from "./pack";

/** Grill marks: centre x, centre y and half height. They run along the bars of the grate. */
const MARKS: Record<Shape, [number, number, number][]> = {
  sausage: [
    [-40, 2, 10],
    [-20, -3, 11],
    [0, -5, 11],
    [20, -3, 11],
    [40, 2, 10],
  ],
  merguez: [
    [-38, 1, 7],
    [-19, -2, 7],
    [0, -3, 7],
    [19, -2, 7],
    [38, 1, 7],
  ],
  burger: [
    [-27, 0, 23],
    [-9, 0, 34],
    [9, 0, 34],
    [27, 0, 23],
  ],
  drumstick: [
    [-44, 0, 14],
    [-27, 0, 22],
    [-9, 0, 21],
    [9, 0, 15],
  ],
  thigh: [
    [-31, 0, 20],
    [-12, 0, 29],
    [8, 0, 29],
    [28, 0, 20],
  ],
  chop: [
    [-40, 4, 15],
    [-24, 4, 22],
    [-8, 4, 19],
  ],
  steak: [
    [-44, 2, 18],
    [-24, 1, 25],
    [-3, 0, 27],
    [18, 0, 25],
    [38, 2, 18],
  ],
  skewer: [
    [-59, 0, 11],
    [-49, 0, 11],
    [-5, 0, 11],
    [5, 0, 11],
    [49, 0, 11],
    [59, 0, 11],
  ],
  mushroom: [
    [-23, 0, 20],
    [23, 0, 20],
  ],
  corn: [
    [-32, 0, 16],
    [-11, 0, 17],
    [11, 0, 17],
    [32, 0, 16],
  ],
  pepper: [
    [-26, 5, 18],
    [-8, 4, 24],
    [10, 4, 24],
    [27, 5, 17],
  ],
};

const C = "var(--c)";
const L = "var(--l)";
const D = "var(--d)";
const GILLS = Array.from({ length: 20 }, (_, i) => i * 18);
const SHINE = { fill: "none", stroke: L, strokeWidth: 6, strokeLinecap: "round" } as const;

const BODY: Record<Shape, ReactNode> = {
  sausage: (
    <g fill="none" strokeLinecap="round">
      <path d="M-61 9 61 9" stroke={D} strokeWidth="7" />
      <path d="M-44 5Q0-10 44 5" stroke={C} strokeWidth="35" />
      <path d="M-42-5Q0-19 38-6" stroke={L} strokeWidth="5" />
    </g>
  ),
  merguez: (
    <g fill="none" strokeLinecap="round">
      <path d="M-57 6 57 6" stroke={D} strokeWidth="5" />
      <path d="M-45 4Q0-8 45 4" stroke={C} strokeWidth="24" />
      <path d="M-43-3Q0-14 39-4" stroke={L} strokeWidth="4" />
    </g>
  ),
  burger: (
    <>
      <circle r="45" fill={D} />
      <circle r="43" cx="-1" cy="-2" fill={C} />
      <path d="M-33-12A35 35 0 0 1-5-36" {...SHINE} />
      <g fill={D}>
        <circle cx="-17" cy="22" r="2.6" />
        <circle cx="19" cy="-17" r="2.6" />
        <circle cx="1" cy="5" r="2.2" />
        <circle cx="33" cy="9" r="2.4" />
      </g>
    </>
  ),
  drumstick: (
    <>
      <path d="M26 0H54" stroke={D} strokeWidth="13" />
      <circle cx="57" cy="-6" r="8" fill={D} />
      <circle cx="57" cy="6" r="8" fill={D} />
      <path
        d="M-64 0C-64-25-44-34-22-33C6-32 18-14 38-9Q43 0 38 9C18 14 6 32-22 33C-44 34-64 25-64 0Z"
        fill={C}
      />
      <path d="M-53-8C-49-20-38-25-22-24" {...SHINE} />
    </>
  ),
  thigh: (
    <>
      <path
        d="M-52-6C-50-30-28-42-4-39C22-41 50-32 52-6C54 16 40 36 14 38C-8 43-28 38-42 26C-50 18-53 8-52-6Z"
        fill={C}
      />
      <path d="M-42-8C-38-22-26-29-10-29" {...SHINE} />
      <path d="M36-14C41-4 40 8 33 17" {...SHINE} stroke={D} strokeWidth="4" />
    </>
  ),
  chop: (
    <>
      <path d="M2-14Q30-34 55-31" fill="none" stroke={D} strokeWidth="13" strokeLinecap="round" />
      <path
        d="M-60 6C-60-18-44-32-22-32C2-32 18-18 17 3C16 26 0 39-22 39C-46 39-60 28-60 6Z"
        fill={L}
      />
      <path
        d="M-52 7C-52-12-39-24-21-24C-3-24 9-13 8 3C7 21-5 31-22 31C-41 31-52 23-52 7Z"
        fill={C}
      />
    </>
  ),
  steak: (
    <>
      <path
        d="M-66 4C-67-22-46-38-18-37C12-42 48-40 62-20C72-2 66 24 46 33C22 43-20 41-42 35C-58 30-66 20-66 4Z"
        fill={L}
      />
      <path
        d="M-58 6C-59-14-42-28-18-28C12-33 46-33 58-17C66-2 60 22 43 30C20 38-18 37-40 31C-52 27-58 18-58 6Z"
        fill={C}
      />
      <path d="M-44 10Q-4-6 48 2" {...SHINE} stroke={D} strokeWidth="3" />
    </>
  ),
  skewer: (
    <>
      <path d="M-84 0H84" stroke="#e9cfa6" strokeWidth="5" strokeLinecap="round" />
      <g fill={C}>
        <rect x="-71" y="-19" width="34" height="38" rx="4" />
        <rect x="-17" y="-19" width="34" height="38" rx="4" />
        <rect x="37" y="-19" width="34" height="38" rx="4" />
      </g>
      <g fill={D}>
        <rect x="-35" y="-17" width="16" height="34" rx="6" />
        <rect x="19" y="-17" width="16" height="34" rx="6" />
      </g>
      <path d="M-66-14H-42M-12-14H12M42-14H66" {...SHINE} strokeWidth="4" />
    </>
  ),
  mushroom: (
    <>
      <circle r="42" fill={C} />
      <circle r="33" fill={D} />
      <g stroke={C} strokeWidth="1.8">
        {GILLS.map((a) => (
          <path key={a} d="M14 0H31" transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="12" fill={L} />
      <path d="M-31-21A38 38 0 0 1-8-37" {...SHINE} strokeWidth="4" />
    </>
  ),
  corn: (
    <>
      <rect x="-56" y="-25" width="112" height="50" rx="15" fill={D} />
      <g stroke={C} strokeWidth="9.5" strokeDasharray="8.6 2">
        <path d="M-47-16.5H47" stroke={L} />
        <path d="M-53-5.5H53" stroke={L} />
        <path d="M-53 5.5H53" />
        <path d="M-47 16.5H47" />
      </g>
    </>
  ),
  pepper: (
    <>
      <path d="M0-24V-36" stroke={D} strokeWidth="9" strokeLinecap="round" />
      <path
        d="M0-27C-16-37-45-31-45-5C-45 18-34 38-19 38C-10 38-8 33 0 33C8 33 10 38 19 38C34 38 45 18 45-5C45-31 16-37 0-27Z"
        fill={C}
      />
      <path d="M-34-6C-34-15-29-20-21-21" {...SHINE} />
    </>
  ),
};

const SHAPES = Object.keys(BODY) as Shape[];

export function ArtDefs() {
  return (
    <svg className={s.defs} width="0" height="0" aria-hidden="true">
      <defs>
        {SHAPES.map((id) => (
          <g key={id} id={`bbq-${id}`}>
            {BODY[id]}
          </g>
        ))}
        {SHAPES.map((id) => (
          <g key={id} id={`bbq-${id}-marks`} strokeLinecap="round" strokeWidth="6">
            {MARKS[id].map(([x, y, h]) => (
              <path
                key={x}
                pathLength="1"
                strokeDasharray="1 1"
                d={`M${x - h / 2} ${y + h}L${x + h / 2} ${y - h}`}
              />
            ))}
          </g>
        ))}
      </defs>
    </svg>
  );
}

const tint = ([c, l, d]: Food["raw"]) => ({ "--c": c, "--l": l, "--d": d }) as CSSProperties;

/** One piece of food: raw below, grilled above, marks on top. */
export function Piece({ food }: { food: Food }) {
  return (
    <g data-part="drop">
      <g data-part="flip">
        <use href={`#bbq-${food.shape}`} style={tint(food.raw)} />
        <use href={`#bbq-${food.shape}`} style={tint(food.done)} data-part="done" />
        <use href={`#bbq-${food.shape}-marks`} className={s.marks} data-part="marks" />
      </g>
    </g>
  );
}

export function Thumb({ food }: { food: Food }) {
  const [w, h] = SIZE[food.shape];
  const box = Math.max(w, h, 112) + 6;
  return (
    <svg className={s.thumb} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} aria-hidden="true">
      <Piece food={food} />
    </svg>
  );
}
