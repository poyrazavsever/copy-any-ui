"use client";

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import s from "./feature-penknife.module.css";
import { FEATURES } from "./features";
import { type Knife, notchOf, OPEN, rest, SLOPE, step } from "./pivot";
import { HANDLE, OUTLINE, ToolDrawing } from "./tools";

const PIN = { x: 205, y: 480 };
const FIRST = rest(0);
const at = (n: number) => Math.round(n * 100) / 100;
const TOOLS = FEATURES.map((f) => f.tool);
/** The glint wanders along the steel as the tool turns under the light. */
const glint = (angle: number) => `translate(${at(215 + 260 * Math.sin((angle - 92) / 26))} 0)`;

export function PocketKnife({ open, onOpen }: { open: number; onOpen: (index: number) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const knife = useRef<Knife>(FIRST);
  const wanted = useRef(open);
  const hover = useRef(-1);
  const frame = useRef(0);
  const [held, setHeld] = useState(-1);
  const grab = useRef({ offset: 0, moved: false });

  const paint = useCallback(() => {
    const root = svg.current;
    if (!root) return;
    const { tools, tilt } = knife.current;
    for (const node of root.querySelectorAll("[data-knife]"))
      node.setAttribute("transform", `rotate(${at(SLOPE + tilt.a)})`);
    for (const node of root.querySelectorAll<SVGGElement>("[data-tool]")) {
      const { a } = tools[Number(node.dataset.tool)];
      node.setAttribute("transform", `rotate(${at(-a)})`);
      node.querySelector("[data-glint]")?.setAttribute("transform", glint(a - tilt.a));
    }
  }, []);

  const wake = useCallback(() => {
    if (frame.current) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches && !knife.current.held) {
      knife.current = rest(wanted.current);
      paint();
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      let busy = false;
      for (let i = 0; i < 6; i++) busy = step(knife.current, wanted.current, hover.current, dt / 6);
      paint();
      frame.current = busy || knife.current.held ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, [paint]);

  useEffect(() => {
    wanted.current = open;
    wake();
  }, [open, wake]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      frame.current = 0;
    },
    [],
  );

  /** Angle of the pointer above the handle. */
  const angle = (e: PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return 0;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const deg = (Math.atan2(p.y - PIN.y, p.x - PIN.x) * 180) / Math.PI;
    const above = SLOPE + knife.current.tilt.a - deg;
    return above < -120 ? above + 360 : above;
  };

  const down = (e: PointerEvent<SVGGElement>, index: number) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const now = knife.current.tools[index].a;
    grab.current = { offset: now - angle(e), moved: false };
    knife.current.held = { index, angle: now };
    setHeld(index);
    wake();
  };

  const move = (e: PointerEvent<SVGGElement>) => {
    const hand = knife.current.held;
    if (!hand) return;
    const to = angle(e) + grab.current.offset;
    if (Math.abs(to - hand.angle) > 1.5) grab.current.moved = true;
    // The pin stops it at both ends, with a little give.
    hand.angle = to > OPEN ? OPEN + (to - OPEN) * 0.12 : to < 4 ? 4 + (to - 4) * 0.1 : to;
  };

  const up = (e: PointerEvent<SVGGElement>) => {
    const hand = knife.current.held;
    if (!hand) return;
    knife.current.held = null;
    knife.current.tools[hand.index].travels = true;
    setHeld(-1);
    const clicked = !grab.current.moved && e.type === "pointerup";
    if (clicked || (hand.index !== open && hand.angle > 72)) onOpen(hand.index);
    wake();
  };

  return (
    <svg ref={svg} className={s.knife} viewBox="0 0 720 800" aria-hidden="true">
      <defs>
        <linearGradient
          id="knife-steel"
          x1="0"
          x2="0"
          y1="-34"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#f8fbfe" />
          <stop offset=".34" stopColor="#dfe7ef" />
          <stop offset=".35" stopColor="#c2cdd9" />
          <stop offset=".78" stopColor="#aebbc9" />
          <stop offset=".79" stopColor="#8494a6" />
          <stop offset="1" stopColor="#a4b1c0" />
        </linearGradient>
        <linearGradient
          id="knife-gloss"
          x1="0"
          x2="0"
          y1="-76"
          y2="86"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="var(--handle-light)" />
          <stop offset=".3" stopColor="var(--handle)" />
          <stop offset=".72" stopColor="var(--handle)" />
          <stop offset="1" stopColor="var(--handle-dark)" />
        </linearGradient>
        <clipPath id="knife-body">
          <path d={HANDLE} />
        </clipPath>
      </defs>

      <g transform={`translate(${PIN.x + 14} ${PIN.y + 26})`} fill="var(--shadow)">
        <g data-knife="" transform={`rotate(${at(SLOPE + FIRST.tilt.a)})`}>
          <path d={HANDLE} />
          {TOOLS.map((tool, i) => (
            <path
              key={tool}
              data-tool={i}
              transform={`rotate(${-notchOf(i, 0)})`}
              d={OUTLINE[tool]}
            />
          ))}
        </g>
      </g>

      <g transform={`translate(${PIN.x} ${PIN.y})`}>
        <g data-knife="" transform={`rotate(${at(SLOPE + FIRST.tilt.a)})`}>
          <path d={HANDLE} transform="translate(5 -11)" fill="var(--handle-dark)" />
          <path d={HANDLE} transform="translate(3 -6)" fill="#c2cdd9" />
          {TOOLS.map((tool, i) => (
            <g
              key={tool}
              data-tool={i}
              data-held={held === i || undefined}
              className={s.tool}
              transform={`rotate(${-notchOf(i, 0)})`}
              onPointerDown={(e) => down(e, i)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                hover.current = i;
                wake();
              }}
              onPointerLeave={() => {
                hover.current = -1;
                wake();
              }}
            >
              <ToolDrawing tool={tool} />
            </g>
          ))}
          <path d={HANDLE} fill="url(#knife-gloss)" />
          <g clipPath="url(#knife-body)">
            <path
              d="M-40 -20C-36 -44 -16 -50 10 -49C84 -48 134 -37 214 -39C300 -41 362 -62 426 -60C464 -59 486 -44 497 -22C478 -40 456 -46 426 -46C362 -47 300 -27 214 -25C134 -23 80 -35 10 -35C-14 -35 -32 -32 -40 -20z"
              fill="#fff"
              opacity=".92"
            />
            <path
              d="M-50 24C-30 50 0 49 40 48C90 46 140 45 214 47C296 49 352 71 428 71C466 71 492 56 506 30C500 66 470 84 428 84C352 84 296 62 214 60C134 58 78 64 4 62C-30 60 -46 44 -50 24z"
              fill="var(--handle-light)"
              opacity=".55"
            />
          </g>
          <circle r="25" fill="var(--handle-dark)" />
          <circle r="21" fill="url(#knife-steel)" />
          <path d="M-9 -9L9 9" stroke="#3c4860" strokeWidth="4.5" strokeLinecap="round" />
          <text className={s.engraved} x="396" y="25" textAnchor="middle">
            Sill
          </text>
        </g>
      </g>
    </svg>
  );
}
