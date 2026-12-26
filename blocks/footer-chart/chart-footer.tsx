"use client";

import { ArrowRight, Check } from "lucide-react";
import {
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Chart } from "./chart";
import { lineAt, SHEET } from "./coast";
import s from "./footer-chart.module.css";
import { clock, dusk, highs, lows, report, START } from "./tide";

const NAME = "Merrowby";
const lists = [
  { title: "The yard", links: ["Repairs", "Winter storage", "Moorings", "Boats for sale"] },
  { title: "Good to know", links: ["Finding us", "Book the slip", "Our boats", "Jobs"] },
];

/** The bay as a line on the sheet, from beyond the left edge to beyond the right one. */
const bay = (rise: number, down = 0) =>
  Array.from({ length: 48 }, (_, i) => -80 + i * 50)
    .map((x, i) => `${i ? "L" : "M"}${x} ${(lineAt(x, rise) + down).toFixed(1)}`)
    .join("");

/** The name along the coast, and a plain sea under it until the chart is drawn. */
function Name({ rise, id, className }: { rise: number; id: string; className: string }) {
  return (
    <svg className={`${s.name} ${className}`} viewBox={`0 0 ${SHEET} ${rise}`} aria-hidden="true">
      <g className={s.still}>
        {[s.sand, s.shallow, s.deep].map((tone, i) => (
          <path key={tone} className={tone} d={`${bay(rise, 24 + i * 46)}V3000H-80Z`} />
        ))}
      </g>
      <path id={id} d={bay(rise)} fill="none" />
      <text>
        <textPath href={`#${id}`} startOffset="136" textLength="1392" lengthAdjust="spacing">
          {NAME}
        </textPath>
      </text>
    </svg>
  );
}

export function ChartFooter() {
  const root = useRef<HTMLElement>(null);
  const water = useRef<HTMLCanvasElement>(null);
  const boat = useRef<HTMLCanvasElement>(null);
  const helm = useRef<HTMLButtonElement>(null);
  const chart = useRef<Chart | null>(null);
  const [live, setLive] = useState(false);
  const [hour, setHour] = useState(START);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const now = report(hour);

  useEffect(() => {
    const el = root.current;
    if (!el || !water.current || !boat.current) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gone = false;
    let rest: ReturnType<typeof setTimeout>;
    const fit = new ResizeObserver(() => chart.current?.fit());
    const [sheet, top] = [water.current, boat.current];

    // The lamp turns while somebody is here, and stops when the page is left alone.
    const awake = () => {
      el.dataset.lamp = "on";
      clearTimeout(rest);
      rest = setTimeout(() => {
        el.dataset.lamp = "rest";
      }, 25000);
    };
    const sight = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) awake();
      else el.dataset.lamp = "rest";
    });

    Promise.all([import("./chart"), document.fonts.ready]).then(([{ Chart }]) => {
      if (gone) return;
      chart.current = new Chart({
        water: sheet,
        boat: top,
        hour: START,
        calm,
        measure() {
          const box = el.getBoundingClientRect();
          const name = [...el.querySelectorAll<SVGElement>(`.${s.name}`)]
            .map((n) => ({ n, r: n.getBoundingClientRect() }))
            .find(({ r }) => r.width > 0);
          if (!name) return null;
          const move = (r: DOMRect) => new DOMRect(r.x - box.x, r.y - box.y, r.width, r.height);
          const at = move(name.r);
          return {
            width: box.width,
            height: box.height,
            low: (el.querySelector(`.${s.now}`)?.getBoundingClientRect().top ?? box.bottom) - box.y,
            coast: {
              left: at.x,
              top: at.y,
              scale: at.width / SHEET,
              rise: Number(name.n.getAttribute("viewBox")?.split(" ")[3]),
            },
            keep: [...el.querySelectorAll("[data-keep]")].map((k) =>
              move(k.getBoundingClientRect()),
            ),
          };
        },
        onPlaces(at, bank) {
          el.style.setProperty("--bank-x", `${bank.x}px`);
          el.style.setProperty("--bank-y", `${bank.y}px`);
          el.style.setProperty("--light-x", `${at.x}px`);
          el.style.setProperty("--light-y", `${at.y}px`);
        },
        onHour(h) {
          el.style.setProperty("--dusk", dusk(h).toFixed(3));
        },
        onSail(text) {
          helm.current?.setAttribute(
            "aria-description",
            text === "Aground" ? "The boat is aground" : `Bearing ${text}`,
          );
        },
      });
      chart.current.fit();
      fit.observe(el);
      sight.observe(el);
      setLive(true);
      // The tide runs from the printed hour to the visitor's own.
      const d = new Date();
      const mine = Math.round((d.getHours() + d.getMinutes() / 60) * 12) / 12;
      setHour(mine);
      chart.current.setHour(mine);
      el.addEventListener("pointermove", awake, { passive: true });
      el.addEventListener("keydown", awake);
    });
    return () => {
      gone = true;
      clearTimeout(rest);
      fit.disconnect();
      sight.disconnect();
      el.removeEventListener("pointermove", awake);
      el.removeEventListener("keydown", awake);
      chart.current?.close();
      chart.current = null;
    };
  }, []);

  const go = (to: number) => {
    setHour(to);
    chart.current?.setHour(to);
  };

  const steer = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" && e.type === "pointermove") return;
    const box = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - box.left, e.clientY - box.top];
    if ((e.target as Element).closest("a, input, form") || !chart.current?.isWater(x, y)) return;
    chart.current.sail({ x, y });
  };
  const keys = (e: KeyboardEvent) => {
    const by = (
      { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] } as Record<
        string,
        [number, number]
      >
    )[e.key];
    if (!by) return;
    e.preventDefault();
    chart.current?.nudge(...by);
  };
  const join = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <footer
      ref={root}
      className={s.footer}
      data-live={live || undefined}
      onPointerMove={steer}
      onPointerDown={steer}
    >
      <canvas ref={water} className={s.sheet} />
      <div className={s.night} aria-hidden="true">
        <span />
      </div>
      <canvas ref={boat} className={s.sheet} />
      <button
        ref={helm}
        type="button"
        className={s.helm}
        onKeyDown={keys}
        aria-label="Steer the boat with the arrow keys"
      />

      <div className={s.land}>
        <div className={s.lede}>
          <h2>
            Come in
            <br />
            on the tide
          </h2>
          <address>
            Merrowby Boatyard, Quay Lane
            <br />
            <a href="mailto:yard@merrowby.example">yard@merrowby.example</a>
            <br />
            <a href="tel:+441632960184">01632 960 184</a>
          </address>
        </div>

        <div className={s.middle}>
          {lists.map((l) => (
            <nav key={l.title} aria-label={l.title}>
              <h3>{l.title}</h3>
              <ul>
                {l.links.map((name) => (
                  <li key={name}>
                    <a href={`#${name.toLowerCase().replaceAll(" ", "-")}`}>{name}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className={s.right}>
          <table>
            <caption>Open</caption>
            <tbody>
              <tr>
                <th scope="row">Mon to Fri</th>
                <td>07:30</td>
                <td>17:00</td>
              </tr>
              <tr>
                <th scope="row">Saturday</th>
                <td>08:00</td>
                <td>13:00</td>
              </tr>
              <tr>
                <th scope="row">High water</th>
                {highs.map((h) => (
                  <td key={h}>{h}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Low water</th>
                {lows.map((h) => (
                  <td key={h}>{h}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <form className={s.post} onSubmit={join}>
          {sent ? (
            <p role="status">
              <Check aria-hidden="true" /> You are on the list. First letter on the 1st.
            </p>
          ) : (
            <>
              <label htmlFor="merrowby-mail">A letter a month: tides, boats, varnish</label>
              <span className={s.field}>
                <input
                  className={s.mail}
                  id="merrowby-mail"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit" aria-label="Send me the letter">
                  <ArrowRight aria-hidden="true" />
                </button>
              </span>
            </>
          )}
        </form>
      </div>

      <Name rise={330} id="merrowby-wide" className={s.wide} />
      <Name rise={170} id="merrowby-tall" className={s.tall} />
      <p className={`${s.place} ${s.sound}`} data-keep aria-hidden="true">
        Merrowby Sound
      </p>
      <p className={`${s.place} ${s.bank}`} data-keep aria-hidden="true">
        Cuckoo Sands
      </p>

      <div className={s.tide}>
        <p className={s.now} data-keep>
          <b>{now.depth}</b>
          <span>
            {now.move === "high water" || now.move === "low water"
              ? `, ${now.move}`
              : ` and ${now.move}`}
            .{" "}
          </span>
          <span>
            {now.open ? "The slip is open until" : "The slip is dry until"} {now.until}.
          </span>
        </p>
        <div className={s.scale} data-keep style={{ "--at": hour / 24 } as React.CSSProperties}>
          <input
            type="range"
            min={0}
            max={24}
            step={1 / 12}
            value={hour}
            onChange={(e) => go(Number(e.target.value))}
            aria-label="Hour of the day"
            aria-valuetext={`${clock(hour)}, ${now.depth}, ${now.move}`}
          />
          <span className={s.bar} aria-hidden="true" />
          <span className={s.mark} aria-hidden="true">
            <i>{clock(hour)}</i>
          </span>
          <span className={s.hours} aria-hidden="true">
            {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => (
              <i key={h} style={{ left: `${(h / 24) * 100}%` }}>
                {h}
              </i>
            ))}
          </span>
        </div>
        <p className={s.small} data-keep>
          © 2026 Merrowby Boatyard
          <a href="#privacy">Privacy</a>
          <a href="#terms">Terms</a>
        </p>
      </div>
    </footer>
  );
}
