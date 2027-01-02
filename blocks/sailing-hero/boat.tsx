import type { Ref } from "react";
import { drawBoat, type Frame } from "./rig";
import styles from "./sailing-hero.module.css";

const parts = [
  "deck",
  "well",
  "topsides",
  "stripe",
  "water",
  "cabinTop",
  "cabinSide",
  "cabinFront",
  "cabinGlass",
  "mast",
  "boom",
  "stays",
  "body",
  "flag",
] as const;

/** Writes a new frame straight to the paths, past React, sixty times a second. */
export function paintBoat(svg: SVGSVGElement, frame: Frame) {
  const part = (name: string) => svg.querySelector(`[data-part="${name}"]`);
  for (const name of parts) part(name)?.setAttribute("d", frame[name]);
  part("face")?.setAttribute("cx", frame.face[0].toFixed(1));
  part("face")?.setAttribute("cy", frame.face[1].toFixed(1));
  for (const name of ["main", "jib"] as const) {
    const sail = frame[name];
    part(name)?.setAttribute("d", sail.outline);
    part(`${name}-seams`)?.setAttribute("d", sail.seams);
    const cloth = part(`${name}-cloth`);
    if (!cloth) continue;
    cloth.setAttribute("x1", sail.from[0].toFixed(1));
    cloth.setAttribute("y1", sail.from[1].toFixed(1));
    cloth.setAttribute("x2", sail.to[0].toFixed(1));
    cloth.setAttribute("y2", sail.to[1].toFixed(1));
    sail.shades.forEach((shade, i) => {
      cloth.children[i].setAttribute("stop-color", shade);
    });
  }
}

const still = drawBoat(0.6, 15);

function Cloth({ name }: { name: "main" | "jib" }) {
  const sail = still[name];
  return (
    <linearGradient
      id={`sailing-${name}`}
      data-part={`${name}-cloth`}
      gradientUnits="userSpaceOnUse"
      x1={sail.from[0].toFixed(1)}
      y1={sail.from[1].toFixed(1)}
      x2={sail.to[0].toFixed(1)}
      y2={sail.to[1].toFixed(1)}
    >
      {[0, 25, 50, 75, 100].map((offset, i) => (
        <stop key={offset} offset={`${offset}%`} stopColor={sail.shades[i]} />
      ))}
    </linearGradient>
  );
}

function Sail({ name }: { name: "main" | "jib" }) {
  return (
    <>
      <path data-part={name} d={still[name].outline} fill={`url(#sailing-${name})`} />
      <path
        data-part={`${name}-seams`}
        d={still[name].seams}
        fill="none"
        stroke="#7fa6c4"
        strokeOpacity=".5"
        strokeWidth=".7"
      />
    </>
  );
}

export function Boat({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      className={styles.boat}
      viewBox="-170 -320 340 400"
      role="img"
      aria-label="A white sailing boat with one person at the helm"
    >
      <defs>
        <Cloth name="main" />
        <Cloth name="jib" />
        <linearGradient id="sailing-hull" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#c9dbe8" />
        </linearGradient>
        <linearGradient id="sailing-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <pattern id="sailing-ripple" width="60" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 2Q15 .5 30 2T60 2V6Q45 4.5 30 6T0 6Z" fill="#fff" />
        </pattern>
        <mask id="sailing-mirror" maskUnits="userSpaceOnUse" x="-170" y="0" width="340" height="80">
          <g style={{ mixBlendMode: "normal" }}>
            <rect x="-170" y="0" width="340" height="80" fill="url(#sailing-ripple)" />
          </g>
        </mask>
      </defs>

      <g mask="url(#sailing-mirror)" opacity=".34">
        <use href="#sailing-rig" transform="scale(1 -.27)" />
      </g>
      <ellipse cx="0" cy="5" rx="92" ry="6" fill="#0b355c" opacity=".35" />

      <g strokeLinecap="round" strokeLinejoin="round">
        <path data-part="deck" d={still.deck} fill="#eadfca" />
        <path data-part="well" d={still.well} fill="#a98f6b" />
        <path data-part="cabinTop" d={still.cabinTop} fill="#ffffff" />
        <path data-part="cabinSide" d={still.cabinSide} fill="#e6eff5" />
        <path data-part="cabinFront" d={still.cabinFront} fill="#cfdfea" />
        <path data-part="cabinGlass" d={still.cabinGlass} fill="#123a5e" />
        <path data-part="body" d={still.body} fill="none" stroke="#f7c81e" strokeWidth="9" />
        <circle
          data-part="face"
          cx={still.face[0].toFixed(1)}
          cy={still.face[1].toFixed(1)}
          r="3.7"
          fill="#8a5a3c"
        />
        <path data-part="topsides" d={still.topsides} fill="url(#sailing-hull)" />
        <path data-part="stripe" d={still.stripe} fill="#123a5e" />
        <g id="sailing-rig">
          <path
            data-part="stays"
            d={still.stays}
            fill="none"
            stroke="#123a5e"
            strokeOpacity=".55"
            strokeWidth=".8"
          />
          <Sail name="main" />
          <path data-part="boom" d={still.boom} fill="none" stroke="#123a5e" strokeWidth="2.6" />
          <path data-part="mast" d={still.mast} fill="none" stroke="#123a5e" strokeWidth="2.6" />
          <Sail name="jib" />
        </g>
        <path data-part="flag" d={still.flag} fill="#f7c81e" />
        <path
          data-part="water"
          d={still.water}
          fill="none"
          stroke="#ffffff"
          strokeOpacity=".85"
          strokeWidth="2.4"
        />
      </g>

      {/* the wake, behind her to the left */}
      <g className={styles.wake} fill="#ffffff">
        <path d="M84 10Q102 5 116 12Q100 11 82 16Z" opacity=".85" />
        <path d="M-78 2Q-112 -5 -166 -7Q-116 -1 -80 6Z" opacity=".7" />
        <path d="M-60 10Q-104 7 -152 11Q-104 11 -58 14Z" opacity=".5" />
        <path d="M30 17Q-10 16 -52 20Q-8 20 32 20Z" opacity=".45" />
      </g>
    </svg>
  );
}
