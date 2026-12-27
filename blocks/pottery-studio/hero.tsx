"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { type Dip, type Report, stuck } from "./dip";
import { glazeOf, glazes } from "./glazes";
import s from "./pottery-studio.module.css";
import { useStudio } from "./studio";

/** Rim radii per picture height, corrected for the camera looking down. */
const REACH = 3.6;
const STEP = 0.2;

function sentence({ phase, held, line, thick }: Report) {
  const time = `${held.toFixed(1)} s`;
  if (phase === "under")
    return held < 0.6
      ? `${time}. A thin coat so far.`
      : held < 2.6
        ? `${time}. A good coat. Come up when you like.`
        : `${time}. Thick. This one will run.`;
  if (phase === "bare") return "Bare clay. Push the rim under the glaze.";
  if (phase === "raw")
    return `${Math.round(line * 100)}% covered in ${time}. Dull, like all of them before the fire.`;
  if (phase === "firing") return "Fifty-two hours, in about six seconds.";
  if (!held) return "";
  if (stuck(line, thick)) return "It ran right off the foot. We keep a chisel for that.";
  if (thick > 0.75) return "Long runs, and they stopped just in time. Lucky.";
  if (thick > 0.5) return "An even coat with a few short runs. Textbook.";
  return "Thin, so the clay shows through. Some people do that on purpose.";
}

export function Hero() {
  const { glaze: id, setGlaze } = useStudio();
  const glaze = glazeOf(id);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dip = useRef<Dip | null>(null);
  const first = useRef(glaze);
  const heat = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const [live, setLive] = useState(false);
  const [report, setReport] = useState<Report>({
    phase: "fired",
    held: 0,
    line: 0.54,
    thick: 0.86,
  });
  const { phase } = report;

  useEffect(() => {
    const [view, box] = [canvas.current, stage.current];
    if (!view || !box) return;
    let gone = false;
    let stop = () => {};
    import("./dip").then(({ Dip }) => {
      if (gone) return;
      const door = (at: number, hole: number, hot: string, time: string) => {
        box.style.setProperty("--door", at.toFixed(4));
        box.style.setProperty("--hole", hole.toFixed(4));
        if (hot && heat.current) heat.current.textContent = hot;
        if (time && clock.current) clock.current.textContent = time;
      };
      try {
        dip.current = new Dip(
          view,
          first.current,
          matchMedia("(prefers-reduced-motion: reduce)").matches,
          setReport,
          door,
          getComputedStyle(box).getPropertyValue("--page-slate").trim(),
        );
      } catch {
        return; // No WebGL: the still picture stays and the buttons show the fired colours.
      }
      setLive(true);
      let near = true;
      const rest = () => dip.current?.rest(!near || document.hidden);
      const size = new ResizeObserver(() => dip.current?.fit());
      const seen = new IntersectionObserver(([entry]) => {
        near = entry.isIntersecting;
        rest();
      });
      const lost = () => {
        dip.current = null;
        door(0, 0, "", "");
        setLive(false);
      };
      size.observe(view);
      seen.observe(box);
      document.addEventListener("visibilitychange", rest);
      view.addEventListener("webglcontextlost", lost);
      stop = () => {
        size.disconnect();
        seen.disconnect();
        document.removeEventListener("visibilitychange", rest);
        view.removeEventListener("webglcontextlost", lost);
      };
    });
    return () => {
      gone = true;
      stop();
      dip.current?.close();
      dip.current = null;
    };
  }, []);

  useEffect(() => {
    dip.current?.setGlaze(glaze);
  }, [glaze]);

  const hand = useRef<{ y: number; from: number } | null>(null);
  const drop = () => {
    if (!hand.current) return;
    hand.current = null;
    dip.current?.release();
  };
  const grip = {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (e.button || !dip.current?.grab()) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      hand.current = { y: e.clientY, from: dip.current.height };
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const h = hand.current;
      if (!h || !stage.current) return;
      dip.current?.move(h.from - ((e.clientY - h.y) * REACH) / stage.current.clientHeight);
    },
    onPointerUp: drop,
    onPointerCancel: drop,
    onKeyDown(e: KeyboardEvent) {
      const d = dip.current;
      if (!d) return;
      const by = { ArrowDown: -STEP, ArrowUp: STEP, PageDown: -0.6, PageUp: 0.6 }[e.key];
      if (e.key === "Enter" && phase === "raw") d.shut();
      else if (e.key === "Home" || e.key === "Escape") d.release();
      else if (by && d.grab()) {
        const to = d.height + by;
        d.move(to);
        if (by > 0 && to > 1.25) d.release();
      } else return;
      e.preventDefault();
    },
    onBlur: () => {
      if (!hand.current) dip.current?.release();
    },
  };

  const said = sentence(report);
  const under = phase === "under";

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.heroText}>
        <h1 id="hero-title">
          <span>
            In goes{" "}
            <span className={s.word} key={`${id}-from`}>
              {glaze.from},
            </span>
          </span>{" "}
          <span>
            out comes{" "}
            <span className={s.word} key={`${id}-to`}>
              {glaze.to}.
            </span>
          </span>
        </h1>
        <p className={s.lead}>
          {said || (
            <>
              Footring is an open pottery studio in Stroud. This bowl is yours: drag it down into
              the bucket, then shut the kiln.
            </>
          )}
        </p>
        <div className={s.heroActions}>
          {phase === "raw" ? (
            <button type="button" className={s.button} onClick={() => dip.current?.shut()}>
              Shut the kiln
            </button>
          ) : phase === "firing" ? (
            <button type="button" className={s.button} onClick={() => dip.current?.finish()}>
              Open it now
            </button>
          ) : (
            <button
              type="button"
              className={s.button}
              disabled={under}
              onClick={() => (live ? dip.current?.auto() : setGlaze(next(id)))}
            >
              {!live
                ? "Try the next bucket"
                : report.held && phase === "fired"
                  ? "Dip another"
                  : "Dip it for me"}
            </button>
          )}
          <a className={s.quiet} href="#classes">
            Book a class
          </a>
        </div>
        <fieldset className={s.buckets}>
          <legend>In the bucket: {glaze.name}</legend>
          <div>
            {glazes.map((g) => (
              <label key={g.id} title={g.name}>
                <input
                  type="radio"
                  name="bucket"
                  checked={g.id === id}
                  onChange={() => setGlaze(g.id)}
                  aria-label={g.name}
                />
                <span style={{ background: g.raw }} />
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div
        className={s.stage}
        ref={stage}
        data-live={live || undefined}
        style={{ "--door": 0, "--hole": 0 } as CSSProperties}
      >
        {/* biome-ignore lint/performance/noImgElement: this block is copied into projects without next/image set up */}
        <img
          className={s.still}
          src={glaze.still}
          width={1300}
          height={1300}
          alt={`A glossy ${glaze.to} bowl over a bucket of dull ${glaze.from} glaze`}
          hidden={live}
        />
        <div className={s.scene} aria-hidden="true">
          <canvas ref={canvas} />
        </div>
        {live && (
          <div
            className={s.grip}
            role="slider"
            tabIndex={0}
            aria-label="Bowl over the bucket, arrow down dips it"
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(phase === "bare" || !report.held ? 0 : report.line * 100)}
            aria-valuetext={said || "Waiting over the bucket"}
            data-busy={phase === "firing" || undefined}
            {...grip}
          />
        )}
        <div className={s.door} aria-hidden="true">
          <div className={s.doorHole} />
          <p>
            <span ref={heat}>20 °C</span>
            <span ref={clock}>Friday 06:00</span>
          </p>
        </div>
      </div>
      <p className={s.hidden} role="status">
        {phase === "under" ? "" : said}
      </p>
    </section>
  );
}

const next = (id: string) => glazes[(glazes.findIndex((g) => g.id === id) + 1) % glazes.length].id;
