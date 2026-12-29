"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  bedShape,
  type Cell,
  type Lens,
  layFloor,
  lensFor,
  mix,
  type Points,
  pathOf,
  type Shape,
  shadeOf,
  thingShapes,
  wallShapes,
} from "./floor";
import { useFloor } from "./floor-context";
import s from "./tile-showroom.module.css";
import { JOINTS, type Pattern, type Tile, tileOf } from "./tiles";

const STILL_W = 1040;
const STILL_H = 540;
/** The wave: how long it takes to cross the room, and how long one tile falls. */
const CROSS = 1250;
const FALL = 380;
const LIFT = 26;
const GROW = 320;

type Look = { tile: Tile; pattern: Pattern; joint: string; width: number; length: number };

const jointColour = (id: string) => JOINTS.find((j) => j.id === id)?.colour ?? "#ffffff";
const towelFor = (tile: Tile) =>
  tile.look.includes("pink") || tile.id === "yew" ? "#11606b" : "#e58ea3";

function faceColour(cell: Cell, tile: Tile) {
  const t = cell.second ? tileOf(tile.partner) : tile;
  return shadeOf(t.colour, t.feel, cell.shade);
}

function toScreen(points: Points, lens: Lens, height = 0): Points {
  const out: Points = [];
  for (let i = 0; i < points.length; i += 2) {
    const [x, y] = lens.project(points[i] as number, points[i + 1] as number, height);
    out.push(x, y);
  }
  return out;
}

/* The still: the same floor as SVG, in the page before any script runs. */

function Still() {
  const { shapes, faces } = useMemo(() => {
    const tile = tileOf("harbour");
    const lens = lensFor(300, 400, STILL_W, STILL_H);
    const byColour = new Map<string, string>();
    for (const cell of layFloor("herringbone", 300, 400)) {
      if (cell.face.length === 0) continue;
      const colour = faceColour(cell, tile);
      const d = pathOf(toScreen(cell.face, lens), 1);
      byColour.set(colour, (byColour.get(colour) ?? "") + d);
    }
    return {
      faces: [...byColour],
      shapes: {
        behind: [
          ...wallShapes(lens, 300, 400, STILL_H, tile.wall),
          bedShape(lens, 300, 400, jointColour("white")),
        ],
        front: thingShapes(lens, 300, 400, tile.feel, towelFor(tile)),
      },
    };
  }, []);

  return (
    <svg
      className={s.still}
      viewBox={`0 0 ${STILL_W} ${STILL_H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {shapes.behind.map((shape) => (
        <StillShape key={shape.key} shape={shape} />
      ))}
      {faces.map(([colour, d]) => (
        <path key={colour} d={d} fill={colour} />
      ))}
      {shapes.front.map((shape) => (
        <StillShape key={shape.key} shape={shape} />
      ))}
    </svg>
  );
}

function StillShape({ shape }: { shape: Shape }) {
  const id = `tile-still-${shape.key}`;
  const d = pathOf(shape.points, 1);
  if (shape.line) {
    return (
      <path
        d={d.slice(0, -1)}
        fill="none"
        stroke={shape.fill}
        strokeWidth={shape.line}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }
  const axis = shape.to?.axis;
  return (
    <>
      {shape.to && axis && (
        <linearGradient
          id={id}
          gradientUnits="userSpaceOnUse"
          x1={axis[0].toFixed(1)}
          y1={axis[1].toFixed(1)}
          x2={axis[2].toFixed(1)}
          y2={axis[3].toFixed(1)}
        >
          <stop stopColor={shape.fill} />
          <stop offset="1" stopColor={shape.to.colour} />
        </linearGradient>
      )}
      <path d={d} fill={shape.to ? `url(#${id})` : shape.fill} opacity={shape.opacity} />
    </>
  );
}

/* The moving picture */

function trace(g: CanvasRenderingContext2D, points: Points, close = true) {
  g.beginPath();
  for (let i = 0; i < points.length; i += 2) {
    if (i === 0) g.moveTo(points[0] as number, points[1] as number);
    else g.lineTo(points[i] as number, points[i + 1] as number);
  }
  if (close) g.closePath();
}

function paint(g: CanvasRenderingContext2D, shapes: Shape[]) {
  for (const shape of shapes) {
    g.globalAlpha = shape.opacity ?? 1;
    if (shape.line) {
      trace(g, shape.points, false);
      g.strokeStyle = shape.fill;
      g.lineWidth = shape.line;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.stroke();
      continue;
    }
    trace(g, shape.points);
    if (shape.to) {
      const blend = g.createLinearGradient(...shape.to.axis);
      blend.addColorStop(0, shape.fill);
      blend.addColorStop(1, shape.to.colour);
      g.fillStyle = blend;
    } else {
      g.fillStyle = shape.fill;
    }
    g.fill();
  }
  g.globalAlpha = 1;
}

/** Draws the room; keeps a second sheet with the tiles that already lie still. */
function createStage(canvas: HTMLCanvasElement, first: Look) {
  const g = canvas.getContext("2d");
  const sheet = document.createElement("canvas");
  const under = sheet.getContext("2d");
  if (!g || !under) return null;

  let look = first;
  let viewW = 0;
  let viewH = 0;
  let ratio = 1;
  let frame = 0;
  /** The room as drawn now; it glides to look.width and look.length. */
  let room = { w: first.width, l: first.length };
  let wall = first.tile.wall;
  let lens = lensFor(room.w, room.l, 1, 1);

  const settle = (cell: Cell, colour: string) => {
    const ground = toScreen(cell.cell, lens);
    under.fillStyle = colour;
    under.strokeStyle = colour;
    under.lineWidth = 0.7;
    trace(under, ground);
    under.fill();
    under.stroke();
    if (cell.face.length === 0) return;
    trace(under, toScreen(cell.face, lens));
    under.fillStyle = faceColour(cell, look.tile);
    under.fill();
  };

  const layAll = () => {
    const joint = jointColour(look.joint);
    under.clearRect(0, 0, viewW, viewH);
    paint(under, [bedShape(lens, room.w, room.l, joint)]);
    for (const cell of layFloor(look.pattern, room.w, room.l)) {
      if (cell.face.length === 0) continue;
      trace(under, toScreen(cell.face, lens));
      under.fillStyle = faceColour(cell, look.tile);
      under.fill();
    }
  };

  const compose = (falling: { cell: Cell; t: number }[] = []) => {
    paint(g, wallShapes(lens, room.w, room.l, viewH, wall));
    g.drawImage(sheet, 0, 0, viewW, viewH);
    for (const { cell, t } of falling) {
      if (cell.face.length === 0) continue;
      const eased = 1 - (1 - t) ** 3;
      g.globalAlpha = 0.24 * eased;
      g.fillStyle = "#04181d";
      trace(g, toScreen(cell.face, lens));
      g.fill();
      g.globalAlpha = Math.min(1, t * 3.5);
      g.fillStyle = faceColour(cell, look.tile);
      trace(
        g,
        toScreen(cell.face, lens, (1 - eased) * LIFT * Math.max(room.w / 300, room.l / 400)),
      );
      g.fill();
    }
    g.globalAlpha = 1;
    paint(g, thingShapes(lens, room.w, room.l, look.tile.feel, towelFor(look.tile)));
  };

  const finish = () => {
    room = { w: look.width, l: look.length };
    wall = look.tile.wall;
    lens = lensFor(room.w, room.l, viewW, viewH);
    layAll();
    compose();
    canvas.dataset.wave = "done";
  };

  const run = (step: (elapsed: number) => boolean) => {
    cancelAnimationFrame(frame);
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      if (step(now - start)) frame = requestAnimationFrame(tick);
      else finish();
    };
    frame = requestAnimationFrame(tick);
  };

  /** New tiles fall on whatever lies there now, even on a wave that is still under way. */
  const wave = () => {
    room = { w: look.width, l: look.length };
    lens = lensFor(room.w, room.l, viewW, viewH);
    const waiting = layFloor(look.pattern, room.w, room.l).sort((a, b) => a.far - b.far);
    const joint = jointColour(look.joint);
    const oldWall = wall;
    let landed = 0;
    canvas.dataset.wave = "running";
    run((elapsed) => {
      const falling: { cell: Cell; t: number }[] = [];
      for (let i = landed; i < waiting.length; i++) {
        const cell = waiting[i] as Cell;
        const t = (elapsed - cell.far * CROSS) / FALL;
        if (t <= 0) break;
        if (t >= 1) {
          settle(cell, joint);
          landed = i + 1;
        } else falling.push({ cell, t });
      }
      wall = mix(oldWall, look.tile.wall, Math.min(1, elapsed / 700));
      compose(falling);
      return landed < waiting.length;
    });
  };

  const glide = () => {
    const from = room;
    wall = look.tile.wall;
    run((elapsed) => {
      const t = Math.min(1, elapsed / GROW);
      const eased = 1 - (1 - t) ** 3;
      room = {
        w: from.w + (look.width - from.w) * eased,
        l: from.l + (look.length - from.l) * eased,
      };
      lens = lensFor(room.w, room.l, viewW, viewH);
      layAll();
      compose();
      return t < 1;
    });
  };

  return {
    resize() {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      viewW = rect.width;
      viewH = rect.height;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      for (const c of [canvas, sheet]) {
        c.width = Math.round(viewW * ratio);
        c.height = Math.round(viewH * ratio);
      }
      for (const c of [g, under]) c.setTransform(ratio, 0, 0, ratio, 0, 0);
      cancelAnimationFrame(frame);
      finish();
    },
    show(next: Look, still: boolean) {
      const sized = next.width !== look.width || next.length !== look.length;
      look = next;
      if (viewW === 0) return;
      if (still) {
        cancelAnimationFrame(frame);
        finish();
      } else if (sized) glide();
      else wave();
    },
    stop: () => cancelAnimationFrame(frame),
  };
}

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function Stage() {
  const { tile, pattern, joint, width, length } = useFloor();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<ReturnType<typeof createStage>>(null);
  const look = useMemo(
    () => ({ tile, pattern, joint, width, length }),
    [tile, pattern, joint, width, length],
  );
  const shownRef = useRef(look);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const stage = createStage(canvas, shownRef.current);
    if (!stage) return;
    stageRef.current = stage;
    const watch = new ResizeObserver(() => stage.resize());
    watch.observe(canvas);
    stage.resize();
    setReady(true);
    // The page opens on a finished floor; a moment later the same floor is laid once more.
    const hello = window.setTimeout(() => {
      if (!prefersStill()) stage.show(shownRef.current, false);
    }, 700);
    return () => {
      window.clearTimeout(hello);
      watch.disconnect();
      stage.stop();
      stageRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (shownRef.current === look) return;
    shownRef.current = look;
    stageRef.current?.show(look, prefersStill());
  }, [look]);

  const laid = pattern === "chequer" ? `${tile.name} and ${tileOf(tile.partner).name}` : tile.name;

  return (
    <div
      className={s.picture}
      role="img"
      aria-label={`A bathroom ${width / 100} by ${length / 100} metres with a bath, the floor laid in ${laid}, ${pattern} pattern.`}
    >
      <Still />
      <canvas ref={canvasRef} className={s.canvas} data-ready={ready} />
    </div>
  );
}
