"use client";

import { Play, RotateCcw } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import {
  chips,
  type EdgeId,
  edges,
  line,
  type NodeId,
  nodes,
  orders,
  type Route,
  routes,
  tallSize,
  wideSize,
} from "./graph";
import s from "./workflow.module.css";

const edgeIds = new Set<string>(edges.map((e) => e.id));
const isEdge = (id: string): id is EdgeId => edgeIds.has(id);
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const NODE_REST = 130;
const CHECK_TIME = 640;

type Step = { id: NodeId | EdgeId; at: number; time: number };

/** The dots on the boxes. Lines that share a dot share its state. */
function ports(kind: "wide" | "tall") {
  const found = new Map<string, { key: string; x: number; y: number; marks: string[] }>();
  for (const e of edges)
    for (const [mark, [x, y]] of [
      [`${e.id}:out`, e[kind][0]],
      [`${e.id}:in`, e[kind][e[kind].length - 1]],
    ] as const) {
      const key = `${x}-${y}`;
      const port = found.get(key) ?? { key, x, y, marks: [] };
      port.marks.push(mark);
      found.set(key, port);
    }
  return [...found.values()];
}

/** The dotted lines, once for the wide canvas and once for the phone canvas. */
function Lines({ kind, lit }: { kind: "wide" | "tall"; lit: string[] }) {
  const size = kind === "wide" ? wideSize : tallSize;
  return (
    <svg
      className={s.lines}
      data-kind={kind}
      viewBox={`0 0 ${size.w} ${size.h}`}
      aria-hidden="true"
      focusable="false"
    >
      {edges.map((e) => (
        <path key={e.id} className={s.dotted} d={line(e[kind])} />
      ))}
      {edges.map((e) => (
        <g key={e.id}>
          <mask
            id={`flow-${kind}-${e.id}`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={size.w}
            height={size.h}
          >
            <path className={s.reveal} data-edge={e.id} d={line(e[kind])} pathLength={1} />
          </mask>
          <g mask={`url(#flow-${kind}-${e.id})`}>
            <path className={s.dotted} data-live="" d={line(e[kind])} />
          </g>
        </g>
      ))}
      {ports(kind).map((port) => (
        <circle
          key={port.key}
          className={s.port}
          data-lit={port.marks.some((m) => lit.includes(m)) || undefined}
          cx={port.x}
          cy={port.y}
          r={kind === "wide" ? 7.5 : 6}
        />
      ))}
      <g className={s.pulse} data-pulse="">
        <circle r={kind === "wide" ? 17 : 14} />
        <circle r={kind === "wide" ? 6.5 : 5.5} />
      </g>
    </svg>
  );
}

export function Flow() {
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const [route, setRoute] = useState<Route>("small");
  const [lit, setLit] = useState<string[]>([]);
  const [phase, setPhase] = useState<"idle" | "running" | "checking" | "done">("idle");

  const run = useCallback((next: Route, from: NodeId = "ask") => {
    const el = stage.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);

    const svg = [...el.querySelectorAll<SVGSVGElement>("svg[data-kind]")].find(
      (x) => x.getClientRects().length > 0,
    );
    const pulse = svg?.querySelector<SVGGElement>("[data-pulse]");
    const paint = (id: EdgeId, p: number) => {
      for (const path of el.querySelectorAll<SVGPathElement>(`[data-edge="${id}"]`))
        path.style.strokeDashoffset = String(1 - p);
    };

    const ids = routes[next];
    const startAt = ids.indexOf(from);
    const before = ids.slice(0, startAt);
    const marks = (list: string[]) =>
      list.flatMap((id) => (isEdge(id) ? [`${id}:out`, `${id}:in`] : [id]));

    for (const e of edges) paint(e.id, before.includes(e.id) ? 1 : 0);

    if (!svg || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const id of ids) if (isEdge(id)) paint(id, 1);
      setLit(marks(ids));
      setPhase("done");
      return;
    }

    let at = 0;
    const steps: Step[] = ids.slice(startAt).map((id) => {
      let time = id === "total" ? CHECK_TIME : NODE_REST;
      if (isEdge(id)) {
        const path = svg.querySelector<SVGPathElement>(`[data-edge="${id}"]`);
        time = 130 + (path?.getTotalLength() ?? 0) * 0.68;
      }
      const step = { id, at, time };
      at += time;
      return step;
    });

    let shown = -1;
    let t0 = 0;
    const tick = (now: number) => {
      t0 ||= now;
      const t = now - t0;
      let i = steps.length - 1;
      while (i > 0 && steps[i].at > t) i--;
      const step = steps[i];

      if (i !== shown) {
        // Close every line that was passed since the last frame, then light what is new.
        for (const old of steps.slice(0, i)) if (isEdge(old.id)) paint(old.id, 1);
        shown = i;
        const past = marks([...before, ...steps.slice(0, i).map((x) => x.id)]);
        setLit([...past, isEdge(step.id) ? `${step.id}:out` : step.id]);
        setPhase(step.id === "total" ? "checking" : "running");
        if (pulse) pulse.dataset.on = isEdge(step.id) ? "true" : "false";
      }

      if (isEdge(step.id)) {
        const p = ease(Math.min(1, (t - step.at) / step.time));
        paint(step.id, p);
        const path = svg.querySelector<SVGPathElement>(`[data-edge="${step.id}"]`);
        if (path && pulse) {
          const { x, y } = path.getPointAtLength(path.getTotalLength() * p);
          pulse.setAttribute("transform", `translate(${x} ${y})`);
        }
      }

      if (t < at) frame.current = requestAnimationFrame(tick);
      else setPhase("done");
    };
    frame.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        run("small");
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame.current);
    };
  }, [run]);

  const choose = (next: Route) => {
    if (next === route) return;
    setRoute(next);
    run(next, "total");
  };

  const decided = lit.includes(route === "small" ? "down:out" : "up:out");
  const busy = phase === "running" || phase === "checking";

  return (
    <div ref={stage} className={s.stage}>
      <header className={s.head}>
        <h2 id="workflow-title" className={s.title}>
          Refunds that run themselves
        </h2>
      </header>

      <div className={s.controls}>
        <button type="button" className={s.run} onClick={() => run(route)}>
          {phase === "done" ? <RotateCcw aria-hidden="true" /> : <Play aria-hidden="true" />}
          {phase === "done" ? "Run again" : "Run"}
        </button>
        <p className={s.status} role="status" data-on={phase === "done" || undefined}>
          {busy || phase === "idle" ? "" : orders[route].result}
        </p>
      </div>

      <div className={s.canvas}>
        <ul className={s.nodes}>
          {nodes.map((n) => {
            const Icon = n.icon;
            const place = {
              "--x": n.wide[0],
              "--y": n.wide[1],
              "--w": n.wide[2],
              "--h": n.wide[3],
              "--tx": n.tall[0],
              "--ty": n.tall[1],
              "--tw": n.tall[2],
              "--th": n.tall[3],
            } as CSSProperties;
            return (
              <li
                key={n.id}
                className={s.node}
                style={place}
                data-id={n.id}
                data-flat={n.tall[3] < 100 || undefined}
                data-lit={lit.includes(n.id) || undefined}
                data-checking={(n.id === "total" && phase === "checking") || undefined}
              >
                <span className={s.icon} data-tint={n.tint}>
                  <Icon aria-hidden="true" />
                </span>
                <span className={s.words}>
                  <span className={s.kind}>{n.kind}</span>
                  <span className={s.name}>{n.title}</span>
                </span>
                {n.id === "total" && (
                  <fieldset className={s.toggle} data-route={route}>
                    <legend className={s.srOnly}>Try an order of</legend>
                    {(["small", "large"] as const).map((r) => (
                      <label key={r}>
                        <input
                          type="radio"
                          name="flow-order"
                          value={r}
                          checked={route === r}
                          onChange={() => choose(r)}
                        />
                        {orders[r].price}
                      </label>
                    ))}
                  </fieldset>
                )}
              </li>
            );
          })}
        </ul>

        <Lines kind="wide" lit={lit} />
        <Lines kind="tall" lit={lit} />

        {chips.map((c) => (
          <span
            key={c.route}
            className={s.chip}
            style={
              {
                "--x": c.wide[0],
                "--y": c.wide[1],
                "--tx": c.tall[0],
                "--ty": c.tall[1],
              } as CSSProperties
            }
            data-route={c.route}
            data-checking={phase === "checking" || undefined}
            data-lit={(decided && c.route === route) || undefined}
          >
            {c.text}
          </span>
        ))}
      </div>
    </div>
  );
}
