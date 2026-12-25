import type { Ref } from "react";
import s from "./dash-car.module.css";

// The van faces left on a 1080 x 430 stage. An empty battery sits at FLOOR, a full one at ROOF.
export const FLOOR = 372;
export const ROOF = 74;

const FULL =
  "M118 352C109 332 111 292 126 264C140 240 170 231 202 221L281 113C300 87 326 76 366 76H786V372H721A72 72 0 0 0 579 372H341A72 72 0 0 0 199 372H136C124 372 121 364 118 352Z";
const DOOR =
  "M410 96H566Q574 96 574 104V344Q574 352 566 352H410Q402 352 402 344V104Q402 96 410 96Z";
const GATE = "M786 76C806 78 818 96 819 122L824 340Q824 352 812 352H786Z";
const CAB_WINDOW = "M230 220L296 126Q307 112 325 112H376Q386 112 386 122V210Q386 220 376 220Z";
const REAR_WINDOW =
  "M606 112H750Q764 112 764 126V206Q764 220 750 220H606Q594 220 594 208V124Q594 112 606 112Z";
const DOOR_WINDOW =
  "M428 112H548Q560 112 560 124V208Q560 220 548 220H428Q416 220 416 208V124Q416 112 428 112Z";

export type VanProps = {
  doorOpen: boolean;
  gateOpen: boolean;
  lights: boolean;
  charging: boolean;
  driving: boolean;
  temp: number;
  rearSoft: boolean;
  level: number;
  wheel: "front" | "rear" | null;
  onDoor: () => void;
  onGate: () => void;
  onLights: () => void;
  liquidRef: Ref<SVGPathElement>;
  surfaceRef: Ref<SVGPathElement>;
  bubblesRef: Ref<SVGGElement>;
  cableRef: Ref<SVGPathElement>;
  pulseRef: Ref<SVGPathElement>;
  plugRef: Ref<SVGGElement>;
  targetY: number;
  targetOn: boolean;
};

/** Seats, crates, battery and wheel, drawn once and used twice: lit through the door, engraved in the energy. */
function Cargo() {
  return (
    <g>
      <path d="M322 318V262Q322 250 334 250H372Q384 250 384 262V270M384 300V196Q384 182 372 184L364 186Q354 189 355 200L362 250" />
      <path d="M276 240L250 196M262 188L240 206M276 240L290 300" />
      <rect x="430" y="262" width="66" height="60" rx="4" />
      <path d="M430 280H496M456 262V280M470 262V280" />
      <rect x="502" y="246" width="56" height="76" rx="4" />
      <path d="M502 268H558M524 246V268M536 246V268" />
      <rect x="440" y="214" width="46" height="42" rx="4" />
      <path d="M440 228H486" />
      <path d="M612 322V262Q612 254 620 254H692Q700 254 700 262V290M620 254L628 230H686L692 254" />
      <rect x="722" y="226" width="54" height="48" rx="4" />
      <path d="M722 242H776" />
    </g>
  );
}

function Cells() {
  return (
    <g>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={350 + i * 28} y="334" width="22" height="26" rx="4" />
      ))}
    </g>
  );
}

function Wheel({
  x,
  hot,
  soft,
  driving,
}: {
  x: number;
  hot: boolean;
  soft: boolean;
  driving: boolean;
}) {
  return (
    <g transform={`translate(${x} 362)`}>
      <g className={s.tyre} data-soft={soft}>
        <circle r="58" className={s.rubber} />
        <circle r="54" className={s.tread} />
      </g>
      <circle r="38" className={s.rim} />
      <g className={s.spokes} data-on={driving}>
        <circle r="31" className={s.hub} />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} r="5" cy="-20" transform={`rotate(${a})`} className={s.hole} />
        ))}
        <circle r="8" className={s.cap} />
      </g>
      <circle r="66" className={s.wheelRing} data-on={hot} />
    </g>
  );
}

export function Van(p: VanProps) {
  const heat = Math.min(1, Math.max(0, (p.temp - 20) / 8));
  const cold = Math.min(1, Math.max(0, (20 - p.temp) / 4));
  return (
    <svg
      className={s.van}
      viewBox="0 0 1080 430"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={`A small electric van seen from the side. Side door ${p.doorOpen ? "open" : "closed"}, tailgate ${p.gateOpen ? "open" : "closed"}, lights ${p.lights ? "on" : "off"}.`}
      data-charging={p.charging}
      data-driving={p.driving}
    >
      <defs>
        <linearGradient id="bay-paint" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbfbf3" />
          <stop offset="0.16" stopColor="#e9eadf" />
          <stop offset="0.52" stopColor="#cfd1c4" />
          <stop offset="0.56" stopColor="#dcded1" />
          <stop offset="1" stopColor="#83867a" />
        </linearGradient>
        <linearGradient
          id="bay-energy"
          x1="0"
          y1={p.level}
          x2="0"
          y2={FLOOR + 40}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" className={s.energyLight} />
          <stop offset="0.16" className={s.energyTop} />
          <stop offset="0.5" className={s.energyTop} />
          <stop offset="1" className={s.energyLow} />
        </linearGradient>
        <linearGradient id="bay-glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8f9a94" stopOpacity="0.55" />
          <stop offset="0.45" stopColor="#3b443f" stopOpacity="0.5" />
          <stop offset="1" stopColor="#141815" stopOpacity="0.55" />
        </linearGradient>
        <linearGradient id="bay-beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0.62" />
          <stop offset="0.35" stopColor="#fff3c4" stopOpacity="0.2" />
          <stop offset="1" stopColor="#fff3c4" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="bay-lamp">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ff9d5c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bay-floor">
          <stop offset="0" className={s.floorIn} />
          <stop offset="1" className={s.floorOut} />
        </radialGradient>
        <radialGradient id="bay-shadow">
          <stop offset="0" stopColor="#000" stopOpacity="0.95" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <path id="bay-liquid" ref={p.liquidRef} d="M60 259H900V400H60Z" />
        <clipPath id="bay-level">
          <use href="#bay-liquid" />
        </clipPath>
        <clipPath id="bay-shell">
          <path d={`${FULL}${DOOR}`} clipRule="evenodd" />
        </clipPath>
        <clipPath id="bay-door">
          <path d={DOOR} />
        </clipPath>
        <clipPath id="bay-gate">
          <path d={GATE} />
        </clipPath>
        <clipPath id="bay-body">
          <path d={FULL} />
        </clipPath>
        <g id="bay-cargo">
          <Cargo />
        </g>
        <g id="bay-cells">
          <Cells />
        </g>
      </defs>

      <ellipse cx="520" cy="418" rx="560" ry="46" fill="url(#bay-floor)" className={s.floorGlow} />
      <line x1="0" x2="1080" y1="420.5" y2="420.5" className={s.ground} />
      <line x1="0" x2="1080" y1="420.5" y2="420.5" className={s.road} />
      <ellipse cx="462" cy="421" rx="390" ry="13" fill="url(#bay-shadow)" />

      <g className={s.beam} data-on={p.lights}>
        <path d="M130 262L-150 210V420H40L130 294Z" fill="url(#bay-beam)" className={s.soft} />
        <ellipse cx="0" cy="419" rx="150" ry="5" fill="#fff3c4" opacity="0.3" className={s.soft} />
      </g>

      <g className={s.post}>
        <path d="M934 420V206Q934 184 956 184H978Q1000 184 1000 206V420Z" className={s.postBody} />
        <rect x="946" y="198" width="42" height="56" rx="8" className={s.postScreen} />
        <path d="M969 208L959 228H967L964 244L975 223H967Z" className={s.postBolt} />
        <circle cx="967" cy="286" r="13" className={s.postDock} />
      </g>

      <g className={s.sprung} data-soft={p.rearSoft}>
        {/* What you see through the glass and the open door. */}
        <path d={FULL} className={s.inside} />
        <g clipPath="url(#bay-body)">
          <ellipse
            cx="488"
            cy="120"
            rx="190"
            ry="170"
            fill="url(#bay-lamp)"
            className={s.lamp}
            data-on={p.doorOpen || p.gateOpen}
          />
          <use href="#bay-cargo" className={s.cargo} />
          <rect x="342" y="326" width="240" height="46" className={s.tray} />
        </g>
        <path d="M786 84V352H640V322H786Z" className={s.inside} />

        <path
          d={`${FULL}${DOOR}${CAB_WINDOW}${REAR_WINDOW}`}
          fillRule="evenodd"
          fill="url(#bay-paint)"
        />
        <g clipPath="url(#bay-body)">
          <path d="M100 262H402M574 262H830" className={s.crease} />
          <path d="M262 92Q312 82 380 81H786" className={s.shine} />
          <path d="M112 352H200M340 356H402M574 356H582M718 352H830" className={s.sill} />
          <path d="M392 90V352M216 236V300Q222 344 262 352" className={s.seam} />
        </g>
        <path d={CAB_WINDOW} fill="url(#bay-glass)" />
        <path d={REAR_WINDOW} fill="url(#bay-glass)" />
        <g className={s.air}>
          <path d={CAB_WINDOW} fill="#ff8a3d" opacity={heat * 0.5} />
          <path d={REAR_WINDOW} fill="#ff8a3d" opacity={heat * 0.5} />
          <path d={CAB_WINDOW} fill="#5fb8ff" opacity={cold * 0.5} />
          <path d={REAR_WINDOW} fill="#5fb8ff" opacity={cold * 0.5} />
        </g>
        <path
          d="M300 128L250 206M330 122L268 212M650 118L612 208M676 118L636 212"
          className={s.glint}
        />

        <g clipPath="url(#bay-shell)">
          <g clipPath="url(#bay-level)">
            <rect x="60" y="60" width="840" height="340" fill="url(#bay-energy)" />
            <use href="#bay-cargo" className={s.engraved} />
            <use href="#bay-cells" className={s.engravedCells} />
            <path d={`${CAB_WINDOW}${REAR_WINDOW}M392 90V352`} className={s.engraved} />
            <g ref={p.bubblesRef} className={s.bubbles}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <circle key={i} r={2.5 + (i % 3) * 1.6} cx="-50" cy="0" />
              ))}
            </g>
          </g>
        </g>

        <g key={p.temp} className={s.wisps} data-on={p.temp !== 20}>
          <path d="M262 196C300 176 330 210 380 190" />
          <path d="M604 176C650 156 690 196 758 172" />
          <path d="M604 198C650 178 690 218 758 194" />
        </g>

        {/* Tailgate, hinged at the roof. */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the mouse, the switch in the panel does the same */}
        <g className={s.gate} data-open={p.gateOpen} onClick={p.onGate}>
          <path d={GATE} fill="url(#bay-paint)" />
          <g clipPath="url(#bay-gate)">
            <g className={s.gateEnergy} clipPath="url(#bay-level)">
              <rect x="780" y="60" width="60" height="340" fill="url(#bay-energy)" />
            </g>
          </g>
          <path d="M786 78V352" className={s.seam} />
          <rect
            x="811"
            y="238"
            width="10"
            height="62"
            rx="5"
            className={s.tail}
            data-on={p.lights || p.charging}
          />
        </g>

        {/* Side door, slides back along the rail. */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the mouse, the switch in the panel does the same */}
        <g className={s.door} data-open={p.doorOpen} onClick={p.onDoor}>
          <path d={`${DOOR}${DOOR_WINDOW}`} fillRule="evenodd" fill="url(#bay-paint)" />
          <path d={DOOR_WINDOW} fill="url(#bay-glass)" />
          <path d={DOOR_WINDOW} fill="#ff8a3d" opacity={heat * 0.5} />
          <path d={DOOR_WINDOW} fill="#5fb8ff" opacity={cold * 0.5} />
          <path d="M470 118L432 208M496 118L456 212" className={s.glint} />
          <g clipPath="url(#bay-door)">
            <path d="M402 262H574" className={s.crease} />
            <path d="M402 356V346H574V356Z" className={s.doorSill} />
            <g clipPath="url(#bay-level)">
              <rect x="400" y="60" width="180" height="340" fill="url(#bay-energy)" />
              <g className={s.doorLines}>
                <use href="#bay-cargo" className={s.engraved} />
                <use href="#bay-cells" className={s.engravedCells} />
              </g>
              <path d={DOOR_WINDOW} className={s.engraved} />
            </g>
          </g>
          <path d={DOOR} className={s.doorEdge} />
          <rect x="416" y="238" width="30" height="7" rx="3.5" className={s.handle} />
        </g>
        <rect x="350" y="238" width="30" height="7" rx="3.5" className={s.handle} />

        <g clipPath={p.doorOpen ? "url(#bay-shell)" : "url(#bay-body)"}>
          <path ref={p.surfaceRef} d="M60 259H900" className={s.surface} />
        </g>

        {/* Nose: lamp, mirror, bumper. */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a shortcut for the mouse, the switch in the panel does the same */}
        <g onClick={p.onLights} className={s.headlight} data-on={p.lights}>
          <ellipse cx="135" cy="277" rx="13" ry="21" className={s.lampRing} />
          <ellipse cx="133" cy="277" rx="8.5" ry="15" className={s.lampGlass} />
        </g>
        <path d="M762 338H820Q830 338 830 349T820 360H762Z" className={s.bumper} />
        <path
          d="M108 330Q106 356 126 360H196V346Q196 338 186 338H120Q110 338 108 330Z"
          className={s.bumper}
        />
        <path
          d="M232 226L214 222V194Q214 186 222 186H226Q234 186 234 194V224Z"
          className={s.bumper}
        />
        <circle cx="757" cy="290" r="14" className={s.port} />
      </g>

      <Wheel x={270} hot={p.wheel === "front"} soft={false} driving={p.driving} />
      <Wheel x={650} hot={p.wheel === "rear"} soft={p.rearSoft} driving={p.driving} />

      <g className={s.post}>
        <path
          ref={p.cableRef}
          d="M967 340C967 408 1040 400 1030 330S985 286 967 286"
          className={s.cable}
        />
        <path
          ref={p.pulseRef}
          d="M967 340C967 408 1040 400 1030 330S985 286 967 286"
          className={s.pulse}
        />
        <g ref={p.plugRef} transform="translate(967 286)">
          <circle r="10" className={s.plug} />
          <circle r="3.5" className={s.plugDot} />
        </g>
      </g>

      <g
        className={s.target}
        data-on={p.targetOn}
        transform={`translate(0 ${p.targetY.toFixed(1)})`}
      >
        <line x1="40" x2="880" />
        <circle cx="40" r="4" />
      </g>
    </svg>
  );
}
