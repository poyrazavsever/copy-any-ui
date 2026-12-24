"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import s from "./bento-toys.module.css";
import { spring } from "./motion";
import { tick } from "./sound";

const W = 14;
const H = 17;
const CELL = 24;
type Way = "up" | "down" | "left" | "right";
const ways: Record<Way, [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};
const INK = "38 50 43";

const fresh = () => ({
  snake: [93, 92, 91, 90, 76, 62, 61, 60, 59].map((n) => [n % W, Math.floor(n / W)]),
  way: "right" as Way,
  turns: [] as Way[],
  food: [10, 9],
  score: 0,
});

export function Pocket() {
  const [mode, setMode] = useState<"ready" | "play" | "over">("ready");
  const [told, setTold] = useState("");
  const toy = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLCanvasElement>(null);
  const game = useRef(fresh());
  const best = useRef(0);
  const ghost = useRef(new Float32Array(W * H));
  const tilt = useRef<{ x: ReturnType<typeof spring>; y: ReturnType<typeof spring> }>(null);

  const paint = useRef((_mode: string) => {});
  paint.current = (now) => {
    const pen = screen.current?.getContext("2d");
    if (!pen) return;
    const g = game.current;
    pen.clearRect(0, 0, W * CELL, (H + 1.5) * CELL);
    const lit = new Set(g.snake.map(([x, y]) => y * W + x));
    const cell = (n: number, a: number, inset = 1) => {
      pen.fillStyle = `rgb(${INK} / ${a})`;
      pen.fillRect(
        (n % W) * CELL + inset,
        (Math.floor(n / W) + 1.5) * CELL + inset,
        CELL - inset * 2,
        CELL - inset * 2,
      );
    };
    // Old liquid crystal: what has gone stays visible for a moment.
    for (let n = 0; n < W * H; n++) {
      ghost.current[n] = lit.has(n) ? 1 : ghost.current[n] * 0.55;
      cell(n, lit.has(n) ? 0.92 : 0.035 + ghost.current[n] * 0.35);
    }
    const [hx, hy] = g.snake[0];
    pen.fillStyle = "#c8d3b8";
    pen.fillRect(hx * CELL + 13, (hy + 1.5) * CELL + 5, 5, 5);
    const [fx, fy] = g.food;
    const x = (fx + 0.5) * CELL;
    const y = (fy + 2) * CELL;
    pen.fillStyle = `rgb(${INK} / .92)`;
    pen.beginPath();
    pen.moveTo(x, y - 10);
    pen.lineTo(x + 10, y);
    pen.lineTo(x, y + 10);
    pen.lineTo(x - 10, y);
    pen.fill();

    const face = getComputedStyle(screen.current as Element).fontFamily;
    pen.font = `700 22px ${face}`;
    pen.textBaseline = "middle";
    pen.textAlign = "left";
    pen.fillText(String(g.score).padStart(3, "0"), 4, CELL * 0.72);
    pen.textAlign = "right";
    pen.fillText(`BEST ${String(best.current).padStart(3, "0")}`, W * CELL - 4, CELL * 0.72);
    if (now !== "play") {
      pen.fillStyle = "#c8d3b8";
      pen.fillRect(0, CELL * 13, W * CELL, CELL * 3);
      pen.fillStyle = `rgb(${INK})`;
      pen.textAlign = "center";
      pen.font = `800 28px ${face}`;
      pen.fillText(now === "over" ? "OUCH. AGAIN?" : "PRESS START", (W * CELL) / 2, CELL * 14.6);
    }
  };

  useEffect(() => {
    paint.current(mode);
    if (mode !== "play") {
      let live = true;
      document.fonts.ready.then(() => live && paint.current(mode));
      return () => {
        live = false;
      };
    }
    let timer: ReturnType<typeof setTimeout>;
    let seen = true;
    const step = () => {
      const g = game.current;
      if (seen && !document.hidden) {
        g.way = g.turns.shift() ?? g.way;
        const [dx, dy] = ways[g.way];
        const head = [(g.snake[0][0] + dx + W) % W, (g.snake[0][1] + dy + H) % H];
        const eats = head[0] === g.food[0] && head[1] === g.food[1];
        const body = eats ? g.snake : g.snake.slice(0, -1);
        if (body.some(([x, y]) => x === head[0] && y === head[1])) {
          best.current = Math.max(best.current, g.score);
          setMode("over");
          setTold(`Game over with ${g.score} points`);
          tilt.current?.x.kick(150);
          return;
        }
        g.snake = [head, ...body];
        if (eats) {
          g.score += 1;
          setTold(`${g.score} points`);
          tilt.current?.y.kick(-60);
          tick(3400);
          const taken = new Set(g.snake.map(([x, y]) => y * W + x));
          const open = Array.from({ length: W * H }, (_, n) => n).filter((n) => !taken.has(n));
          const spot = open[Math.floor(Math.random() * open.length)] ?? 0;
          g.food = [spot % W, Math.floor(spot / W)];
        }
        paint.current("play");
      }
      timer = setTimeout(step, Math.max(80, 165 - g.score * 3.5));
    };
    timer = setTimeout(step, 260);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
    });
    if (screen.current) io.observe(screen.current);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [mode]);

  useEffect(() => {
    const at = { x: 0, y: 0 };
    const show = () => {
      if (toy.current)
        toy.current.style.transform = `perspective(900px) rotateX(${at.x}deg) rotateY(${at.y}deg)`;
    };
    const axis = (k: "x" | "y") =>
      spring(
        (v) => {
          at[k] = v;
          show();
        },
        300,
        12,
      );
    const both = { x: axis("x"), y: axis("y") };
    tilt.current = both;
    return () => {
      both.x.stop();
      both.y.stop();
    };
  }, []);

  const steer = (way: Way) => {
    const g = game.current;
    const [dx, dy] = ways[way];
    // It gives way under the thumb.
    tilt.current?.x.kick(-dy * 48);
    tilt.current?.y.kick(dx * 48);
    tick(1900);
    if (mode !== "play") {
      start(way);
      return;
    }
    const last = g.turns.at(-1) ?? g.way;
    if (ways[last][0] + dx === 0 && ways[last][1] + dy === 0) return;
    if (last !== way && g.turns.length < 3) g.turns.push(way);
  };
  const start = (way?: Way) => {
    if (mode === "over") game.current = { ...fresh(), food: [4, 10] };
    if (way && way !== "left") game.current.turns = way === "right" ? [] : [way];
    setTold("Playing. Steer with the arrow keys.");
    setMode("play");
  };
  const keys = (e: KeyboardEvent) => {
    const way = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key];
    if (!way) return;
    e.preventDefault();
    if (e.repeat) return;
    const arm = toy.current?.querySelector(`[data-arm=${way}]`);
    arm?.toggleAttribute("data-down", true);
    setTimeout(() => arm?.removeAttribute("data-down"), 110);
    steer(way as Way);
  };

  const pad = { x: 88, y: 398 };
  return (
    <div className={`${s.toy} ${s.pocket}`}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys belong to the buttons inside */}
      <div ref={toy} className={s.sway} onKeyDown={keys}>
        <svg viewBox="0 0 280 640" aria-hidden="true">
          <defs>
            <linearGradient id="pk-body" x1="0" y1="0" x2="0.5" y2="1">
              <stop offset="0" stopColor="#b9ecd3" />
              <stop offset="1" stopColor="#7fccaa" />
            </linearGradient>
            <linearGradient id="pk-lcd" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#d3dcc4" />
              <stop offset="1" stopColor="#bcc9ab" />
            </linearGradient>
            <radialGradient id="pk-go" cx="0.36" cy="0.3" r="0.9">
              <stop offset="0" stopColor="#ff9a85" />
              <stop offset="1" stopColor="#e2492f" />
            </radialGradient>
          </defs>
          <g fill="#3f8f6e">
            {[14, 12, 10, 8, 6, 4, 2].map((d) => (
              <rect key={d} x={8 + d} y={10 + d * 0.5} width="248" height="622" rx="34" />
            ))}
          </g>
          <rect x="8" y="10" width="248" height="622" rx="34" fill="url(#pk-body)" />
          <rect
            x="9.5"
            y="11.5"
            width="245"
            height="619"
            rx="32.5"
            fill="none"
            stroke="#eafff5"
            strokeOpacity="0.85"
            strokeWidth="1.8"
          />
          <rect x="27" y="29" width="210" height="282" rx="18" fill="#55a585" />
          <rect x="28" y="31" width="208" height="280" rx="17" fill="#24302a" />
          <rect x="40" y="44" width="184" height="244" rx="6" fill="url(#pk-lcd)" />
          <rect x="40" y="44" width="184" height="6" rx="3" fill="#24302a" opacity="0.18" />
          <text className={s.engraved} x="132" y="304">
            nib
          </text>

          <circle cx={pad.x} cy={pad.y} r="60" fill="#6fbd9b" />
          <circle cx={pad.x} cy={pad.y + 2} r="58" fill="#8bd3b3" />
          <g className={s.pad}>
            <path
              d={`M${pad.x - 17} ${pad.y - 47}q0 -6 6 -6h22q6 0 6 6v30h30q6 0 6 6v22q0 6 -6 6h-30v30q0 6 -6 6h-22q-6 0 -6 -6v-30h-30q-6 0 -6 -6v-22q0 -6 6 -6h30Z`}
              transform="translate(0 4)"
              fill="#121a16"
            />
            <path
              d={`M${pad.x - 17} ${pad.y - 47}q0 -6 6 -6h22q6 0 6 6v30h30q6 0 6 6v22q0 6 -6 6h-30v30q0 6 -6 6h-22q-6 0 -6 -6v-30h-30q-6 0 -6 -6v-22q0 -6 6 -6h30Z`}
              fill="#2c3a33"
            />
            {(Object.keys(ways) as Way[]).map((way) => (
              <path
                key={way}
                data-arm={way}
                className={s.arm}
                d="M0 -42l7 10h-14Z"
                transform={`translate(${pad.x} ${pad.y}) rotate(${{ up: 0, right: 90, down: 180, left: 270 }[way]})`}
              />
            ))}
            <circle cx={pad.x} cy={pad.y} r="9" fill="#24302a" />
          </g>

          <circle cx="204" cy="402" r="33" fill="#6fbd9b" />
          <g className={s.go}>
            <circle cx="204" cy="403" r="27" fill="#9c2a17" />
            <circle className={s.goTop} cx="204" cy="398" r="27" fill="url(#pk-go)" />
          </g>
          <text className={s.engraved} x="204" y="452" fontSize="12">
            start
          </text>
          <g fill="#3f8f6e">
            {[0, 1, 2, 3, 4].map((i) => (
              <rect
                key={i}
                x={162 + i * 14}
                y={494 - i * 3}
                width="6"
                height="58"
                rx="3"
                transform={`rotate(24 ${162 + i * 14} 520)`}
              />
            ))}
          </g>
        </svg>
        <canvas ref={screen} className={s.lcd} width={W * CELL} height={(H + 1.5) * CELL} />
        {(Object.keys(ways) as Way[]).map((way) => (
          <button
            key={way}
            type="button"
            className={s.hit}
            data-way={way}
            style={{
              left: `${((pad.x + ways[way][0] * 37 - 21) / 280) * 100}%`,
              top: `${((pad.y + ways[way][1] * 37 - 21) / 640) * 100}%`,
              width: "15%",
              height: "6.56%",
              borderRadius: 10,
            }}
            aria-label={`Steer ${way}`}
            onPointerDown={(e) => e.button === 0 && steer(way)}
            onClick={(e) => e.detail === 0 && steer(way)}
          />
        ))}
        <button
          type="button"
          className={`${s.hit} ${s.start}`}
          style={{ left: "62%", top: "57.4%", width: "21.6%", height: "9.5%", borderRadius: "50%" }}
          aria-label={mode === "play" ? "Start again" : "Start the game"}
          onClick={() => {
            tick(1600);
            tilt.current?.x.kick(-50);
            if (mode === "play") {
              game.current = fresh();
              paint.current("play");
            } else start();
          }}
        />
      </div>
      <p className={s.quiet} aria-live="polite">
        {told}
      </p>
    </div>
  );
}
