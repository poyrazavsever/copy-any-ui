"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPainter, layerZ, type Paint, project } from "./painter";
import { ESCAPEMENT, poseAt, poses, stops } from "./poses";
import s from "./watch-repair.module.css";
import { CONTACT, escapement, type Phase, SWING } from "./works";

/** The still picture shows eight minutes and 42 seconds past ten. */
const STILL = 10 * 3600 + 8 * 60 + 42;
const DAY = 86400;
const HALF_DAY = DAY / 2;

const phases: [Phase, string, string][] = [
  ["free", "Lock", "A tooth rests on a ruby."],
  ["unlock", "Unlock", "The balance pulls the ruby out."],
  ["impulse", "Impulse", "The tooth pushes the ruby aside."],
  ["drop", "Drop", "The wheel falls on. That is the tick."],
];

/** Names beside the layers in the open view, from the top one down, and the stop they lead to. */
const tags = [
  ["Hands", "hands"],
  ["Dial", "hands"],
  ["Motion work", "hands"],
  ["Balance cock", "balance"],
  ["Balance", "balance"],
  ["Escapement", "escapement"],
  ["Bridges", "train"],
  ["Going train", "train"],
  ["Barrel", "barrel"],
  ["Main plate", "plate"],
];

const clock = () => {
  const d = new Date();
  return d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
};
/** Shortest way round a twelve hour dial. */
const apart = (to: number, from: number) => {
  const d = (((to - from) % HALF_DAY) + HALF_DAY) % HALF_DAY;
  return d > HALF_DAY / 2 ? d - HALF_DAY : d;
};

export function Stage() {
  const wrap = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useRef<HTMLImageElement>(null);
  const tagList = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(true);
  const [phase, setPhase] = useState<Phase>("free");
  const [stop, setStop] = useState(0);
  const run = useRef(true);
  const wake = useRef(() => {});

  useEffect(() => {
    const [root, stage, sheet, picture] = [
      wrap.current,
      box.current,
      canvas.current,
      still.current,
    ];
    const c = sheet?.getContext("2d");
    if (!root || !stage || !sheet || !picture || !c) return;
    const paint = createPainter(() => document.createElement("canvas"));
    const css = getComputedStyle(root);
    const v = (name: string) => css.getPropertyValue(name).trim();
    const look: Paint = {
      plate: v("--page-plate"),
      plateEdge: v("--page-plate-edge"),
      ruby: v("--page-ruby"),
      face: v("--page-face"),
      ink: v("--page-fg"),
      hand: v("--page-hand"),
      axis: v("--page-axis"),
      font: v("--font-body"),
    };
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const articles = [...root.querySelectorAll<HTMLElement>("[data-stop]")];
    const labels = [...(tagList.current?.children ?? [])] as HTMLElement[];

    let size = { width: 0, height: 0, dpr: 1 };
    let list = poses(1440, 900, { x: 0, y: 0, r: 100 }, true);
    let wide = true;
    let place = -1;
    let gone = STILL;
    let slow = STILL;
    let lastSeen: Phase = "free";
    let before = 0;
    let frame = 0;
    let visible = true;
    let shownStop = 0;
    let first = true;

    const measure = () => {
      const r = stage.getBoundingClientRect();
      const p = picture.getBoundingClientRect();
      wide = innerWidth >= 900;
      // big screens get fewer extra pixels, so that the lifted view stays smooth
      const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.4e6 / (r.width * r.height)));
      size = { width: r.width, height: r.height, dpr };
      sheet.width = Math.round(r.width * dpr);
      sheet.height = Math.round(r.height * dpr);
      const hero = { x: p.left - r.left + p.width / 2, y: p.top - r.top + p.height / 2, r: 0 };
      hero.r = (p.width / 2) * (100 / 104);
      list = poses(r.width, r.height, hero, wide);
    };

    /** 0 at the top of the page, 1 when the first stop is in its reading place, and so on. */
    const target = () => {
      const line = wide ? innerHeight / 2 : (innerHeight + size.height) / 2;
      const marks = articles.map((a) => {
        const r = a.getBoundingClientRect();
        return r.top + r.height / 2 - line;
      });
      const top = -root.getBoundingClientRect().top;
      const start = top <= 0 ? marks[0] : marks[0] + top;
      if (marks[0] > 0) return Math.max(0, 1 - marks[0] / start);
      for (let i = 1; i < marks.length; i++)
        if (marks[i] > 0) return i + 1 - marks[i] / (marks[i] - marks[i - 1]);
      return marks.length;
    };

    const nameLayers = (pose: ReturnType<typeof poseAt>) => {
      const show = wide ? Math.max(0, 1 - Math.abs(place - 1) * 2.6) : 0;
      if (tagList.current) {
        tagList.current.style.opacity = String(show);
        tagList.current.style.visibility = show > 0.02 ? "visible" : "hidden";
      }
      if (show > 0.02)
        for (const [i, el] of labels.entries()) {
          const [, y] = project(pose, 0, 0, layerZ(pose, tags.length - 1 - i) + 1);
          el.style.transform = `translate(${pose.x + pose.scale * 112}px, ${y}px) translateY(-50%)`;
        }
    };

    const draw = (time: number) => {
      frame = 0;
      const dt = Math.min(0.05, before ? (time - before) / 1000 : 0.016);
      before = time;
      const goal = target();
      if (place < 0) place = goal;
      if (calm.matches) place = Math.round(goal);
      else place += (goal - place) * (1 - Math.exp(-dt * 11));
      if (Math.abs(goal - place) < 0.0005) place = goal;
      const pose = poseAt(list, place);
      if (!wide && place < 1) pose.y = list[0].y + (pose.y - list[0].y);

      const now = clock();
      const close = Math.abs(place - ESCAPEMENT) < 0.42;
      let seconds = now;
      let blur = 0;
      if (calm.matches) {
        gone = Math.floor(now / 60) * 60;
        seconds = gone + 0.125;
      } else if (!run.current) {
        seconds = slow;
      } else if (close) {
        // slowed down, and ninety times slower while the lever is touched
        const beat = Math.round(slow * 4) / 4;
        const near = Math.abs(slow - beat - 0.0012) < CONTACT * 1.25;
        slow += dt / (near ? 90 : 9);
        seconds = slow;
        gone = escapement(slow).gone;
      } else {
        const due = escapement(now).gone;
        const behind = apart(due, gone);
        if (Math.abs(behind) < 0.3) gone = due;
        else gone += behind * (1 - Math.exp(-dt * 3.2));
        slow = now;
        blur = Math.cos((now * 4 - Math.round(now * 4)) * Math.PI) * SWING * Math.PI * 4 * 0.013;
        if (Math.round(now * 4) % 2) blur = -blur;
      }
      if (!run.current && !calm.matches) gone = escapement(slow).gone;
      paint(c, size, pose, seconds, gone, look, blur);
      nameLayers(pose);

      const at = Math.round(place);
      if (at !== shownStop) {
        shownStop = at;
        setStop(at);
      }
      const p = close ? escapement(seconds).phase : "free";
      if (p !== lastSeen) {
        lastSeen = p;
        setPhase(p);
      }
      if (first) {
        first = false;
        setReady(true);
      }
      const moving = !calm.matches && (run.current || Math.abs(goal - place) > 0.0005);
      if (visible && moving && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const go = () => {
      if (frame || !visible || document.hidden) return;
      before = 0;
      frame = requestAnimationFrame(draw);
    };
    wake.current = go;

    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      go();
    });
    const resized = new ResizeObserver(() => {
      measure();
      go();
    });
    const minute = setInterval(() => calm.matches && go(), 30000);
    const start = () => {
      measure();
      seen.observe(stage);
      resized.observe(stage);
      go();
    };
    // the figures on the dial are drawn with the page font
    document.fonts.load(`300 16px ${look.font}`).then(start, start);
    addEventListener("scroll", go, { passive: true });
    document.addEventListener("visibilitychange", go);
    calm.addEventListener("change", go);
    return () => {
      cancelAnimationFrame(frame);
      clearInterval(minute);
      seen.disconnect();
      resized.disconnect();
      removeEventListener("scroll", go);
      document.removeEventListener("visibilitychange", go);
      calm.removeEventListener("change", go);
    };
  }, []);

  const jump = (id: string) =>
    document.getElementById(id)?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "center",
    });

  return (
    <section className={s.works} ref={wrap} aria-label="Inside a watch">
      <div className={s.hero}>
        <h1>Most watches that stop are only dry.</h1>
        <p>
          We take them apart, clean every part, oil them and put them back together. By hand, at one
          bench in Whitby.
        </p>
        <div className={s.heroActions}>
          <a className={s.button} href="#estimate">
            What’s wrong with mine?
          </a>
          <a className={s.textLink} href="#repairs">
            Prices
          </a>
        </div>
      </div>

      <div className={s.stage} ref={box} data-ready={ready || undefined}>
        {/* biome-ignore lint/performance/noImgElement: a still of the canvas below */}
        <img
          ref={still}
          className={s.still}
          src="/blocks/watch-repair/movement.webp"
          alt="An open watch movement: a deep green plate, steel wheels, ruby bearings and white hands"
          width={1200}
          height={1200}
          fetchPriority="high"
        />
        <canvas ref={canvas} />
        <div className={s.tags} ref={tagList}>
          {tags.map(([name, to]) => (
            <button key={name} type="button" onClick={() => jump(to)}>
              {name}
            </button>
          ))}
        </div>
        <button
          type="button"
          className={s.pause}
          onClick={() => {
            run.current = !run.current;
            setRunning(run.current);
            wake.current();
          }}
        >
          {running ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          <span>{running ? "Stop the watch" : "Start the watch"}</span>
        </button>
      </div>

      <ol className={s.stops}>
        {stops.map(({ id, title, text }, i) => (
          <li key={id} id={id} data-stop="" data-on={stop === i + 1 || undefined}>
            <h2>{title}</h2>
            <p>{text}</p>
            {id === "escapement" && (
              <ol className={s.phases}>
                {phases.map(([key, name, what]) => (
                  <li key={key} data-on={(stop === ESCAPEMENT && phase === key) || undefined}>
                    <strong>{name}</strong>
                    <span>{what}</span>
                  </li>
                ))}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
