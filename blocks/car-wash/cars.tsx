import type { CSSProperties } from "react";
import s from "./car-wash.module.css";
import type { SizeId } from "./wash";

/** Side views, facing right. The middle of the car is x 0 and the ground is y 0. */
type Shape = {
  box: string;
  body: string;
  glass: string;
  /** Pillars between the windows: x, top and height. */
  pillars: [number, number, number][];
  seams: string;
  handles: [number, number][];
  wheels: [number, number];
  radius: number;
  front: [number, number];
  back: [number, number];
  shine: string;
  glare: string;
  star: [number, number];
};

export const CARS: Record<SizeId, Shape> = {
  small: {
    box: "-150 -170 300 172",
    body: "M-138-38L-140-84C-140-96-138-104-132-112L-118-146C-113-158-104-162-92-162L0-162C22-162 36-154 48-142L78-110C108-106 130-98 138-84C142-76 143-62 143-48L143-38C143-30 138-26 132-26L126.7-26A39 39 0 1 0 49.3-26L-49.3-26A39 39 0 1 0-126.7-26L-130-26C-136-26-138-32-138-38Z",
    glass: "M-116-112L-104-143C-102-149-98-151-91-151L-2-151C14-151 26-145 36-135L60-112Z",
    pillars: [[-26, -152, 42]],
    seams: "M-22-110V-34M56-110C58-92 52-78 44-66",
    handles: [[-44, -94]],
    wheels: [-88, 88],
    radius: 31,
    front: [120, -90],
    back: [-139, -100],
    shine: "M-122-99H92M-88-156H-4",
    glare: "M-74-112L-54-151H-38L-58-112ZM2-112L18-147L28-141L15-112Z",
    star: [40, -146],
  },
  family: {
    box: "-185 -168 370 170",
    body: "M-176-38L-178-78C-178-92-172-100-164-106L-148-146C-144-156-138-160-126-160L8-160C28-160 42-154 56-142L98-106C130-102 158-94 170-82C177-74 179-62 179-48L179-38C179-30 174-26 166-26L153.2-26A42 42 0 1 0 70.8-26L-70.8-26A42 42 0 1 0-153.2-26L-166-26C-174-26-176-30-176-38Z",
    glass: "M-146-108L-133-141C-131-147-127-149-119-149L6-149C22-149 34-144 46-134L77-108Z",
    pillars: [
      [-84, -150, 44],
      [-10, -150, 44],
    ],
    seams: "M-80-106V-56M-6-106V-34M74-106C76-88 70-74 62-62",
    handles: [
      [-104, -90],
      [-30, -90],
    ],
    wheels: [-112, 112],
    radius: 34,
    front: [152, -86],
    back: [-176, -98],
    shine: "M-156-96H118M-122-155H2",
    glare: "M-62-108L-42-149H-24L-44-108ZM18-108L32-143L42-136L30-108Z",
    star: [52, -146],
  },
  van: {
    box: "-205 -224 410 226",
    body: "M-196-40L-196-200C-196-210-190-216-180-216L62-216C84-216 98-208 108-192L146-126C172-120 190-112 195-96C198-84 198-66 198-50L198-40C198-31 193-27 186-27L168.2-27A43 43 0 1 0 83.8-27L-83.8-27A43 43 0 1 0-168.2-27L-186-27C-193-27-196-32-196-40Z",
    glass: "M42-128L42-186C42-192 46-196 52-196L70-196C80-196 86-192 92-182L122-128Z",
    pillars: [],
    seams: "M32-210V-34M-90-206V-84M-196-118H32",
    handles: [
      [44, -106],
      [6, -106],
    ],
    wheels: [-126, 126],
    radius: 35,
    front: [176, -104],
    back: [-196, -132],
    shine: "M-186-128H24M-178-209H60",
    glare: "M54-128L74-196H88L72-128Z",
    star: [96, -198],
  },
};

export function CarClips({ size }: { size: SizeId }) {
  return (
    <clipPath id="lather-body">
      <path d={CARS[size].body} />
    </clipPath>
  );
}

/** The clean car. Every layer of dirt, foam and wax goes on top of this one. */
export function Car({ size, rolling = false }: { size: SizeId; rolling?: boolean }) {
  const c = CARS[size];
  return (
    <>
      {c.wheels.map((x) => (
        <circle
          key={x}
          cx={x}
          cy={-c.radius}
          r={c.radius + 8.5}
          className={s.inside}
          clipPath="url(#lather-sill)"
        />
      ))}
      <path d={c.body} className={s.paint} />
      <path d={c.glass} className={s.glass} />
      {c.pillars.map(([x, y, h]) => (
        <rect key={x} x={x} y={y} width={8} height={h} className={s.paint} />
      ))}
      <path d={c.seams} className={s.seam} />
      {c.handles.map(([x, y]) => (
        <rect key={x} x={x} y={y} width={17} height={5} rx={2.5} className={s.handle} />
      ))}
      <rect x={c.front[0]} y={c.front[1]} width={18} height={12} rx={5} className={s.headlight} />
      <rect x={c.back[0]} y={c.back[1]} width={9} height={24} rx={3} className={s.taillight} />
      <CarWheels size={size} rolling={rolling} />
    </>
  );
}

export function CarWheels({ size, rolling = true }: { size: SizeId; rolling?: boolean }) {
  const c = CARS[size];
  return (
    <>
      {c.wheels.map((x) => (
        <g key={x} transform={`translate(${x} ${-c.radius})`}>
          <g
            className={rolling ? s.wheel : undefined}
            style={
              {
                "--round": `${Math.round((1280 / (2 * Math.PI * c.radius)) * 360)}deg`,
              } as CSSProperties
            }
          >
            <circle r={c.radius} className={s.tyre} />
            <circle r={c.radius * 0.62} className={s.rim} />
            {[0, 72, 144, 216, 288].map((a) => (
              <rect
                key={a}
                x={-3}
                y={-c.radius * 0.56}
                width={6}
                height={c.radius * 0.5}
                rx={2}
                className={s.spoke}
                transform={`rotate(${a})`}
              />
            ))}
            <circle r={c.radius * 0.16} className={s.tyre} />
          </g>
        </g>
      ))}
    </>
  );
}
