"use client";

import { useEffect, useRef } from "react";
import { type Line, type Side, weigh } from "./maths";
import s from "./tutor-maths.module.css";

const BOXES = ["a", "b", "c", "d", "e", "f", "g"];
const BOX = 42;
const STEP = 46;
const ROW = 3;

const STIFF = 95;
const DAMP = 8.5;

/** Boxes of x stand three to a row, the number stands beside them as one block. */
function arrange({ x, n }: Side, centre: number) {
  const base = Math.min(x, ROW);
  const block = n ? Math.min(32 + n * 3, 160) : 32;
  const wide = base * STEP + (n ? block : -(STEP - BOX));
  const start = centre - wide / 2;
  const boxes = BOXES.map((id, i) => {
    const row = Math.floor(i / ROW);
    const here = i < x;
    return {
      id,
      here,
      x: start + (i % ROW) * STEP + row * (STEP / 2),
      y: -(row + 1) * STEP + (STEP - BOX) - (here ? 0 : 34),
    };
  });
  return { boxes, block, blockX: start + base * STEP };
}

function Load({ side, centre }: { side: Side; centre: number }) {
  const { boxes, block, blockX } = arrange(side, centre);
  return (
    <g>
      {boxes.map((b) => (
        <g
          key={b.id}
          className={s.piece}
          style={{ transform: `translate(${b.x}px, ${b.y}px)`, opacity: b.here ? 1 : 0 }}
        >
          <rect className={s.box} width={BOX} height={BOX} rx={3} />
          <text className={s.boxText} x={BOX / 2} y={29}>
            x
          </text>
        </g>
      ))}
      <g
        className={s.piece}
        style={{
          transform: `translate(${blockX}px, ${-BOX - (side.n ? 0 : 34)}px)`,
          opacity: side.n ? 1 : 0,
        }}
      >
        <rect className={s.block} style={{ width: block }} height={BOX} rx={3} />
        <text className={s.blockText} x={block / 2} y={30}>
          {side.n || ""}
        </text>
      </g>
    </g>
  );
}

/** Tips towards the heavier side and swings level again; `x` is what one box really weighs. */
export function Seesaw({ line, x }: { line: Line; x: number }) {
  const plank = useRef<SVGGElement>(null);
  const swing = useRef({ angle: 0, speed: 0 });
  const difference = weigh(line.right, x) - weigh(line.left, x);
  const target = Math.sign(difference) * Math.min(6.6, 2.6 + Math.abs(difference) * 0.3);

  useEffect(() => {
    const now = swing.current;
    const draw = () => {
      if (plank.current) plank.current.style.transform = `rotate(${now.angle.toFixed(3)}deg)`;
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.angle = target;
      now.speed = 0;
      draw();
      return;
    }
    let frame = 0;
    let last = performance.now();
    const tick = (time: number) => {
      let left = Math.min(Math.max(time - last, 0), 48) / 1000;
      last = time;
      while (left > 0) {
        const dt = Math.min(left, 0.004);
        now.speed += ((target - now.angle) * STIFF - now.speed * DAMP) * dt;
        now.angle += now.speed * dt;
        left -= dt;
      }
      if (Math.abs(target - now.angle) < 0.01 && Math.abs(now.speed) < 0.02) {
        now.angle = target;
        now.speed = 0;
        draw();
        return;
      }
      draw();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const label =
    difference === 0
      ? "Balance: both sides weigh the same"
      : `Balance: the ${difference > 0 ? "right" : "left"} side is heavier`;

  return (
    <svg className={s.seesaw} viewBox="-320 -138 640 208" role="img" aria-label={label}>
      <path className={s.solid} d="M0 0L38 66H-38Z" />
      <rect className={s.solid} x={-320} y={64} width={640} height={4} />
      <g ref={plank} className={s.plank}>
        <rect className={s.solid} x={-300} y={-5} width={600} height={10} rx={2} />
        <g transform="translate(0 -5)">
          <Load side={line.left} centre={-165} />
          <Load side={line.right} centre={165} />
        </g>
      </g>
    </svg>
  );
}
