"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Bag } from "./bag";
import s from "./game-backpack.module.css";
import { art, type ItemId, items, type MadeId, made, start } from "./items";
import { turnPage } from "./turn";

const tabs = ["Things", "To do", "Map", "Notes"] as const;

const jobs: { text: string; needs: MadeId }[] = [
  { text: "Get a light for the stairs", needs: "lantern-lit" },
  { text: "Open the boathouse", needs: "key" },
  { text: "Reach the gallery from outside", needs: "grapple" },
  { text: "Write to Ines", needs: "quill" },
];

const places = [
  {
    name: "Boathouse",
    x: 42,
    y: 61,
    note: "Locked. Through the gap in the boards you can see the keeper’s boat, dry, with the oars still in it. So he did not leave by sea.",
  },
  {
    name: "Long Hill",
    x: 46,
    y: 13,
    note: "Nothing up there but wind and one very sure goat. You can see both shores from the top, and no smoke on either.",
  },
  {
    name: "Lighthouse",
    x: 72,
    y: 33,
    note: "Forty minutes on foot from the jetty. The lamp has been dark since Sunday. The door is open, the stairs are not lit.",
  },
];

function Jobs({ done }: { done: (id: MadeId) => boolean }) {
  const left = jobs.filter((j) => !done(j.needs)).length;
  return (
    <>
      <div className={s.left}>
        <h1 className={s.title}>Before the ferry</h1>
        <ul className={s.jobs}>
          {jobs.map((j) => (
            <li key={j.needs} data-done={done(j.needs) || undefined}>
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M7 9c9-2 17-1 26-1 0 8 1 16-1 25-8 1-17 0-25 0C6 25 8 17 6 8" />
                <path pathLength="1" d="M11 20c4 3 6 6 8 9 4-9 9-17 18-25" />
              </svg>
              <span>
                {j.text}
                <span className={s.srOnly}>{done(j.needs) ? ", done" : ", not done"}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className={s.aside}>
          {left === 0
            ? "That is all of it. The ferry goes at six."
            : "Most of this is in the bag already, only not put together."}
        </p>
      </div>
      <div className={`${s.right} ${s.sketches}`} aria-hidden="true">
        {jobs.map((j) => (
          <span key={j.needs} data-done={done(j.needs) || undefined}>
            {/* biome-ignore lint/performance/noImgElement: static block */}
            <img src={art(`${j.needs}-line`)} alt="" width={640} height={640} />
            {/* biome-ignore lint/performance/noImgElement: static block */}
            <img src={art(j.needs)} alt="" width={640} height={640} />
          </span>
        ))}
      </div>
    </>
  );
}

function Island() {
  const [at, setAt] = useState(2);
  return (
    <>
      <div className={`${s.left} ${s.wide}`}>
        <h1 className={s.title}>The island</h1>
        <div className={s.map}>
          {/* biome-ignore lint/performance/noImgElement: static block */}
          <img src={art("map")} alt="Hand-drawn map of the island" width={1120} height={880} />
          {places.map((p, i) => (
            <button
              key={p.name}
              type="button"
              aria-pressed={at === i}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              onClick={() => setAt(i)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>
      <div className={`${s.right} ${s.slim}`} aria-live="polite">
        <div className={s.words} key={at}>
          <h2>{places[at].name}</h2>
          <p>{places[at].note}</p>
        </div>
      </div>
    </>
  );
}

function Notes() {
  return (
    <>
      <div className={s.left}>
        <h1 className={s.title}>Sunday</h1>
        <div className={s.prose}>
          <p>Came over on the last boat. Nobody on the jetty, though he knew I was coming.</p>
          <p>
            Two cups on his table, one of them still warm. The clock was wound this morning. A man
            who means to go away does not wind the clock.
          </p>
        </div>
      </div>
      <div className={`${s.right} ${s.second}`}>
        <h2 className={s.title}>Monday</h2>
        <div className={s.prose}>
          <p>
            Slept in the chair. Around three something scraped along the gallery, from the outside.
          </p>
          <p>The wind does not wear boots. Tomorrow I go up there, with a proper light.</p>
        </div>
      </div>
    </>
  );
}

export function Notebook() {
  const [bag, setBag] = useState({ cells: start, matches: 9 });
  const [picked, setPicked] = useState<ItemId>("lantern");
  const [tab, setTab] = useState(0);
  const book = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(null);
  const kept = useRef<HTMLImageElement[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const done = (id: MadeId) => bag.cells.includes(id);

  // Every drawing is kept at hand, so a turning page never shows an empty frame.
  useEffect(() => {
    const names = [...Object.keys(items), ...made.map((id) => `${id}-line`), "map"];
    kept.current = names.map((name) => {
      const img = new Image();
      img.src = art(name);
      return img;
    });
    return () => stop.current?.();
  }, []);

  const open = (next: number) => {
    const el = page.current;
    if (next === tab || !el || !book.current) return;
    stop.current?.();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTab(next);
      return;
    }
    const old = el.cloneNode(true) as HTMLElement;
    const ahead = next > tab;
    if (ahead) {
      // The page we leave goes over the rings, the new one is already lying there.
      stop.current = turnPage(book.current, el, null);
      flushSync(() => setTab(next));
    } else {
      flushSync(() => setTab(next));
      stop.current = turnPage(book.current, el, old);
    }
  };

  const key = (e: KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = (tab + by + tabs.length) % tabs.length;
    open(next);
    list.current?.querySelectorAll("button")[next]?.focus();
  };

  return (
    <div className={s.desk} data-lit={done("lantern-lit") || undefined}>
      <div className={s.book} ref={book}>
        <div className={s.tabs} role="tablist" aria-label="Pages" ref={list}>
          {tabs.map((name, i) => (
            <button
              key={name}
              type="button"
              role="tab"
              id={`tab-${i}`}
              aria-selected={tab === i}
              aria-controls="page"
              tabIndex={tab === i ? 0 : -1}
              onClick={() => open(i)}
              onKeyDown={key}
            >
              {name}
            </button>
          ))}
        </div>
        {/* biome-ignore lint/performance/noImgElement: static block */}
        <img className={s.pencil} src={art("pencil")} alt="" width={132} height={768} />
        <div className={s.pad} aria-hidden="true" />
        <div className={s.page} ref={page} id="page" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 0 && <Bag {...bag} picked={picked} onPick={setPicked} onChange={setBag} />}
          {tab === 1 && <Jobs done={done} />}
          {tab === 2 && <Island />}
          {tab === 3 && <Notes />}
        </div>
        <div className={s.glow} aria-hidden="true" />
        <div className={s.rings} aria-hidden="true" />
      </div>
    </div>
  );
}
