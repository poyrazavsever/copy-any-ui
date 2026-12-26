"use client";

import { ChevronDown, Moon, Search, Sun } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Article, headings } from "./article";
import { cardOf, drawerOf, type GroupId, groups, look, type Tongue } from "./cards";
import s from "./docs-catalogue.module.css";
import { Drawer, type DrawerHandle } from "./drawer";

const versions = [
  { id: 3, name: "3.1" },
  { id: 2, name: "2.8" },
] as const;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const numbers = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

type Props = { light: CSSProperties; dark: CSSProperties };

export function Docs({ light, dark }: Props) {
  const [night, setNight] = useState(false);
  const [version, setVersion] = useState<2 | 3>(3);
  const [tongue, setTongue] = useState<Tongue>("js");
  const [open, setOpen] = useState("add");
  const [query, setQuery] = useState("");
  const [note, setNote] = useState("");
  const drawer = useMemo(() => drawerOf(version), [version]);
  const [at, setAt] = useState(() => drawer.findIndex((c) => c.id === "add"));
  const card = cardOf(open);
  const [group, setGroup] = useState<GroupId | "">(card.group);
  const [reading, setReading] = useState("example");
  const { hits } = useMemo(() => look(drawer, query), [drawer, query]);
  const searching = query.trim() !== "";

  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const deck = useRef<DrawerHandle>(null);
  const paper = useRef<HTMLElement>(null);
  const turn = useRef(0);
  const mac = useRef(false);
  const [key, setKey] = useState("Ctrl K");

  // The address can name a card, and it follows the one that is open.
  useEffect(() => {
    mac.current = /Mac|iPhone|iPad/.test(navigator.platform);
    if (mac.current) setKey("⌘ K");
    const id = location.hash.slice(1);
    const i = drawerOf(3).findIndex((c) => c.id === id);
    if (i < 0) return;
    setOpen(id);
    setGroup(cardOf(id).group);
    setAt(i);
  }, []);

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "k" || !(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey)
        return;
      e.preventDefault();
      field.current?.focus({ preventScroll: true });
      field.current?.select();
      root.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  }, []);

  // Which heading is being read
  // biome-ignore lint/correctness/useExhaustiveDependencies: another card has other headings
  useEffect(() => {
    const parts = [...(paper.current?.querySelectorAll<HTMLElement>("section[id]") ?? [])];
    let raf = 0;
    const find = () => {
      raf = 0;
      const line = innerHeight * 0.35;
      const end = document.documentElement.scrollHeight - innerHeight - scrollY < 4;
      const past = parts.filter((p) => p.getBoundingClientRect().top < line);
      const now = end && scrollY > 0 ? parts.at(-1) : (past.at(-1) ?? parts[0]);
      if (now) setReading(now.id.slice(4));
    };
    const scroll = () => {
      raf ||= requestAnimationFrame(find);
    };
    find();
    addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("scroll", scroll);
    };
  }, [open]);

  const put = (id: string) => {
    flushSync(() => {
      setOpen(id);
      setGroup(cardOf(id).group);
      setQuery("");
      setNote("");
    });
    history.replaceState(history.state, "", `#${id}`);
  };

  const read = (id: string, smooth: boolean) => {
    paper.current?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    document.getElementById("doc-title")?.focus({ preventScroll: true });
    if (id !== open) setReading("example");
  };

  /** The card rises, turns over, and its back opens out into the page. */
  const unfold = async (id: string) => {
    const mine = ++turn.current;
    const i = drawer.findIndex((c) => c.id === id);
    setAt(i);
    const sheet = paper.current;
    const from = deck.current?.card(i);
    if (calm() || !sheet || !from) {
      put(id);
      read(id, false);
      return;
    }
    await Promise.race([deck.current?.quiet(), wait(1300)]);
    if (mine !== turn.current) return;
    const face = from.querySelector<HTMLElement>("[data-face]") ?? from;
    const a = face.getBoundingClientRect();
    const b = sheet.getBoundingClientRect();
    const flyer = face.cloneNode(true) as HTMLElement;
    const wide = face.offsetWidth;
    flyer.removeAttribute("style");
    flyer.classList.add(s.flyer);
    Object.assign(flyer.style, { width: `${wide}px`, height: `${face.offsetHeight}px` });
    root.current?.append(flyer);
    from.style.setProperty("--gone", "0");
    const scale = a.width / wide;
    const to = { x: b.left + b.width / 2 - a.width / 2, y: Math.min(b.top, innerHeight * 0.55) };
    const old = sheet.animate(
      { opacity: [1, 0], transform: ["none", "translateY(1.5rem)"] },
      {
        duration: 240,
        easing: "ease-in",
        fill: "forwards",
      },
    );
    const place = (x: number, y: number, angle: number, z: number) =>
      `translate(${x}px, ${y}px) scale(${z}) perspective(1400px) rotateY(${angle}deg)`;
    const flight = flyer.animate(
      [
        { transform: place(a.left, a.top, 0, scale), easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" },
        {
          transform: place(a.left, a.top - 56, 0, scale * 1.04),
          offset: 0.38,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        { transform: place((a.left + to.x) / 2, to.y - 40, 90, scale * 1.1) },
      ],
      { duration: 560, fill: "forwards" },
    );
    await flight.finished.catch(() => {});
    flyer.remove();
    from.style.removeProperty("--gone");
    if (mine !== turn.current) {
      old.cancel();
      return;
    }
    put(id);
    old.cancel();
    // First the way there, while the page still lies where it belongs.
    read(id, true);
    const small = Math.min(1, (a.width * 1.1) / b.width);
    const high = `inset(0 0 calc(100% - ${Math.round(a.height)}px) 0)`;
    sheet.animate(
      [
        {
          transform: `translate(${(a.left - to.x) / 2}px, -40px) perspective(1400px) rotateY(-90deg) scale(${small})`,
          clipPath: high,
          easing: "cubic-bezier(0.1, 0.7, 0.3, 1)",
        },
        {
          transform: "translate(0, 0) perspective(1400px) rotateY(0deg) scale(1)",
          clipPath: high,
          offset: 0.55,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
        },
        {
          transform: "translate(0, 0) perspective(1400px) rotateY(0deg) scale(1)",
          clipPath: "inset(0 0 0 0)",
        },
      ],
      { duration: 860 },
    );
  };

  /** A cross reference: back to the drawer, along to the next card, and open it. */
  const refer = async (id: string) => {
    const mine = ++turn.current;
    const top = root.current?.getBoundingClientRect().top ?? 0;
    setQuery("");
    if (!calm() && top < -80) {
      root.current?.scrollIntoView({ behavior: "smooth" });
      const end = performance.now() + 900;
      while (performance.now() < end && (root.current?.getBoundingClientRect().top ?? 0) < -4)
        await wait(30);
      if (mine !== turn.current) return;
    }
    unfold(id);
  };

  /** Straight there, from the index and from previous and next. */
  const jump = (id: string) => {
    turn.current++;
    const by = drawer.findIndex((c) => c.id === id) - drawer.indexOf(card);
    setAt(drawer.findIndex((c) => c.id === id));
    put(id);
    read(id, false);
    if (calm() || !by) return;
    paper.current?.animate(
      [
        { transform: `translateX(${Math.sign(by) * 2}rem)`, opacity: 0.2 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 320, easing: "cubic-bezier(0.2, 0.9, 0.2, 1)" },
    );
  };

  const change = (next: 2 | 3) => {
    const all = drawerOf(next);
    const stays = all.includes(card);
    setVersion(next);
    setQuery("");
    setAt(stays ? all.indexOf(card) : 0);
    if (stays) return;
    put(all[0].id);
    setNote(`${card.name} came with version 3. Here is the first card of version 2 instead.`);
  };

  const search = (text: string) => {
    setQuery(text);
    const { best } = look(drawer, text);
    if (best >= 0) setAt(best);
  };

  const place = hits.indexOf(at);
  const from = Math.max(0, Math.min(place - 1, hits.length - 3));
  const listed = hits.slice(from, from + 3);

  return (
    <section
      ref={root}
      className={s.root}
      style={night ? dark : light}
      data-night={night}
      aria-label="Quarterday documentation"
    >
      <div className={s.bar}>
        <b className={s.brand}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 7h7l1.5-3h5L17 7h5v14H2z" />
          </svg>
          quarterday
        </b>
        <label className={s.version}>
          <span className={s.srOnly}>Version</span>
          <select value={version} onChange={(e) => change(Number(e.target.value) as 2 | 3)}>
            {versions.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden />
        </label>
        <button
          type="button"
          className={s.find}
          aria-label="Look up"
          onClick={() => {
            field.current?.focus({ preventScroll: true });
            root.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" });
          }}
        >
          <Search aria-hidden />
          <span>Look up</span>
          <kbd>{key}</kbd>
        </button>
        <button
          type="button"
          className={s.icon}
          aria-label={night ? "Light colours" : "Dark colours"}
          onClick={() => setNight(!night)}
        >
          {night ? <Sun aria-hidden /> : <Moon aria-hidden />}
        </button>
      </div>

      <div className={s.desk}>
        <div className={s.ask}>
          <h1>Dates, filed properly</h1>
          <p>A small library for the days of the year. Every page of its manual is a card.</p>
          <div className={s.search}>
            <Search aria-hidden />
            <input
              ref={field}
              role="combobox"
              aria-label="Look up a card"
              aria-expanded="true"
              aria-controls="catalogue-list"
              aria-autocomplete="list"
              aria-activedescendant={place >= 0 ? `catalogue-${drawer[at].id}` : undefined}
              placeholder="month, easter, age"
              autoComplete="off"
              spellCheck={false}
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                const last = hits.length - 1;
                const to = {
                  ArrowDown: Math.min(last, place + 1),
                  ArrowUp: Math.max(0, place - 1),
                  PageDown: Math.min(last, place + 5),
                  PageUp: Math.max(0, place - 5),
                }[e.key];
                if (to !== undefined && hits.length) {
                  e.preventDefault();
                  setAt(hits[to]);
                } else if (e.key === "Enter" && place >= 0) unfold(drawer[at].id);
                else if (e.key === "Escape") {
                  e.preventDefault();
                  setQuery("");
                }
              }}
            />
          </div>
          <div className={s.list}>
            <div id="catalogue-list" role="listbox" aria-label="Cards">
              {listed.map((i) => (
                // biome-ignore lint/a11y/useKeyWithClickEvents: the search field moves through the list and opens it
                <div
                  key={drawer[i].id}
                  id={`catalogue-${drawer[i].id}`}
                  role="option"
                  tabIndex={-1}
                  aria-selected={i === at}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => unfold(drawer[i].id)}
                >
                  <b>{drawer[i].name}</b>
                  <span>{drawer[i].line}</span>
                </div>
              ))}
            </div>
            {!hits.length && <p>Nothing filed under that. Try month, week or format.</p>}
            <span className={s.srOnly} role="status">
              {searching
                ? `${numbers[hits.length] ?? hits.length} ${hits.length === 1 ? "card" : "cards"}`
                : ""}
            </span>
          </div>
        </div>
        <Drawer
          ref={deck}
          cards={drawer}
          at={at}
          hits={hits}
          searching={searching}
          label={`Version ${versions.find((v) => v.id === version)?.name}, ${drawer.length} cards`}
          onAt={setAt}
          onOpen={(i) => unfold(drawer[i].id)}
        />
      </div>

      <div className={s.page}>
        <nav className={s.side} aria-label="All cards">
          {groups.map((g, k) => (
            <div key={g.id} style={{ "--tab": `var(--sec-tab-${k + 1})` } as CSSProperties}>
              <button
                type="button"
                aria-expanded={group === g.id}
                aria-controls={`catalogue-group-${g.id}`}
                onClick={() => setGroup(group === g.id ? "" : g.id)}
              >
                {g.name}
                <ChevronDown aria-hidden />
              </button>
              <ul id={`catalogue-group-${g.id}`} hidden={group !== g.id}>
                {drawer
                  .filter((c) => c.group === g.id)
                  .map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        aria-current={c.id === open ? "page" : undefined}
                        onClick={() => jump(c.id)}
                      >
                        {c.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>

        <article className={s.paper} ref={paper} aria-labelledby="doc-title">
          {version === 2 && (
            <p className={s.old}>
              {note || "You are reading version 2. Version 3 added span, easter and relative."}
              <button type="button" onClick={() => change(3)}>
                Go to 3.1
              </button>
            </p>
          )}
          <Article
            card={card}
            drawer={drawer}
            tongue={tongue}
            onTongue={setTongue}
            onRefer={refer}
            onTurn={jump}
          />
        </article>

        <nav className={s.here} aria-label="On this page">
          <p>On this page</p>
          <ul>
            {headings(card).map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  aria-current={reading === h.id ? "true" : undefined}
                  onClick={() =>
                    document
                      .getElementById(`doc-${h.id}`)
                      ?.scrollIntoView({ behavior: calm() ? "auto" : "smooth" })
                  }
                >
                  {h.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
