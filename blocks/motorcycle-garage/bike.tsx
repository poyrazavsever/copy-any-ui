import type { CSSProperties, ReactNode } from "react";
import type { JobId } from "./garage";
import s from "./motorcycle-garage.module.css";

/*
 * One motorcycle from its left side, the side the chain runs on. Two millimetres to a unit:
 * wheelbase 1,420 mm, 17 inch wheels, steering head at 24.5 degrees.
 */
const FRONT = { x: 230, y: 450, r: 150 };
const REAR = { x: 940, y: 444, r: 156 };
const RIM = 108;
const GEAR = { x: 632, y: 428, r: 20 };
const SPROCKET = 54;

const f = (n: number) => Math.round(n * 10) / 10;

/** The chain is the outer tangent of the two sprockets, closed around both. */
function chainPath() {
  const dx = REAR.x - GEAR.x;
  const dy = REAR.y - GEAR.y;
  const along = Math.atan2(dy, dx);
  const lean = Math.asin((SPROCKET - GEAR.r) / Math.hypot(dx, dy));
  const at = (c: { x: number; y: number }, r: number, a: number) =>
    `${f(c.x + r * Math.cos(a))} ${f(c.y + r * Math.sin(a))}`;
  const up = along - Math.PI / 2 - lean;
  const down = along + Math.PI / 2 + lean;
  return `M${at(GEAR, GEAR.r, up)}L${at(REAR, SPROCKET, up)}A${SPROCKET} ${SPROCKET} 0 1 1 ${at(REAR, SPROCKET, down)}L${at(GEAR, GEAR.r, down)}A${GEAR.r} ${GEAR.r} 0 0 1 ${at(GEAR, GEAR.r, up)}Z`;
}
const CHAIN = chainPath();

const ring = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

function Tyre({ at }: { at: typeof FRONT }) {
  return (
    <>
      <path fillRule="evenodd" d={ring(at.x, at.y, at.r) + ring(at.x, at.y, RIM)} />
      <circle className={s.detail} cx={at.x} cy={at.y} r={RIM + 13} />
    </>
  );
}

const FIVE = [0, 72, 144, 216, 288];

function Wheel({ at, wire }: { at: typeof FRONT; wire?: boolean }) {
  return (
    <g transform={`translate(${at.x} ${at.y})`}>
      <path fillRule="evenodd" d={ring(0, 0, RIM) + ring(0, 0, 94)} />
      {wire
        ? [...FIVE, ...FIVE.map((a) => a + 36)].map((a) => (
            <path
              key={a}
              className={s.detail}
              d="M-14 -14L20 -92M14 -14L-20 -92"
              transform={`rotate(${a})`}
            />
          ))
        : FIVE.map((a) => (
            <path key={a} d="M-11 -20L-15 -95M11 -20L15 -95" transform={`rotate(${a + 14})`} />
          ))}
      <circle r="24" />
    </g>
  );
}

function FrontBrake() {
  return (
    <>
      <path fillRule="evenodd" d={ring(FRONT.x, FRONT.y, 77) + ring(FRONT.x, FRONT.y, 52)} />
      <g transform="translate(230 450) rotate(24.5)">
        <path d="M-9 -150H9V0H-9Z" />
        <path d="M-14 -366H14V-146H-14Z" />
        <circle r="17" />
        <circle r="6" />
      </g>
    </>
  );
}

const Caliper = () => (
  <path
    transform="translate(230 450) rotate(-36)"
    d="M50 -24H84Q94 -24 94 -14V14Q94 24 84 24H50Q42 24 42 16V-16Q42 -24 50 -24ZM54 -10H82M54 10H82"
  />
);

function Yokes() {
  return (
    <g transform="translate(230 450) rotate(24.5)">
      <path d="M18 -350H36V-240H18Z" />
      <path d="M-19 -264H38Q42 -264 42 -260V-246Q42 -242 38 -242H-19Z" />
      <path d="M-19 -358H38Q42 -358 42 -354V-342Q42 -338 38 -338H-19Z" />
    </g>
  );
}

const Bars = () => (
  <>
    <path className={s.open} d="M410 78L398 36" />
    <path d="M360 10L402 6Q410 6 410 14L408 30Q407 37 400 37L366 36Q354 35 354 24Q354 11 360 10Z" />
    <path className={s.tube} d="M386 122L392 92Q394 82 406 82H436" />
    <path className={s.tubeIn} d="M386 122L392 92Q394 82 406 82H436" />
    <path d="M426 72H476Q482 72 482 78V86Q482 92 476 92H426Z" />
    <path className={s.open} d="M412 94C430 106 452 106 478 102" />
  </>
);

/** Frame, swing arm, exhaust and everything else that stays put behind the engine. */
function Frame() {
  return (
    <>
      <path className={s.tube} d="M404 214L664 252L676 430M672 356L858 226" />
      <path className={s.tubeIn} d="M404 214L664 252L676 430M672 356L858 226" />
      <path d="M660 408L704 402L932 428A16 16 0 0 1 932 460L704 450L664 444Z" />
      <path className={s.pipe} d="M486 320C438 320 420 352 424 412C428 486 440 536 502 538H650" />
      <path className={s.pipeIn} d="M486 320C438 320 420 352 424 412C428 486 440 536 502 538H650" />
      <path d="M644 520L668 512H776Q788 512 787 524L784 546Q782 556 772 556H668L644 550Z" />
      <path d="M408 262L430 256L452 372L430 377Z" />
      <path className={s.detail} d="M414 291L436 285M419 319L441 313M425 348L447 342" />
    </>
  );
}

function Barrel() {
  return (
    <g transform="translate(556 386) rotate(-14)">
      <path d="M-48 -64H48V6H-48Z" />
      <path className={s.detail} d="M-48 -50H48M-48 -36H48M-48 -22H48M-48 -8H48" />
      <path d="M-54 -104H54V-64H-54Z" />
      <path d="M54 -96H86Q92 -96 92 -90V-74Q92 -68 86 -68H54Z" />
    </g>
  );
}

const Cases = () => (
  <>
    <path d="M462 386H640Q664 388 676 404L688 436L678 486Q666 516 640 520H506Q474 518 458 496L442 452Q438 440 442 428L452 396Q454 387 462 386Z" />
    <circle cx="542" cy="452" r="50" />
    <circle className={s.detail} cx="542" cy="452" r="36" />
    <path d="M678 470H716Q722 470 722 476T716 482H678Z" />
  </>
);

function Cover() {
  return (
    <path
      transform="translate(556 386) rotate(-14)"
      d="M-46 -104V-116Q-46 -128 -34 -128H34Q46 -128 46 -116V-104ZM-24 -128V-116M0 -128V-116M24 -128V-116"
    />
  );
}

const Filter = () => (
  <>
    <path d="M452 440H488V480Q488 488 480 488H460Q452 488 452 480Z" />
    <path className={s.detail} d="M461 452V478M470 452V478M479 452V478" />
    <path d="M448 432H492V443H448Z" />
  </>
);

const Battery = () => (
  <>
    <path d="M696 262H706V254H696ZM734 262H744V254H734Z" />
    <path d="M690 262H750V306H690Z" />
    <path className={s.detail} d="M690 276H750M698 290H708M732 290H742M737 285V295" />
  </>
);

const PadShape = "M-24 14L-28 -8Q-28 -16 -20 -17Q0 -22 20 -17Q28 -16 28 -8L24 14Q0 8 -24 14Z";
const Pads = () => (
  <g transform="translate(284 411)">
    <path transform="translate(9 -9)" d={PadShape} />
    <path transform="translate(-5 5)" d={PadShape} />
    <path className={s.detail} transform="translate(-5 5)" d="M0 -18V9" />
  </g>
);

function Chain() {
  return (
    <>
      <circle cx={REAR.x} cy={REAR.y} r="48" />
      <circle cx={REAR.x} cy={REAR.y} r="22" />
      {FIVE.map((a) => (
        <circle
          key={a}
          cx={f(REAR.x + 35 * Math.cos((a * Math.PI) / 180))}
          cy={f(REAR.y + 35 * Math.sin((a * Math.PI) / 180))}
          r="5"
        />
      ))}
      <circle cx={GEAR.x} cy={GEAR.y} r="14" />
      <circle cx={GEAR.x} cy={GEAR.y} r="5" />
      <path className={s.chain} d={CHAIN} />
      <path className={s.chainIn} d={CHAIN} />
      <path className={s.links} d={CHAIN} />
    </>
  );
}

function RoadsterBody() {
  return (
    <>
      <path d="M700 230C760 226 800 214 842 196L908 166L936 158L928 186L852 234C812 250 752 258 704 258H652L640 230Z" />
      <path d="M638 184C664 204 700 210 742 204C768 200 780 176 806 170L904 152C918 150 920 162 908 167L842 196C800 214 760 226 700 230H634Z" />
      <path d="M404 186C402 150 428 118 478 112C540 104 590 116 622 150C640 170 652 186 666 204L640 234C560 238 470 238 424 226C410 220 404 204 404 186Z" />
      <path className={s.detail} d="M420 212C490 184 574 188 648 222" />
      <path d="M488 110Q488 102 496 102H526Q534 102 534 109" />
      <path d="M292 126C268 128 260 148 260 164C260 182 268 200 292 202C320 202 338 188 342 164C338 142 320 126 292 126Z" />
      <path className={s.detail} d="M288 127C276 150 276 180 288 201" />
      <path d="M322 122L346 86L362 94L344 128Z" />
    </>
  );
}

function TrailBody() {
  return (
    <>
      <path d="M690 214L900 176L954 178Q962 180 956 187L858 226C808 246 752 254 704 254H652L636 226Z" />
      <path d="M566 150C620 166 700 168 780 162L916 148Q928 148 926 158L916 176C840 192 740 214 636 226L604 200Z" />
      <path d="M420 176C430 142 462 122 510 120C548 118 574 134 592 158L640 226L616 238C550 242 480 242 436 226C420 216 416 196 420 176Z" />
      <path d="M190 268C230 246 290 236 344 246L372 262L356 282C300 268 240 270 196 280Q182 276 190 268Z" />
      <path d="M284 116L344 98L362 184L306 216C286 206 278 150 284 116Z" />
      <circle cx="306" cy="162" r="21" />
    </>
  );
}

function TourerBody() {
  return (
    <>
      <path d="M700 230C760 226 800 214 842 196L908 166L936 158L928 186L852 234C812 250 752 258 704 258H652L640 230Z" />
      <path d="M638 184C664 204 700 210 742 204C768 200 780 180 806 176L904 164C918 162 920 170 908 174L842 200C800 216 760 226 700 230H634Z" />
      <path d="M404 186C402 150 428 118 478 112C540 104 590 116 622 150C640 170 652 186 666 204L640 234C560 238 470 238 424 226C410 220 404 204 404 186Z" />
      <path d="M298 112C322 46 362 2 404 -18C396 30 404 78 424 122L352 140Z" />
      <path d="M250 184C250 142 282 114 320 106L424 122C452 186 448 276 416 344L388 326C364 276 300 246 262 214Q250 200 250 184Z" />
      <path d="M262 166C280 146 304 140 330 144C322 172 300 186 266 188Z" />
      <path d="M770 236H926Q944 236 943 254L938 340Q936 358 918 358H796Q780 358 778 342L768 250Q767 236 770 236Z" />
      <path className={s.detail} d="M770 268H942" />
      <path d="M822 152L830 72Q832 60 844 60H944Q958 60 958 74L954 140Q953 152 940 152Z" />
      <path className={s.detail} d="M828 100H957" />
    </>
  );
}

/** Where a due part goes, in drawing units, and where on the bike its thin lines start. */
const OUT: Record<JobId, { x: number; y: number; from: [number, number][] }> = {
  valves: { x: 34, y: -286, from: [[528, 270]] },
  battery: { x: 160, y: -234, from: [[720, 280]] },
  pads: { x: -180, y: 262, from: [[284, 411]] },
  oil: { x: -36, y: 206, from: [[470, 462]] },
  chain: {
    x: 100,
    y: 224,
    from: [
      [GEAR.x, GEAR.y],
      [REAR.x, REAR.y],
    ],
  },
  tyres: { x: 290, y: 0, from: [] },
};

type State = "home" | "out" | "ticked";

function Part({
  id,
  state,
  dx = OUT[id].x,
  from = OUT[id].from,
  narrow,
  children,
}: {
  id: JobId;
  state: State;
  dx?: number;
  from?: [number, number][];
  /** A shorter way out, for phones. */
  narrow?: number;
  children: ReactNode;
}) {
  const move = { "--x": `${dx}px`, "--y": `${OUT[id].y}px`, "--nx": `${narrow ?? dx}px` };
  return (
    <g data-part={id} data-state={state} style={move as CSSProperties}>
      {from.map(([x, y]) => (
        <g key={x + y * 2} transform={`translate(${x} ${y})`}>
          <g className={s.lead}>
            <path className={s.leadWide} d={`M0 0L${dx} ${OUT[id].y}`} />
            <path className={s.leadNarrow} d={`M0 0L${narrow ?? dx} ${OUT[id].y}`} />
          </g>
        </g>
      ))}
      <g className={s.part}>{children}</g>
    </g>
  );
}

const topAndBottom = (at: typeof FRONT): [number, number][] => [
  [at.x, at.y - at.r],
  [at.x, at.y + at.r],
];

export function ExplodedBike({ stateOf }: { stateOf: (id: JobId) => State }) {
  return (
    <svg className={s.bike} viewBox="-230 -80 1630 815" aria-hidden="true">
      <Wheel at={FRONT} />
      <Wheel at={REAR} />
      <Part id="tyres" state={stateOf("tyres")} dx={-290} narrow={-105} from={topAndBottom(FRONT)}>
        <Tyre at={FRONT} />
      </Part>
      <Part id="tyres" state={stateOf("tyres")} narrow={105} from={topAndBottom(REAR)}>
        <Tyre at={REAR} />
      </Part>
      <Part id="battery" state={stateOf("battery")}>
        <Battery />
      </Part>
      <Frame />
      <Part id="valves" state={stateOf("valves")}>
        <g transform="translate(556 386) rotate(-14)">
          <path
            className={s.valve}
            d="M-22 -104V-62M22 -104V-62M-34 -56L-22 -66L-10 -56ZM10 -56L22 -66L34 -56Z"
          />
        </g>
        <Cover />
      </Part>
      <Barrel />
      <Cases />
      <RoadsterBody />
      <FrontBrake />
      <Yokes />
      <Bars />
      <Part id="pads" state={stateOf("pads")}>
        <Pads />
      </Part>
      <Caliper />
      <Part id="oil" state={stateOf("oil")}>
        <Filter />
      </Part>
      <Part id="chain" state={stateOf("chain")}>
        <Chain />
      </Part>
      <circle cx={REAR.x} cy={REAR.y} r="12" />
    </svg>
  );
}

const BODIES = { roadster: RoadsterBody, trail: TrailBody, tourer: TourerBody };
export type BodyKind = keyof typeof BODIES;

/** The same rolling chassis with another tank, seat and fairing, and numbered dots on the faults. */
export function WholeBike({
  kind,
  label,
  dots,
}: {
  kind: BodyKind;
  label: string;
  dots: [number, number][];
}) {
  const Body = BODIES[kind];
  return (
    <svg className={s.bike} viewBox="70 -30 1036 640" role="img" aria-label={label}>
      <Wheel at={FRONT} wire={kind === "trail"} />
      <Wheel at={REAR} wire={kind === "trail"} />
      <Tyre at={FRONT} />
      <Tyre at={REAR} />
      <Battery />
      <Frame />
      <Cover />
      <Barrel />
      <Cases />
      <Filter />
      <FrontBrake />
      <Yokes />
      <Caliper />
      {kind === "tourer" && <Bars />}
      <Chain />
      <circle cx={REAR.x} cy={REAR.y} r="12" />
      <Body />
      {kind !== "tourer" && <Bars />}
      {dots.map(([x, y], i) => (
        <g key={`${x} ${y}`} className={s.dot} transform={`translate(${x} ${y})`}>
          <circle r="25" />
          <text y="10">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}
