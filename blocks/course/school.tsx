"use client";

import { ArrowRight, Check, Clock3, Menu, Play, Plus, X } from "lucide-react";
import { type FormEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./course.module.css";
import { type Course, courses, euro, subjects } from "./data";
import { Lesson } from "./lessons";
import { burst, loopArrow, Mark, ring, underline } from "./marks";

const nav = [
  ["Courses", "#courses"],
  ["How it works", "#how"],
  ["Questions", "#questions"],
];

const steps = [
  {
    title: "Watch for ten minutes",
    text: "One teacher, one table, filmed from above. No intro music.",
    art: ["M18 22h84v58H18z", "M50 38v26l22-13z", "M44 96h32M60 80v16"],
  },
  {
    title: "Do it for thirty",
    text: "Pause, rewind, make a mess. The video waits on the hard part.",
    art: ["M26 92l8-26 50-50 18 18-50 50z", "M34 66l18 18M74 26l18 18", "M20 104c22-8 44 6 78-4"],
  },
  {
    title: "Send a photo",
    text: "Your teacher draws on top of it and sends it back within three days.",
    art: ["M14 30h92v64H14z", "M14 32l46 36 46-36", "M76 84l8 8 18-20"],
  },
];

const questions = [
  [
    "I have not drawn since school.",
    "Good, fewer habits to undo. Every course starts from holding the tool.",
  ],
  [
    "What do I need to buy?",
    "A pencil and paper for most of them. Lino needs a €19 kit; we list shops, we do not sell it.",
  ],
  [
    "When do the lessons happen?",
    "Whenever you sit down. Notes from teachers go out on Mondays and Thursdays.",
  ],
  ["Can I get my money back?", "Yes, until you open the third lesson. One email, no questions."],
];

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function School() {
  const [menu, setMenu] = useState(false);
  const [subject, setSubject] = useState<(typeof subjects)[number]>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [desk, setDesk] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const grid = useRef<HTMLUListElement>(null);
  const was = useRef(new Map<string, DOMRect>());

  const shown = courses.filter((c) => subject === "All" || c.subject === subject);
  const chosen = courses.filter((c) => desk.includes(c.id));

  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [menu]);

  const remember = () => {
    was.current = new Map(
      [...(grid.current?.querySelectorAll<HTMLElement>("[data-card]") ?? [])].map((el) => [
        el.dataset.card ?? "",
        el.getBoundingClientRect(),
      ]),
    );
  };

  /** Cards glide from where they were to where the new layout puts them. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after exactly these two layout changes
  useLayoutEffect(() => {
    const before = was.current;
    was.current = new Map();
    if (!before.size || still()) return;
    for (const el of grid.current?.querySelectorAll<HTMLElement>("[data-card]") ?? []) {
      const a = before.get(el.dataset.card ?? "");
      const b = el.getBoundingClientRect();
      const move = a && { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` };
      el.animate(
        [move || { opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }],
        {
          duration: 460,
          easing: "cubic-bezier(.2,.8,.2,1)",
        },
      );
    }
  }, [open, subject]);

  useEffect(() => {
    if (!open) return;
    const panel = document.getElementById("lesson");
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView({ block: "center", behavior: still() ? "auto" : "smooth" });
  }, [open]);

  const toggle = (id: string) => {
    remember();
    setNote("");
    setOpen((o) => (o === id ? null : id));
  };
  const start = () => {
    setSubject("All");
    if (open !== "jars") toggle("jars");
    else document.getElementById("lesson")?.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  const keep = (id: string) =>
    setDesk((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));

  const lesson = (c: Course) => (
    <li key="lesson" className={s.lesson}>
      <section id="lesson" tabIndex={-1} aria-label={`Mini lesson: ${c.title}`}>
        <div className={s.play}>
          <Lesson key={c.id} game={c.game} say={setNote} />
        </div>
        <div className={s.lessonText}>
          <button
            type="button"
            className={s.close}
            aria-label="Close the lesson"
            onClick={() => toggle(c.id)}
          >
            <X />
          </button>
          <h3>{c.task}</h3>
          <p className={s.note} aria-live="polite">
            {note}
          </p>
          <p>{c.covers}</p>
          <button
            type="button"
            className={s.solid}
            aria-pressed={desk.includes(c.id)}
            onClick={() => keep(c.id)}
          >
            {desk.includes(c.id) ? <Check /> : <Plus />}
            {desk.includes(c.id) ? "On your desk" : `Take the course, ${euro(c.price)}`}
          </button>
        </div>
      </section>
    </li>
  );

  const cells = shown.flatMap((c) => {
    const card = (
      <li key={c.id} data-card={c.id} data-open={open === c.id || undefined} className={s.card}>
        <button type="button" onClick={() => toggle(c.id)} aria-expanded={open === c.id}>
          <span className={s.photo}>
            {/* biome-ignore lint/performance/noImgElement: fixed local asset */}
            <img
              src={`/blocks/course/${c.photo}.webp`}
              width={820}
              height={560}
              alt=""
              loading="lazy"
            />
            <span className={s.tag} data-subject={c.subject}>
              {c.subject}
            </span>
            <span className={s.try}>
              <Play />
              Try a minute of it
            </span>
          </span>
          <span className={s.meta}>
            <Clock3 />
            {c.lessons} lessons, {c.hours} hours
          </span>
          <strong>{c.title}</strong>
          <span className={s.foot}>
            with {c.teacher}
            <b>{euro(c.price)}</b>
          </span>
        </button>
      </li>
    );
    return open === c.id ? [card, lesson(c)] : [card];
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <>
      <header className={s.header}>
        <a href="#top" className={s.logo}>
          <svg viewBox="0 0 40 40" aria-hidden="true">
            <path d="M5 27 26 6q8 5 8 13L18 35z" />
            <path d="M5 27l13 8M22 22l5 5" />
          </svg>
          Penknife
        </a>
        <nav id="school-nav" aria-label="Main" data-open={menu || undefined}>
          {nav.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setMenu(false)}>
              {label}
              <svg viewBox="0 0 80 10" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 6C14 1 22 9 36 5s26-3 42 0" pathLength={1} />
              </svg>
            </a>
          ))}
        </nav>
        <a href="#join" className={s.deskLink}>
          Your desk{desk.length ? ` (${desk.length})` : ""}
        </a>
        <button
          type="button"
          className={s.menu}
          aria-expanded={menu}
          aria-controls="school-nav"
          aria-label={menu ? "Close menu" : "Open menu"}
          onClick={() => setMenu((m) => !m)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className={s.hero} aria-labelledby="school-title">
          <div className={s.heroText}>
            <h1 id="school-title">
              Make something
              <Mark box="0 0 204 76" paths={loopArrow} className={s.heroArrow} delay={800} />
              <br />
              with your{" "}
              <span className={s.ringed}>
                hands
                <Mark
                  box="-6 0 316 134"
                  paths={ring}
                  className={s.ring}
                  delay={150}
                  width={7}
                  stretch
                />
              </span>
            </h1>
            <p>
              Evening courses in drawing, lettering, photography and print. Forty minutes a lesson,
              at your own table, with a teacher who writes back.
            </p>
            <div className={s.acts}>
              <button type="button" className={s.solid} onClick={start}>
                Draw your first circle
                <ArrowRight />
              </button>
              <a href="#how" className={s.roundLink}>
                <span>
                  <Play />
                </span>
                See how it works
              </a>
            </div>
          </div>
          <div className={s.scene}>
            <svg width="0" height="0" aria-hidden="true">
              <clipPath id="pebble" clipPathUnits="objectBoundingBox">
                <path d="M.55 0C.8 -.01 .98 .14 1 .4C1.01 .66 .88 .86 .68 .96C.5 1.04 .33 .97 .21 .86C.07 .71 -.01 .55 0 .38C.02 .15 .28 .01 .55 0Z" />
              </clipPath>
            </svg>
            <Mark box="0 0 100 100" paths={burst} className={s.burst} delay={900} width={2.6} />
            {/* biome-ignore lint/performance/noImgElement: fixed local asset */}
            <img
              className={s.pebble}
              src="/blocks/course/hero.webp"
              width={1080}
              height={1200}
              alt="A sketchbook with a drawing of a vase, beside a glass of pencils"
            />
            <button type="button" className={s.peach} onClick={start}>
              <strong>Drawing jars, badly then well</strong>
              <span>
                <Play />6 lessons with Tilda
              </span>
            </button>
            <p className={s.pill}>
              <strong>You need</strong> one pencil, any paper
            </p>
          </div>
        </section>

        <section className={s.strip} aria-labelledby="strip-title">
          <div className={s.photos}>
            {["pad", "brush", "lino"].map((n) => (
              // biome-ignore lint/performance/noImgElement: fixed local asset
              <img
                key={n}
                src={`/blocks/course/${n}.webp`}
                width={820}
                height={560}
                alt=""
                loading="lazy"
              />
            ))}
          </div>
          <a href="#how" className={s.simple}>
            <Mark
              box="0 0 220 90"
              paths={["M8 70C30 20 46 20 50 52s22 28 34-6 26-32 32-2 22 26 36-4 26-22 52-26"]}
              className={s.scribble}
              width={6}
            />
            <h2 id="strip-title">Short lessons, long evenings</h2>
            <span className={s.go}>
              <ArrowRight />
            </span>
          </a>
          <dl>
            <div>
              <dt>40 min</dt>
              <dd>for each lesson, washing up included</dd>
            </div>
            <div>
              <dt>€22</dt>
              <dd>for the shortest course, paid once</dd>
            </div>
            <div>
              <dt>Forever</dt>
              <dd>is how long the films stay yours</dd>
            </div>
          </dl>
        </section>

        <section className={s.courses} id="courses" aria-labelledby="courses-title">
          <div className={s.coursesHead}>
            <h2 id="courses-title">
              Six courses, <br />
              <span className={s.underlined}>
                each one playable
                <Mark box="0 0 306 34" paths={underline} className={s.underline} width={6} />
              </span>
            </h2>
            <p className={s.aside}>
              Press a card and try it
              <Mark
                box="0 0 120 90"
                paths={["M110 8C92 44 62 62 18 70", "M38 50 14 71 42 84"]}
                className={s.asideArrow}
                width={4}
              />
            </p>
          </div>
          <fieldset className={s.filter}>
            <legend className={s.sr}>Show courses in</legend>
            {subjects.map((x) => (
              <button
                key={x}
                type="button"
                aria-pressed={subject === x}
                onClick={() => {
                  remember();
                  setOpen(null);
                  setSubject(x);
                }}
              >
                {x}
              </button>
            ))}
          </fieldset>
          <ul ref={grid} className={s.grid}>
            {cells}
          </ul>
        </section>

        <section className={s.how} id="how" aria-labelledby="how-title">
          <h2 id="how-title">One evening, start to finish</h2>
          <ol>
            {steps.map((x, i) => (
              <li key={x.title}>
                <Mark
                  box="0 0 120 112"
                  paths={x.art}
                  className={s.art}
                  width={4.5}
                  delay={i * 250}
                />
                <h3>{x.title}</h3>
                <p>{x.text}</p>
                {i < 2 && (
                  <Mark
                    box="0 0 204 76"
                    paths={loopArrow}
                    className={s.between}
                    delay={700 + i * 250}
                    width={4.5}
                  />
                )}
              </li>
            ))}
          </ol>
        </section>

        <section className={s.questions} id="questions" aria-labelledby="questions-title">
          <h2 id="questions-title">Asked before the first lesson</h2>
          <div>
            {questions.map(([q, a], i) => (
              <details key={q} name="school-questions" open={i === 0}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.join} id="join" aria-labelledby="join-title">
          <div>
            <h2 id="join-title">Clear the table. Class is at eight.</h2>
            <Mark
              box="0 0 260 150"
              paths={[
                "M10 20C60 4 120 30 108 74 98 108 60 92 78 66c22-32 90-20 160 40",
                "M212 104l28 4-4-30",
              ]}
              className={s.joinArrow}
              width={7}
            />
          </div>
          <form onSubmit={submit}>
            <h3>Your desk</h3>
            {chosen.length ? (
              <ul>
                {chosen.map((c) => (
                  <li key={c.id}>
                    <span>{c.title}</span>
                    <span>{euro(c.price)}</span>
                    <button
                      type="button"
                      aria-label={`Take ${c.title} off your desk`}
                      onClick={() => keep(c.id)}
                    >
                      <X />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={s.empty}>
                Empty for now. Leave your email and we send one free lesson to start with.
              </p>
            )}
            {sent ? (
              <p className={s.sent} role="status">
                Done. Look in your inbox, then sharpen a pencil.
              </p>
            ) : (
              <div className={s.send}>
                <label>
                  Email
                  <input type="email" autoComplete="email" placeholder="you@home.eu" required />
                </label>
                <button type="submit">
                  {chosen.length
                    ? `Start for ${euro(chosen.reduce((n, c) => n + c.price, 0))}`
                    : "Send a lesson"}
                </button>
              </div>
            )}
          </form>
        </section>
      </main>

      <footer className={s.footer}>
        <a href="#top" className={s.logo}>
          Penknife
        </a>
        <p>Filmed in a former bicycle shop, Veldstraat 9, Ghent.</p>
        <a href="mailto:hello@penknife.example">hello@penknife.example</a>
      </footer>
    </>
  );
}
