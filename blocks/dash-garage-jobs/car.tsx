import type { Ref } from "react";
import s from "./dash-garage-jobs.module.css";
import type { Body } from "./jobs";

/** Side views at one scale, 1 unit is 1 cm, facing right. x 0 is the middle, y 0 the ground. */
type Shape = {
  body: string;
  glass: string;
  /** Where the pillars cut the glass. */
  pillars: number[];
  doors: string;
  sill: number;
  wheels: [number, number];
  radius: number;
  lamp: string;
  tail: string;
};

export const SHAPES: Record<Body, Shape> = {
  city: {
    body: "M-162-24Q-172-24-172-36V-80Q-172-94-167-106L-155-140Q-151-151-138-151H4Q24-151 39-139L88-100L146-89Q170-83 171-56V-36Q171-24 160-24Z",
    glass: "M-154-104L-143-134Q-141-139-135-139H2Q18-139 29-130L61-104Z",
    pillars: [-66],
    doors: "M-62-104V-34H60Q68-34 68-44V-98",
    sill: 24,
    wheels: [-114, 116],
    radius: 30,
    lamp: "M171-66Q168-80 152-86L134-88Q140-70 171-66Z",
    tail: "M-172-82Q-172-94-168-104H-158L-162-74H-172Z",
  },
  hatch: {
    body: "M-188-24Q-199-24-199-36V-76Q-199-90-191-101L-168-134Q-160-145-145-145H-18Q4-145 20-134L76-98L160-87Q197-81 198-52V-36Q198-24 186-24Z",
    glass: "M-172-101L-153-129Q-150-133-144-133H-19Q-4-133 8-125L46-101Z",
    pillars: [-122, -40],
    doors: "M-118-101V-72Q-92-62-84-34H64Q72-34 72-44V-96M-36-101V-34",
    sill: 24,
    wheels: [-124, 128],
    radius: 32,
    lamp: "M197-62Q192-78 172-85L152-88Q160-68 197-62Z",
    tail: "M-199-78Q-199-90-192-100H-178L-185-70H-199Z",
  },
  saloon: {
    body: "M-216-24Q-228-24-228-36V-82Q-228-96-214-98L-164-103L-116-134Q-104-142-88-142H-16Q6-142 22-132L78-98L184-87Q222-81 224-52V-36Q224-24 212-24Z",
    glass: "M-140-102L-107-124Q-98-130-86-130H-17Q-2-130 10-123L46-102Z",
    pillars: [-44],
    doors: "M-116-102V-74Q-104-62-98-34H66Q74-34 74-44V-96M-40-102V-34",
    sill: 24,
    wheels: [-140, 142],
    radius: 33,
    lamp: "M223-62Q216-78 196-85L172-88Q182-68 223-62Z",
    tail: "M-228-84Q-227-95-214-98L-198-99L-204-74H-228Z",
  },
  estate: {
    body: "M-216-24Q-228-24-228-36V-80Q-228-94-222-106L-206-136Q-200-147-186-147H-16Q6-147 22-135L78-98L184-87Q222-81 224-52V-36Q224-24 212-24Z",
    glass: "M-206-103L-192-131Q-190-135-184-135H-17Q-2-135 10-126L46-103Z",
    pillars: [-128, -44],
    doors: "M-124-103V-74Q-104-62-98-34H66Q74-34 74-44V-96M-40-103V-34",
    sill: 24,
    wheels: [-140, 142],
    radius: 33,
    lamp: "M223-62Q216-78 196-85L172-88Q182-68 223-62Z",
    tail: "M-228-82Q-228-94-222-106H-210L-214-72H-228Z",
  },
  tall: {
    body: "M-206-36Q-218-36-218-48V-96Q-218-110-212-122L-194-156Q-188-168-173-168H-10Q12-168 28-155L78-116L178-104Q214-98 216-66V-48Q216-36 204-36Z",
    glass: "M-196-119L-181-151Q-178-156-172-156H-11Q4-156 16-146L49-119Z",
    pillars: [-122, -40],
    doors: "M-118-119V-86Q-96-76-88-46H64Q72-46 72-56V-114M-36-119V-46",
    sill: 36,
    wheels: [-132, 134],
    radius: 38,
    lamp: "M215-76Q210-94 190-102L168-105Q176-84 215-76Z",
    tail: "M-218-98Q-218-110-212-122H-200L-204-86H-218Z",
  },
  van: {
    body: "M-234-30Q-244-30-244-42V-194Q-244-208-230-208H64Q90-208 106-190L156-128L212-114Q240-106 242-74V-42Q242-30 230-30Z",
    glass: "M42-190H64Q82-190 92-178L132-128H42Z",
    pillars: [],
    doors: "M-222-150H18M30-196V-40H134Q142-40 142-50V-124M-86-196V-40",
    sill: 30,
    wheels: [-150, 158],
    radius: 36,
    lamp: "M241-84Q236-104 214-113L196-117Q202-92 241-84Z",
    tail: "M-244-120H-234V-72H-244Z",
  },
};

function arch({ radius, sill }: Shape, x: number) {
  const r = radius + 6;
  const half = Math.round(Math.sqrt(r * r - (radius - sill) ** 2) * 10) / 10;
  return `M${x - half}-${sill}A${r} ${r} 0 1 1 ${x + half}-${sill}Z`;
}

/** Wheels carry data-wheel so that the driving code can turn them. */
export function CarDrawing({
  body,
  paint,
  picked,
  shell,
}: {
  body: Body;
  paint: string;
  picked: boolean;
  shell?: Ref<SVGGElement>;
}) {
  const shape = SHAPES[body];
  const belt = Number(shape.glass.match(/^M-?\d+-(\d+)/)?.[1] ?? 100);
  return (
    <>
      <g ref={shell}>
        <path
          d={shape.body}
          className={s.paint}
          style={picked ? undefined : { fill: paint }}
          data-picked={picked || undefined}
        />
        <path
          d={`M-300-${shape.sill}H300V-${shape.sill + 13}H-300Z`}
          clipPath={`url(#sill-${body})`}
          className={s.sill}
        />
        <path d={shape.glass} className={s.glass} />
        {shape.pillars.map((x) => (
          <rect
            key={x}
            x={x}
            y={-belt - 38}
            width={8}
            height={38.5}
            className={s.paint}
            style={picked ? undefined : { fill: paint }}
            data-picked={picked || undefined}
          />
        ))}
        <path d={shape.doors} className={s.doors} />
        <path d={shape.lamp} className={s.lamp} />
        <path d={shape.tail} className={s.tail} />
        {shape.wheels.map((x) => (
          <path key={x} d={arch(shape, x)} className={s.arch} />
        ))}
      </g>
      {shape.wheels.map((x) => (
        <g key={x} transform={`translate(${x} ${-shape.radius})`}>
          <g data-wheel={shape.radius}>
            <circle r={shape.radius} className={s.tyre} />
            <circle r={shape.radius * 0.62} className={s.rim} />
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                d={`M0 ${-shape.radius * 0.24}V${-shape.radius * 0.52}`}
                transform={`rotate(${a})`}
                className={s.spoke}
              />
            ))}
          </g>
        </g>
      ))}
    </>
  );
}

/** One clip per body, drawn once for the whole screen. */
export function CarClips() {
  return (
    <svg className={s.defs} aria-hidden="true">
      <defs>
        {(Object.keys(SHAPES) as Body[]).map((id) => (
          <clipPath id={`sill-${id}`} key={id}>
            <path d={SHAPES[id].body} />
          </clipPath>
        ))}
      </defs>
    </svg>
  );
}
