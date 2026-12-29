"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Fabric } from "./data";
import { clothFill } from "./fabrics";

/** The armchair, seen from the front and a little above. Left parts are mirrored for the right side. */
const BACK = "M266 570L246 214C244 118 330 82 500 82S756 118 754 214L734 570Z";
const INNER = "M258 470L334 396L326 545L266 626Z";
const ROLL = "M150 400L234 344A58 58 0 0 1 316 426L260 510Z";
const FACE =
  "M127 455A78 78 0 0 1 283 455C283 508 264 522 264 568V792H156V568C156 522 127 508 127 455Z";
const RAIL = "M262 688H738V792H262Z";

const SEAT = {
  top: "M272 616C268 600 280 590 290 574L322 532Q330 520 350 518Q500 503 650 518Q670 520 678 532L710 574C720 590 732 600 728 616Q500 636 272 616Z",
  box: "M272 616Q500 636 728 616V682Q726 698 710 698Q500 708 290 698Q274 698 272 682Z",
  edge: "M272 616Q500 636 728 616",
  hem: "M272 682Q274 698 290 698Q500 708 710 698Q726 698 728 682",
};
const SAGGED = {
  top: "M272 624C268 606 284 592 294 578L324 542Q334 532 352 534Q500 566 648 534Q668 532 676 542L706 578C718 592 734 606 728 624Q640 634 500 660Q360 634 272 624Z",
  box: "M272 624Q360 634 500 660Q640 634 728 624V684Q726 699 710 699Q500 716 290 699Q274 699 272 684Z",
  edge: "M272 624Q360 634 500 660Q640 634 728 624",
  hem: "M272 684Q274 699 290 699Q500 716 710 699Q726 699 728 684",
};

/** Deep buttoning: each button, the folds that run from it, and the puff of cloth below it. */
const row = (y: number, xs: number[]) => xs.map((x) => ({ x, y }));
const BUTTONS = [
  ...row(180, [380, 500, 620]),
  ...row(275, [320, 440, 560, 680]),
  ...row(370, [380, 500, 620]),
  ...row(465, [440, 560]),
];
const fold = (x: number, y: number, dx: number) =>
  `M${x} ${y}Q${x + dx * 0.42} ${y + 54} ${x + dx} ${y + 95}`;
const foldsOf = ({ x, y }: { x: number; y: number }) => {
  let d = fold(x, y, -60) + fold(x, y, 60);
  if (y === 180) d += `M${x} ${y}Q${x + (x - 500) * 0.02} 130 ${x + (x - 500) * 0.1} 106`;
  if (y === 275 && x === 320) d += `M320 275Q284 268 257 263M320 275Q300 200 296 146`;
  if (y === 275 && x === 680) d += `M680 275Q716 268 743 263M680 275Q700 200 704 146`;
  if (y === 275 && x === 320) d += "M320 275Q346 222 380 180";
  if (y === 275 && x === 680) d += "M680 275Q654 222 620 180";
  return d;
};
const PLEATS = [0, 45, 90, 135, 180, 225, 270, 315];

const MIRROR = "matrix(-1 0 0 1 1000 0)";

function Pipe({ d, colour, frayed }: { d: string; colour: string; frayed?: boolean }) {
  const dash = frayed ? "120 7 60 16 200 4" : undefined;
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path
        d={d}
        stroke="#120a06"
        strokeOpacity=".28"
        strokeWidth="13"
        transform="translate(1 3)"
      />
      <path d={d} stroke={colour} strokeWidth="8" strokeDasharray={dash} strokeLinecap="butt" />
      {!frayed && (
        <path
          d={d}
          stroke="#fff"
          strokeOpacity=".34"
          strokeWidth="2"
          transform="translate(-1 -1.500)"
        />
      )}
    </g>
  );
}

function Button({ x, y, r, colour }: { x: number; y: number; r: number; colour: string }) {
  return (
    <g data-button={x} style={{ transformOrigin: `${x}px ${y}px` }}>
      <circle cx={x} cy={y + 1} r={r + 6} fill="#120a06" fillOpacity=".3" />
      <circle cx={x} cy={y} r={r} fill={colour} />
      <circle cx={x - r * 0.28} cy={y - r * 0.32} r={r * 0.36} fill="#fff" fillOpacity=".3" />
    </g>
  );
}

function Arm({ fabric, worn }: { fabric: Fabric; worn?: boolean }) {
  return (
    <>
      <path d={INNER} fill={clothFill(fabric, "inner")} />
      <path d={INNER} fill="url(#uph-shade-inner)" />
      <path d={ROLL} fill={clothFill(fabric, "roll")} />
      <path d={ROLL} fill="url(#uph-shade-roll)" />
      <path
        d="M234 344A58 58 0 0 1 316 426"
        fill="none"
        stroke="#120a06"
        strokeOpacity=".4"
        strokeWidth="5"
      />
      <g>
        <path d={FACE} fill={clothFill(fabric)} />
        <path d={FACE} fill="url(#uph-shade-face)" />
        <Pipe d={FACE} colour={fabric.pipe} frayed={worn} />
        <g stroke="#120a06" strokeOpacity=".3" strokeWidth="4" strokeLinecap="round" fill="none">
          {PLEATS.map((a) => (
            <path key={a} d="M205 437Q208 420 205 402" transform={`rotate(${a} 205 455)`} />
          ))}
        </g>
      </g>
    </>
  );
}

/** All the cloth of one chair: panels, shading, folds, piping and buttons. */
function Covering({ fabric, worn }: { fabric: Fabric; worn?: boolean }) {
  const seat = worn ? SAGGED : SEAT;
  const buttons = worn ? BUTTONS.filter((b) => !(b.y === 465 && b.x === 440)) : BUTTONS;
  const sheen = fabric.weave === "velvet" ? 2.1 : 1;
  return (
    <>
      <path d={BACK} fill={clothFill(fabric)} />
      <path d={BACK} fill="url(#uph-shade-back)" />
      <path d={BACK} fill="url(#uph-shade-low)" />
      <g fill="url(#uph-puff)" opacity={Math.min(1, 0.55 * sheen)}>
        <ellipse data-fold={440} cx="440" cy="142" rx="50" ry="42" />
        <ellipse data-fold={560} cx="560" cy="142" rx="50" ry="42" />
        {BUTTONS.map((b) => (
          <ellipse
            key={`${b.x}-${b.y}`}
            data-fold={b.x}
            cx={b.x - 6}
            cy={b.y + 88}
            rx="46"
            ry="70"
          />
        ))}
      </g>
      {buttons.map((b) => (
        <g key={`${b.x}-${b.y}`} data-fold={b.x} fill="none" strokeLinecap="round">
          <path d={foldsOf(b)} stroke="#120a06" strokeOpacity=".13" strokeWidth="17" />
          <path d={foldsOf(b)} stroke="#120a06" strokeOpacity=".42" strokeWidth="4" />
          <path
            d={foldsOf(b)}
            stroke="#fff"
            strokeOpacity={0.16 * sheen}
            strokeWidth="5"
            transform="translate(7 3)"
          />
        </g>
      ))}
      <Pipe d={BACK} colour={fabric.pipe} frayed={worn} />
      {buttons.map((b) => (
        <Button key={`${b.x}-${b.y}`} x={b.x} y={b.y} r={12} colour={fabric.pipe} />
      ))}

      <path d="M262 604H738V700H262Z" fill="#1c100a" />
      <path d={RAIL} fill={clothFill(fabric)} />
      <path d={RAIL} fill="url(#uph-shade-rail)" />
      <Pipe d="M262 790H738" colour={fabric.pipe} frayed={worn} />

      <Arm fabric={fabric} worn={worn} />
      <g transform={MIRROR}>
        <Arm fabric={fabric} worn={worn} />
      </g>
      <Button x={205} y={455} r={15} colour={fabric.pipe} />
      <Button x={795} y={455} r={15} colour={fabric.pipe} />
      <path d={FACE} transform={MIRROR} fill="#120a06" fillOpacity=".14" />

      <path d={seat.box} fill={clothFill(fabric)} />
      <path d={seat.box} fill="url(#uph-shade-box)" />
      <path d={seat.top} fill={clothFill(fabric, "top")} />
      <path d={seat.top} fill="url(#uph-shade-top)" />
      <Pipe d={seat.hem} colour={fabric.pipe} frayed={worn} />
      <Pipe d={seat.edge} colour={fabric.pipe} frayed={worn} />
      <g fill="none" stroke="#120a06" strokeLinecap="round" strokeWidth="4" strokeOpacity=".22">
        <path d="M284 634Q296 650 292 676M716 634Q704 650 708 676" />
      </g>
    </>
  );
}

function Legs() {
  const front = (
    <g>
      <path d="M-27 792H27V814H-27Z" fill="#4a2a1b" />
      <path d="M-19 814C-31 842 -16 862 -13 886H13C16 862 31 842 19 814Z" fill="#5c3522" />
      <path d="M-13 816C-23 842 -11 862 -8 886H-3C-6 860 -12 842 -5 816Z" fill="#8a5a3c" />
      <path d="M-22 812H22V819H-22Z" fill="#35190f" />
      <circle cy="917" r="14" fill="#2b2420" />
      <path d="M-15 884H15L11 908H-11Z" fill="#c79a3f" />
      <path d="M-15 884H-6L-5 908H-11Z" fill="#ecca78" />
    </g>
  );
  return (
    <>
      <path d="M296 780H330L322 884H306ZM670 780H704L694 884H678Z" fill="#2d180f" />
      <path d="M156 780H844V800H156Z" fill="#23130c" />
      <g transform="translate(210 0)">{front}</g>
      <g transform="translate(790 0)">{front}</g>
    </>
  );
}

/** Shading shared by all chairs. Light comes from the upper left. */
export function ChairDefs() {
  const ink = "#120a06";
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="uph-shade-back">
          <stop stopColor="#fff" stopOpacity=".1" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".7" stopColor={ink} stopOpacity=".06" />
          <stop offset="1" stopColor={ink} stopOpacity=".34" />
        </linearGradient>
        <linearGradient id="uph-shade-low" x2="0" y2="1">
          <stop offset=".5" stopColor={ink} stopOpacity="0" />
          <stop offset=".92" stopColor={ink} stopOpacity=".5" />
        </linearGradient>
        <linearGradient id="uph-shade-inner" x1="1" x2="0" y2="1">
          <stop stopColor={ink} stopOpacity=".5" />
          <stop offset="1" stopColor={ink} stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="uph-shade-roll" x1=".15" y1=".1" x2=".8" y2=".9">
          <stop stopColor={ink} stopOpacity=".12" />
          <stop offset=".3" stopColor="#fff" stopOpacity=".3" />
          <stop offset="1" stopColor={ink} stopOpacity=".42" />
        </linearGradient>
        <linearGradient id="uph-shade-face" x2=".5" y2="1">
          <stop stopColor="#fff" stopOpacity=".12" />
          <stop offset="1" stopColor={ink} stopOpacity=".2" />
        </linearGradient>
        <linearGradient id="uph-shade-rail" x2="0" y2="1">
          <stop offset=".08" stopColor={ink} stopOpacity=".6" />
          <stop offset=".5" stopColor={ink} stopOpacity=".2" />
          <stop offset="1" stopColor={ink} stopOpacity=".26" />
        </linearGradient>
        <linearGradient id="uph-shade-box" x2="0" y2="1">
          <stop stopColor={ink} stopOpacity=".05" />
          <stop offset="1" stopColor={ink} stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="uph-shade-top" x2="0" y2="1">
          <stop stopColor={ink} stopOpacity=".34" />
          <stop offset=".45" stopColor="#fff" stopOpacity=".1" />
          <stop offset="1" stopColor="#fff" stopOpacity=".2" />
        </linearGradient>
        <radialGradient id="uph-puff">
          <stop stopColor="#fff" stopOpacity=".4" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id="uph-outline">
          <path d={BACK} strokeWidth="10" />
          <path d={INNER} />
          <path d={ROLL} />
          <path d={FACE} />
          <path d={RAIL} />
          <path d={SEAT.box} />
          <path d={SEAT.top} />
          <path d={INNER} transform={MIRROR} />
          <path d={ROLL} transform={MIRROR} />
          <path d={FACE} transform={MIRROR} />
        </clipPath>
      </defs>
    </svg>
  );
}

const PULL = 1000;
const POP = 360;
const pullEase = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const popEase = (t: number) => 1 + 3.6 * (t - 1) ** 3 + 2.6 * (t - 1) ** 2;
/** Where the hem is: it leans, because the hand pulls from the top. */
const hemPath = (x: number) => `M${x + 46} 40C${x + 70} 330 ${x - 26} 560 ${x - 44} 840`;

/** One cloth laid over the last one. The hem runs left to right, then each button sinks in behind it. */
function Layer({ id, fabric, moving, onDone }: LayerProps) {
  const root = useRef<SVGGElement>(null);
  const clip = `uph-pull-${id}`;

  useLayoutEffect(() => {
    const el = root.current;
    if (!moving || !el) return;
    const hem = [...el.querySelectorAll<SVGPathElement>("[data-hem]")];
    const edge = el.querySelector<SVGPathElement>("[data-edge]");
    const loose = el.querySelector<SVGGElement>("[data-loose]");
    const tied = [...el.querySelectorAll<SVGElement>("[data-button], [data-fold]")].map((node) => ({
      node,
      x: Number(node.dataset.button ?? node.dataset.fold),
      button: "button" in node.dataset,
      at: 0,
    }));
    let frame = 0;
    let start = 0;
    const draw = (now: number) => {
      start ||= now;
      const t = now - start;
      const p = Math.min(1, t / PULL);
      const x = 50 + 950 * pullEase(p);
      const line = hemPath(x);
      edge?.setAttribute("d", `${line}L-100 960V40Z`);
      for (const h of hem) h.setAttribute("d", line);
      if (loose) {
        loose.setAttribute("transform", `translate(${x} 0)`);
        loose.setAttribute("opacity", String(Math.max(0, Math.min(1, 6 * p, 5 * (1 - p)))));
      }
      let open = p < 1;
      for (const b of tied) {
        if (!b.at && x > b.x + 80) b.at = now;
        const q = b.at ? Math.min(1, (now - b.at) / POP) : 0;
        if (q < 1) open = true;
        if (b.button) b.node.style.transform = `scale(${q ? Math.max(0, popEase(q)) : 0})`;
        else b.node.style.opacity = String(Math.min(1, q * 1.6));
      }
      if (open) frame = requestAnimationFrame(draw);
      else onDone(id);
    };
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [id, moving, onDone]);

  return (
    <g ref={root}>
      {moving && (
        <clipPath id={clip}>
          <path data-edge="" />
        </clipPath>
      )}
      <g clipPath={moving ? `url(#${clip})` : undefined}>
        <Covering fabric={fabric} />
      </g>
      {moving && (
        <g clipPath="url(#uph-outline)" fill="none">
          <g
            data-loose=""
            stroke="#120a06"
            strokeLinecap="round"
            strokeOpacity=".3"
            strokeWidth="6"
          >
            <path d="M20 170Q-60 176 -170 150M24 300Q-70 316 -210 292M6 440Q-90 446 -190 424" />
            <path d="M-20 572Q-110 566 -250 580M-34 660Q-120 662 -210 654M-40 740Q-110 738 -190 744" />
          </g>
          <path
            data-hem=""
            stroke="#120a06"
            strokeOpacity=".2"
            strokeWidth="80"
            transform="translate(34 6)"
          />
          <path data-hem="" stroke={fabric.ground} strokeWidth="46" transform="translate(12 0)" />
          <path
            data-hem=""
            stroke="#120a06"
            strokeOpacity=".26"
            strokeWidth="16"
            transform="translate(28 0)"
          />
          <path
            data-hem=""
            stroke="#fff"
            strokeOpacity=".42"
            strokeWidth="9"
            transform="translate(4 0)"
          />
          <path
            data-hem=""
            stroke="#120a06"
            strokeOpacity=".3"
            strokeWidth="4"
            transform="translate(-11 0)"
          />
        </g>
      )}
    </g>
  );
}

type LayerProps = {
  id: number;
  fabric: Fabric;
  moving: boolean;
  onDone: (id: number) => void;
};

const VIEW = "90 60 820 880";

export function LiveChair({ fabric, className }: { fabric: Fabric; className?: string }) {
  const [layers, setLayers] = useState([{ id: 0, fabric, moving: false }]);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLayers((all) => {
      const last = all[all.length - 1];
      if (last.fabric === fabric) return all;
      const next = { id: last.id + 1, fabric, moving: !still };
      // A new choice may arrive mid-pull: it goes on top and the older hems run on below it.
      return still ? [next] : [all[0], ...all.slice(1).slice(-2), next];
    });
  }, [fabric]);

  const settle = useCallback((id: number) => {
    setLayers((all) => {
      const at = all.findIndex((l) => l.id === id);
      return at < 0 ? all : all.slice(at).map((l, i) => (i === 0 ? { ...l, moving: false } : l));
    });
  }, []);

  return (
    <svg
      className={className}
      viewBox={VIEW}
      role="img"
      aria-label={`Buttoned armchair with rolled arms, covered in ${fabric.full}`}
    >
      <ellipse cx="510" cy="924" rx="372" ry="13" fill="#120a06" fillOpacity=".22" />
      <Legs />
      {layers.map((l) => (
        <Layer key={l.id} {...l} onDone={settle} />
      ))}
    </svg>
  );
}

const TIRED: Fabric = {
  id: "oat",
  name: "",
  full: "worn cloth",
  made: "",
  rubs: 0,
  price: 0,
  weave: "wool",
  ground: "#ddd0b4",
  ink: "#8c7a57",
  pipe: "#8a7550",
};

/** The same chair, close up: either as it came in, or finished. */
export function CloseUp({ fabric, className }: { fabric?: Fabric; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="60 340 880 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <Covering fabric={fabric ?? TIRED} worn={!fabric} />
      {!fabric && (
        <g fill="none" strokeLinecap="round">
          {/* Years of grime over everything, then the hollow in the seat. */}
          <rect
            x="60"
            y="340"
            width="880"
            height="452"
            fill="#6b5a35"
            fillOpacity=".3"
            clipPath="url(#uph-outline)"
          />
          <ellipse cx="496" cy="596" rx="150" ry="30" fill="#2b1c0c" fillOpacity=".26" />
          <g stroke="#2b1c0c" strokeOpacity=".4" strokeWidth="4">
            <path d="M330 590Q410 620 470 622M352 566Q420 584 456 600M668 592Q590 620 540 622" />
            <path d="M400 640Q430 662 436 690M566 646Q556 668 560 698" />
          </g>
          {/* The split on the left arm, stuffing showing. */}
          <path
            d="M176 566Q196 578 200 620Q206 664 232 700Q196 690 184 650Q176 612 176 566Z"
            fill="#2b1c0c"
            fillOpacity=".75"
          />
          <path
            d="M182 588Q196 596 199 628Q205 662 220 686Q198 676 189 646Q182 618 182 588Z"
            fill="#efe4c8"
          />
          <g stroke="#8d7c5e" strokeWidth="2.500">
            <path d="M200 610Q222 616 218 640M204 640Q232 640 234 668M292 700Q300 730 288 752" />
          </g>
          {/* Where a button used to be. */}
          <circle cx="440" cy="465" r="5" fill="#2b1c0c" />
          <path d="M440 465Q452 486 442 508" stroke="#efe4c8" strokeWidth="2.500" />
        </g>
      )}
    </svg>
  );
}
