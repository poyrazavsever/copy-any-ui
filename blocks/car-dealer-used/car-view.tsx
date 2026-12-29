import type { CSSProperties, ReactNode } from "react";
import s from "./car-dealer-used.module.css";
import type { BodyId, Car } from "./cars";

/** Side views at one scale, 1 unit is about 1 cm, facing right. x 0 is the middle, y 0 the ground. */
type Shape = {
  /** From the rear bottom corner over the roof to the front bottom corner. */
  top: string;
  sill: number;
  wheels: [number, number];
  radius: number;
  glass: string;
  screen: string;
  pillars: number[];
  belt: number;
  seams: string;
  handles: [number, number][];
  lamp: [number, number];
  tail: string;
  extra?: ReactNode;
};

const GLASS = "#22313e";
const DARK = "#1a242d";

const SHAPES: Record<BodyId, Shape> = {
  city: {
    top: "M-172-22C-177-22-179-28-179-36L-180-70C-180-84-178-94-174-102L-160-134C-156-144-149-148-138-149C-100-152-30-153 2-149C24-146 40-138 54-126L88-98C124-94 154-86 167-74C176-66 179-54 179-42L179-34C179-26 175-22 168-22",
    sill: -22,
    wheels: [-112, 122],
    radius: 30,
    glass:
      "M-154-104L-142-131C-140-136-136-138-129-138.5C-95-141-35-141-2-138C14-136 26-131 38-121L60-101Z",
    screen: "M18-146C34-142 44-134 54-126L86-99L74-99L45-123C36-131 26-138 12-141Z",
    pillars: [-64],
    belt: -96,
    seams: "M-60-100V-34C-60-29-56-27-52-27H66C74-27 74-34 74-40V-86L64-100",
    handles: [[-46, -86]],
    lamp: [0, 0],
    tail: "M-180-72C-180-86-178-94-174-102L-164-102L-168-72Z",
  },
  hatch: {
    top: "M-194-22C-199-22-201-28-201-36L-202-72C-202-86-199-94-193-101L-168-132C-160-142-152-145-140-146C-100-149-40-149-8-145C16-142 34-134 50-123L88-97C136-92 172-84 188-72C198-64 201-52 201-42L201-34C201-26 197-22 190-22",
    sill: -22,
    wheels: [-124, 131],
    radius: 31,
    glass:
      "M-170-105L-151-128C-147-133-143-135-136-135.5C-100-138-45-138-14-135C6-132 20-127 34-117L58-100Z",
    screen: "M6-142C24-138 38-131 50-123L86-98L74-98L42-119.5C30-127 18-134 2-137Z",
    pillars: [-118, -36],
    belt: -95,
    seams: "M-32-100V-28M-32-27H70C78-27 78-34 78-40V-84L66-98M-32-27H-74C-80-58-98-70-114-76V-100",
    handles: [
      [-100, -84],
      [-18, -84],
    ],
    lamp: [20, 1],
    tail: "M-202-74C-202-86-199-94-193-101L-174-101L-180-76Z",
  },
  saloon: {
    top: "M-226-22C-231-22-234-28-234-36L-235-80C-235-90-231-96-222-97L-176-101L-128-132C-116-140-104-143-88-143L-30-143C-2-143 16-138 34-127L84-97C148-92 200-84 220-72C231-65 234-54 234-42L234-34C234-26 230-22 223-22",
    sill: -22,
    wheels: [-138, 144],
    radius: 32,
    glass: "M-154-102L-117-127C-108-132-99-133-88-133L-32-133C-10-133 4-129 18-121L52-100Z",
    screen: "M-6-141C12-138 24-133 34-127L82-98L69-98L27-122C16-129 6-133-8-135.5Z",
    pillars: [-46],
    belt: -95,
    seams:
      "M-42-100V-28M-42-27H72C80-27 80-34 80-40V-84L66-98M-42-27H-90C-94-58-112-68-122-74V-100",
    handles: [
      [-112, -84],
      [-28, -84],
    ],
    lamp: [52, 1],
    tail: "M-235-78C-235-90-231-96-222-97L-204-98L-208-78Z",
  },
  estate: {
    top: "M-226-22C-231-22-234-28-234-36L-235-78C-235-88-233-95-228-102L-206-136C-201-144-194-147-184-147C-130-150-60-150-24-146C-2-143 16-137 32-127L82-97C148-92 200-84 220-72C231-65 234-54 234-42L234-34C234-26 230-22 223-22",
    sill: -22,
    wheels: [-138, 144],
    radius: 32,
    glass:
      "M-208-106L-191-131C-188-135-185-137-178-137C-130-139-64-139-30-136C-8-134 4-129 17-120L50-100Z",
    screen: "M-6-142.5C12-138 22-133 32-127L80-98L67-98L25-122C14-129 4-134-10-137Z",
    pillars: [-130, -46],
    belt: -95,
    seams:
      "M-42-100V-28M-42-27H72C80-27 80-34 80-40V-84L66-98M-42-27H-90C-94-58-112-68-126-74V-100",
    handles: [
      [-112, -84],
      [-28, -84],
    ],
    lamp: [52, 1],
    tail: "M-235-76C-235-88-233-95-228-102L-212-102L-218-76Z",
    extra: (
      <path d="M-176-144L-170-151.500H-44L-36-145" fill="none" stroke={DARK} strokeWidth={3.5} />
    ),
  },
  tall: {
    top: "M-214-32C-219-32-221-38-221-46L-222-92C-222-104-219-111-213-118L-188-152C-181-161-173-164-160-165C-110-168-50-168-16-164C6-161 22-154 38-142L78-113C136-109 184-102 204-90C217-82 221-70 221-58L221-44C221-36 217-32 210-32",
    sill: -32,
    wheels: [-132, 136],
    radius: 37,
    glass:
      "M-190-121L-172-147C-168-152-164-154-156-154.5C-110-157-52-157-22-154C-4-152 8-146 21-137L48-116Z",
    screen: "M-2-160.5C14-156 28-149 38-142L76-114L64-114L30-138.5C18-147 8-152-6-155Z",
    pillars: [-124, -44],
    belt: -111,
    seams: "M-40-116V-44M70-114L76-100V-52M-120-116V-90C-104-84-90-72-86-52",
    handles: [
      [-106, -100],
      [-26, -100],
    ],
    lamp: [36, -17],
    tail: "M-222-90C-222-104-219-111-213-118L-198-118L-204-90Z",
    extra: <path d="M-160-162L-154-170H-36L-28-163" fill="none" stroke={DARK} strokeWidth={3.5} />,
  },
  carrier: {
    top: "M-229-24C-234-24-236-30-236-38L-237-92C-237-104-235-112-231-121L-212-158C-207-168-200-172-188-173C-130-177-40-177 2-172C32-168 52-158 72-143L122-107C168-101 206-92 222-79C233-70 236-58 236-44L236-36C236-28 232-24 225-24",
    sill: -24,
    wheels: [-142, 146],
    radius: 33,
    glass:
      "M-212-122L-196-153C-193-159-189-161-182-161.5C-130-165-42-165-4-161C18-158 36-150 52-138L90-110Z",
    screen: "M18-168.5C40-163 56-155 72-143L120-108L106-108L62-139C46-151 32-159 12-163Z",
    pillars: [-134, -40],
    belt: -103,
    seams:
      "M-36-112V-30M-36-29H76C84-29 84-36 84-42V-98L74-110M-36-29H-94C-98-62-114-74-130-78V-112",
    handles: [
      [-116, -92],
      [-22, -92],
    ],
    lamp: [54, -6],
    tail: "M-237-90C-237-104-235-112-231-121L-218-121L-222-90Z",
  },
};

const ids = Object.keys(SHAPES) as BodyId[];

/** Half of the straight line that closes a wheel arch at the height of the sill. */
function arch({ radius, sill }: Shape) {
  const r = radius + 5;
  return { r, half: Math.round(Math.sqrt(r * r - (radius + sill) ** 2) * 10) / 10 };
}

function bodyPath(shape: Shape) {
  const { r, half } = arch(shape);
  const [rear, front] = shape.wheels;
  const cut = (x: number) => `L${x + half} ${shape.sill}A${r} ${r} 0 1 0 ${x - half} ${shape.sill}`;
  return `${shape.top}${cut(front)}${cut(rear)}Z`;
}

/** All six bodies and the wheel, once per page. Every car on it is a <use>. */
export function CarDefs() {
  return (
    <svg className={s.defs} aria-hidden="true" focusable="false">
      <defs>
        {ids.map((id) => {
          const c = SHAPES[id];
          const body = bodyPath(c);
          const { r, half } = arch(c);
          return (
            <g key={id}>
              <clipPath id={`yard-clip-${id}`}>
                <path d={body} />
              </clipPath>
              <g id={`yard-${id}`}>
                {c.wheels.map((x) => (
                  <path
                    key={x}
                    d={`M${x + half} ${c.sill}A${r} ${r} 0 1 0 ${x - half} ${c.sill}Z`}
                    fill={DARK}
                  />
                ))}
                {c.extra}
                <path d={body} fill="var(--paint)" />
                <g clipPath={`url(#yard-clip-${id})`}>
                  <rect x={-250} y={-58} width={500} height={60} fill={DARK} opacity={0.17} />
                  <rect x={-250} y={c.belt} width={500} height={3} fill="#fff" opacity={0.35} />
                  <path d={c.tail} fill="#a82a22" />
                  <rect
                    x={-250}
                    y={c.sill - 9}
                    width={500}
                    height={10}
                    fill={DARK}
                    opacity={0.75}
                  />
                </g>
                <path d={c.glass} fill={GLASS} />
                <path d={c.screen} fill={GLASS} />
                <clipPath id={`yard-glass-${id}`}>
                  <path d={c.glass} />
                </clipPath>
                <g clipPath={`url(#yard-glass-${id})`}>
                  <path
                    d="M-30-80L20-180H48L-2-80ZM-116-80L-66-180H-54L-104-80Z"
                    fill="#fff"
                    opacity={0.13}
                  />
                  {c.pillars.map((x) => (
                    <rect key={x} x={x} y={-180} width={8} height={90} fill="var(--paint)" />
                  ))}
                </g>
                <path d={c.seams} fill="none" stroke={DARK} strokeWidth={2} opacity={0.38} />
                {c.handles.map(([x, y]) => (
                  <rect
                    key={x}
                    x={x}
                    y={y}
                    width={18}
                    height={4.5}
                    rx={2.2}
                    fill={DARK}
                    opacity={0.6}
                  />
                ))}
                <path
                  d="M138-85L158-80C167-77 171-72 173-65L153-69C145-71 140-77 138-85Z"
                  transform={`translate(${c.lamp[0]} ${c.lamp[1]})`}
                  fill="#fdfbe9"
                />
              </g>
            </g>
          );
        })}
        <g id="yard-wheel">
          <circle r={32} fill={DARK} />
          <circle r={21} fill="#dbe2e7" />
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              d="M-5.500-8.500L-7.500-16A18 18 0 0 1 7.500-16L5.500-8.500Z"
              transform={`rotate(${a})`}
              fill="#4b5a66"
            />
          ))}
          <circle r={3} fill="#4b5a66" />
        </g>
      </defs>
    </svg>
  );
}

/** One car. The box is the same for all six bodies, so they always stay in true proportion. */
export function CarView({
  car,
  flip = false,
  dots = "plain",
  className,
}: {
  car: Car;
  flip?: boolean;
  dots?: "plain" | "numbered" | "none";
  className?: string;
}) {
  const { wheels, radius } = SHAPES[car.body];
  return (
    <span
      className={`${s.carView} ${className ?? ""}`}
      style={{ "--paint": car.paint } as CSSProperties}
      aria-hidden="true"
    >
      <svg viewBox="-245 -182 490 188" focusable="false" aria-hidden="true">
        <ellipse cx={0} cy={0} rx={wheels[1] + 78} ry={5} fill={DARK} opacity={0.22} />
        <g transform={flip ? "scale(-1 1)" : undefined}>
          <g data-chassis="">
            <use href={`#yard-${car.body}`} />
          </g>
          {wheels.map((x) => (
            <g key={x} transform={`translate(${x} ${-radius}) scale(${radius / 32})`}>
              <g data-wheel={radius}>
                <use href="#yard-wheel" />
              </g>
            </g>
          ))}
        </g>
      </svg>
      {dots !== "none" &&
        car.faults.map((f, i) => (
          <i
            key={f.text}
            className={dots === "numbered" ? s.numberedDot : s.dot}
            style={{
              left: `${(((flip ? -f.x : f.x) + 245) / 490) * 100}%`,
              top: `${((f.y + 182) / 188) * 100}%`,
            }}
          >
            {dots === "numbered" ? i + 1 : null}
          </i>
        ))}
    </span>
  );
}
