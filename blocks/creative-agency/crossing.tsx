"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./creative-agency.module.css";

const NAME = ["H", "A", "L", "D", "O"];
const PHOTOS = [
  {
    src: "/blocks/creative-agency/face.webp",
    alt: "Portrait of a woman with short dark hair and a black roll neck",
  },
  { src: "/blocks/creative-agency/coat.webp", alt: "The shoulder of a wool coat on a dark hanger" },
  { src: "/blocks/creative-agency/calm.webp", alt: "Portrait of a man with his eyes closed" },
  { src: "/blocks/creative-agency/linen.webp", alt: "Linen shirts in a row on wooden hangers" },
];

/** Pictures slide through the name: before H, L and O, behind them A and D. */
export function Crossing() {
  const [now, setNow] = useState(0);
  const [before, setBefore] = useState(-1);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  const next = () => {
    setBefore(now);
    setNow((now + 1) % PHOTOS.length);
  };

  /* The pictures go through once by themselves and stop at the first one. */
  useEffect(() => {
    if (touched.current || (now === 0 && before !== -1)) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const r = box.current?.getBoundingClientRect();
      if (document.hidden || !r || r.bottom < 200) return;
      setBefore(now);
      setNow((now + 1) % PHOTOS.length);
    }, 3200);
    return () => clearInterval(id);
  }, [now, before]);

  return (
    <div className={s.crossing} ref={box}>
      <p className={s.word} aria-hidden="true">
        {NAME.map((letter) => (
          <span key={letter}>{letter}</span>
        ))}
      </p>
      {PHOTOS.map((p, i) => (
        <div
          key={p.src}
          className={`${s.photo} ${s.passing}`}
          data-at={i === now ? "here" : i === before ? "gone" : "waiting"}
          aria-hidden={i !== now}
        >
          {/* biome-ignore lint/performance/noImgElement: plain local webp */}
          <img src={p.src} alt={p.alt} />
        </div>
      ))}
      <button
        type="button"
        className={s.next}
        onClick={() => {
          touched.current = true;
          next();
        }}
      >
        <span className={s.hidden}>Next picture</span>
        <ArrowRight size={28} aria-hidden="true" />
      </button>
    </div>
  );
}

const SERVICES = [
  {
    name: "Names",
    text: "One word people can say on the phone. We check the register before we fall in love with it.",
    src: "/blocks/creative-agency/linen.webp",
    alt: "Linen shirts in a row on wooden hangers",
  },
  {
    name: "Websites",
    text: "Few pages, fast ones. You can change every sentence yourself on the day we leave.",
    src: "/blocks/creative-agency/calm.webp",
    alt: "Portrait of a man with his eyes closed",
  },
  {
    name: "Photos",
    text: "The real thing, close up, in one light. Two days of work give you pictures for a year.",
    src: "/blocks/creative-agency/coat.webp",
    alt: "The shoulder of a wool coat on a dark hanger",
  },
  {
    name: "Rooms",
    text: "Signs, stands, a stage. We draw it at full size on the floor before anybody builds it.",
    src: "/blocks/creative-agency/stage.webp",
    alt: "An empty concert stage with drums between tall panels of light",
  },
  {
    name: "Manuals",
    text: "The sheet that comes in the box. If it needs a second page, the product needs a new button.",
    src: "/blocks/creative-agency/speaker.webp",
    alt: "A wooden loudspeaker with two round cones",
  },
];

export function Services() {
  const [on, setOn] = useState(0);
  return (
    <div className={s.services}>
      <ul>
        {SERVICES.map((x, i) => (
          <li key={x.name} data-on={i === on}>
            <button
              type="button"
              aria-expanded={i === on}
              onClick={() => setOn(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(i)}
              onFocus={() => setOn(i)}
            >
              {x.name}
            </button>
            <div inert={i !== on}>
              <p>{x.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className={s.frame}>
        {SERVICES.map((x, i) => (
          <div key={x.name} className={s.photo} data-on={i === on} aria-hidden={i !== on}>
            {/* biome-ignore lint/performance/noImgElement: plain local webp */}
            <img src={x.src} alt={x.alt} loading="lazy" />
          </div>
        ))}
      </div>
    </div>
  );
}

const NEEDS = [
  { name: "A name and a mark", from: 4800 },
  { name: "A website", from: 9500 },
  { name: "Photos", from: 3200 },
  { name: "A room or a stand", from: 6400 },
  { name: "A manual", from: 2900 },
];
const BUDGETS = [
  { name: "Up to £5,000", most: 5000 },
  { name: "£5,000 to £10,000", most: 10000 },
  { name: "£10,000 to £25,000", most: 25000 },
  { name: "More", most: Number.POSITIVE_INFINITY },
];
const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export function Prices() {
  return (
    <ul className={s.prices}>
      {NEEDS.map((n) => (
        <li key={n.name}>
          <span>{n.name}</span>
          <b>{pounds(n.from)}</b>
        </li>
      ))}
    </ul>
  );
}

export function Brief() {
  const [needs, setNeeds] = useState(["A website"]);
  const [budget, setBudget] = useState(2);
  const [sent, setSent] = useState("");
  const sum = NEEDS.filter((n) => needs.includes(n.name)).reduce((a, n) => a + n.from, 0);
  const fits = sum <= BUDGETS[budget].most;

  if (sent)
    return (
      <p className={s.sent} role="status">
        Thank you, {sent}. Ottilie or Jae reads it today and calls you by Thursday.
      </p>
    );
  return (
    <form
      className={s.brief}
      onSubmit={(e) => {
        e.preventDefault();
        setSent(String(new FormData(e.currentTarget).get("name")).trim());
      }}
    >
      <fieldset>
        <legend>What do you need?</legend>
        <div className={s.needs}>
          {NEEDS.map((n) => (
            <label key={n.name}>
              <input
                type="checkbox"
                checked={needs.includes(n.name)}
                onChange={(e) =>
                  setNeeds(
                    e.target.checked ? [...needs, n.name] : needs.filter((x) => x !== n.name),
                  )
                }
              />
              <span>{n.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>What can you spend?</legend>
        <div className={s.budget}>
          {BUDGETS.map((b, i) => (
            <label key={b.name} data-filled={i <= budget}>
              <input
                type="radio"
                name="budget"
                checked={i === budget}
                onChange={() => setBudget(i)}
              />
              <span>{b.name}</span>
            </label>
          ))}
        </div>
        <p aria-live="polite">
          {sum === 0
            ? "Nothing chosen yet. Then write it below, in your own words."
            : fits
              ? `That starts at ${pounds(sum)}, so it fits.`
              : `That starts at ${pounds(sum)}. We would do it in two steps.`}
        </p>
      </fieldset>
      <label className={s.line}>
        What is not clear today?
        <textarea name="problem" rows={2} required />
      </label>
      <div className={s.pair}>
        <label className={s.line}>
          Your name
          <input name="name" required autoComplete="name" />
        </label>
        <label className={s.line}>
          Your email
          <input name="email" type="email" required autoComplete="email" />
        </label>
      </div>
      <button type="submit">Send the brief</button>
    </form>
  );
}
