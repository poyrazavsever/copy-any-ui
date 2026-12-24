"use client";

import { Check, Pencil } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import s from "./game-avatar.module.css";
import { Friend, find, Gear, items, type Look, type Slot, type Stat, type Wear } from "./gear";
import { Hero } from "./hero";
import { League } from "./league";
import { Rig } from "./rig";
import { ShapeDefs } from "./shapes";

const first: Look = {
  hat: { id: "toadstool", tone: 0 },
  coat: { id: "duffel", tone: 0 },
  lamp: { id: "storm", tone: 0 },
  boots: { id: "wellies", tone: 0 },
  friend: { id: "moth", tone: 0 },
};

const tabs: { slot: Slot; label: string; icon: ReactNode }[] = [
  {
    slot: "hat",
    label: "Hats",
    icon: (
      <path d="M2 17.500c0-1.300 2.200-2.200 4.600-2.700C7 9.500 8.600 5 12 5s5 4.500 5.400 9.800c2.400.5 4.600 1.400 4.600 2.700 0 1.900-4.500 3-10 3s-10-1.100-10-3Z" />
    ),
  },
  {
    slot: "coat",
    label: "Coats",
    icon: (
      <path d="M8.700 3h6.600l4 2.200c.6.300.9.900 1 1.500L21.800 16l-3.500.8-.9-4V21H6.600v-8.200l-.9 4-3.500-.8 1.500-9.300c.1-.6.4-1.200 1-1.500L8.700 3Zm2.700 6v9h1.200V9h-1.200Z" />
    ),
  },
  {
    slot: "lamp",
    label: "Lamps",
    icon: (
      <path d="M12 .800a2.700 2.700 0 0 1 2 4.500h1.300l4 4.500H4.700l4-4.500H10a2.700 2.700 0 0 1 2-4.500Zm0 1.600a1.100 1.100 0 1 0 0 2.200 1.100 1.100 0 0 0 0-2.200ZM6 10.800h1.900v7.900H6v-7.900Zm10.100 0H18v7.900h-1.900v-7.900ZM12 11c2 2.300 2.700 3.500 2.700 4.800a2.700 2.700 0 0 1-5.400 0c0-1.300.7-2.500 2.700-4.800ZM4.700 19.800h14.600v2.700H4.700v-2.700Z" />
    ),
  },
  {
    slot: "boots",
    label: "Boots",
    icon: (
      <path d="M7 2.500h8.500V6H7V2.500ZM7.300 7.500h7.900l.4 5.300c2.900.7 5.900 1.800 5.900 4.700H7V13l.3-5.500ZM7 19h14.500v2.500h-7L13.300 20H12l-.5 1.500H7V19Z" />
    ),
  },
  {
    slot: "friend",
    label: "Companions",
    icon: (
      <path d="M12 8.200c.8 0 1.500.6 1.700 1.400C15 6.500 18 4 21.800 4c.6 4-.6 7.800-4.300 9.200 1.300 1 1.600 3 .8 5-2.300.3-4.200-.7-5-2.700L12 19l-1.300-3.500c-.8 2-2.700 3-5 2.700-.8-2-.5-4 .8-5C2.800 11.800 1.600 8 2.200 4 6 4 9 6.500 10.300 9.600c.2-.8.9-1.400 1.700-1.400Z" />
    ),
  },
];

const stats: { id: Stat; label: string; base: number }[] = [
  { id: "glow", label: "Glow", base: 34 },
  { id: "warmth", label: "Warmth", base: 26 },
  { id: "hush", label: "Hush", base: 38 },
  { id: "pace", label: "Pace", base: 42 },
];

const slots = tabs.map((t) => t.slot);
const total = (look: Look, stat: Stat, base: number) =>
  slots.reduce((sum, slot) => sum + (find(slot, look[slot].id).gives[stat] ?? 0), base);
const same = (a: Look, b: Look) =>
  slots.every((k) => a[k].id === b[k].id && a[k].tone === b[k].tone);

const key = "low-wood-look";
const sparks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Reads the saved look, and ignores anything it does not recognise. */
function read(): { look: Look; name: string } | null {
  try {
    const raw = JSON.parse(localStorage.getItem(key) ?? "null");
    const ok = slots.every(
      (k) => find(k, raw.look[k].id) && (raw.look[k].tone === 0 || raw.look[k].tone === 1),
    );
    return ok && typeof raw.name === "string" ? raw : null;
  } catch {
    return null;
  }
}

export function Wardrobe({ forest, thicket }: { forest: ReactNode; thicket: ReactNode }) {
  const [look, setLook] = useState(first);
  const [worn, setWorn] = useState(first);
  const [saved, setSaved] = useState(first);
  const [name, setName] = useState("Fenn");
  const [draft, setDraft] = useState<string | null>(null);
  const [tab, setTab] = useState<Slot>("hat");
  const [news, setNews] = useState("");
  const [glad, setGlad] = useState(0);

  const stage = useRef<HTMLElement>(null);
  const hero = useRef<SVGSVGElement>(null);
  const friend = useRef<HTMLDivElement>(null);
  const beams = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const pencil = useRef<HTMLButtonElement>(null);
  const rig = useRef<Rig | null>(null);

  useEffect(() => {
    const kept = read();
    if (!kept) return;
    setLook(kept.look);
    setWorn(kept.look);
    setSaved(kept.look);
    setName(kept.name);
  }, []);

  useEffect(() => {
    const el = stage.current;
    if (!el || !hero.current || !friend.current || !beams.current || !wash.current) return;
    const quiet = matchMedia("(prefers-reduced-motion: reduce)");
    let seen = true;
    let r: Rig;
    const run = () => (seen && !document.hidden ? r.start() : r.stop());
    const build = () => {
      r?.destroy();
      r = new Rig(
        el,
        hero.current as SVGSVGElement,
        friend.current as HTMLElement,
        beams.current as HTMLElement,
        wash.current as HTMLElement,
        quiet.matches,
      );
      rig.current = r;
      run();
    };
    build();
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      el.toggleAttribute("data-away", !seen);
      run();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => r.measure());
    ro.observe(el);
    ro.observe(hero.current);
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const busy = (e.target as Element).closest("button, fieldset, dl, form") !== null;
      r.point(e.clientX - b.left, e.clientY - b.top, busy);
    };
    let rest = 0;
    const leave = () => r.leave();
    const up = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      clearTimeout(rest);
      rest = window.setTimeout(leave, 1800);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    const out = (e: PointerEvent) => e.pointerType === "mouse" && leave();
    el.addEventListener("pointerleave", out);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    document.addEventListener("visibilitychange", run);
    quiet.addEventListener("change", build);
    return () => {
      clearTimeout(rest);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", out);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", run);
      quiet.removeEventListener("change", build);
      r.destroy();
    };
  }, []);

  const pop = (slot: Slot) => {
    const el = burst.current;
    const box = hero.current?.getBoundingClientRect();
    const home = stage.current?.getBoundingClientRect();
    if (!el || !box || !home || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = {
      hat: [0.5, 0.17],
      coat: [0.5, 0.58],
      lamp: [0.895, 0.31],
      boots: [0.5, 0.82],
      friend: [0.14, 0.26],
    }[slot];
    el.style.left = `${box.left - home.left + box.width * at[0]}px`;
    el.style.top = `${box.top - home.top + box.height * at[1]}px`;
    [...el.children].forEach((c, i) => {
      const a = (i / sparks.length) * Math.PI * 2 + 0.3;
      const far = box.width * (i % 2 ? 0.3 : 0.22);
      const x = Math.cos(a) * far;
      const y = Math.sin(a) * far * 0.8;
      for (const old of c.getAnimations()) old.cancel();
      c.animate(
        [
          {
            transform: `translate(${x * 0.35}px,${y * 0.35}px) rotate(${i * 50}deg) scale(0)`,
            opacity: 1,
          },
          {
            transform: `translate(${x * 0.85}px,${y * 0.85}px) rotate(${i * 50 + 70}deg) scale(1)`,
            opacity: 1,
            offset: 0.4,
          },
          {
            transform: `translate(${x}px,${y + 46}px) rotate(${i * 50 + 160}deg) scale(0.5)`,
            opacity: 0,
          },
        ],
        { duration: 760 + (i % 3) * 120, easing: "cubic-bezier(0.16, 0.8, 0.4, 1)" },
      );
    });
  };

  const pick = (slot: Slot, next: Wear) => {
    setLook((l) => ({ ...l, [slot]: next }));
    const item = find(slot, next.id);
    const gains = stats
      .filter((x) => item.gives[x.id])
      .map((x) => `${x.label} ${(item.gives[x.id] ?? 0) > 0 ? "+" : ""}${item.gives[x.id]}`);
    setNews(`${name} tries the ${item.name}, ${item.tones[next.tone].name}. ${gains.join(", ")}.`);
    // The slot is redrawn in its new colour first, then its picture takes off.
    requestAnimationFrame(() => {
      const icon = stage.current?.querySelector<SVGElement>(`[data-item="${next.id}"] svg`);
      const land = () => {
        flushSync(() => setWorn((w) => ({ ...w, [slot]: next })));
        pop(slot);
      };
      if (icon && rig.current) rig.current.wear(slot, icon, land);
      else land();
    });
  };

  const save = () => {
    if (clean) return;
    setSaved(look);
    setGlad((n) => n + 1);
    setNews(`Saved. ${name} wears this look in the league now.`);
    try {
      localStorage.setItem(key, JSON.stringify({ look, name }));
    } catch {
      // Private windows may refuse storage. The look still holds until the page closes.
    }
    rig.current?.cheer();
  };

  const rename = () => {
    const next = (draft ?? "").trim();
    if (next) {
      setName(next);
      try {
        localStorage.setItem(key, JSON.stringify({ look: saved, name: next }));
      } catch {
        // See above.
      }
    }
    setDraft(null);
    requestAnimationFrame(() => pencil.current?.focus());
  };

  const step = (e: KeyboardEvent) => {
    const i = slots.indexOf(tab);
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: slots.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const next = slots[(to + slots.length) % slots.length];
    setTab(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const clean = same(look, saved);
  const chosen = look[tab];
  const item = find(tab, chosen.id);
  const label = tabs.find((t) => t.slot === tab)?.label ?? "";
  const pal = find("friend", worn.friend.id);
  const light = find("lamp", worn.lamp.id).tones[worn.lamp.tone].main;

  return (
    <>
      <League name={name} saved={saved} />

      <section
        ref={stage}
        className={s.stage}
        style={{ "--lamp": light } as CSSProperties}
        aria-label="Wardrobe"
      >
        <ShapeDefs className={s.defs} />
        <div className={s.scene} data-glad={glad ? (glad % 2 ? "odd" : "even") : undefined}>
          {forest}
          <div ref={wash} className={s.wash} />
          <div ref={beams} className={s.beams} />
          {thicket}
        </div>

        <header className={s.top}>
          {draft === null ? (
            <h1 className={s.name}>
              {name}
              <button
                ref={pencil}
                type="button"
                className={s.pencil}
                aria-label="Rename"
                onClick={() => setDraft(name)}
              >
                <Pencil aria-hidden="true" />
              </button>
            </h1>
          ) : (
            <form
              className={s.rename}
              onSubmit={(e) => {
                e.preventDefault();
                rename();
              }}
            >
              <input
                aria-label="Keeper's name"
                value={draft}
                maxLength={12}
                ref={(el) => {
                  if (el && document.activeElement !== el) el.select();
                }}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setDraft(null)}
              />
              <button type="submit" aria-label="Keep this name">
                <Check aria-hidden="true" />
              </button>
            </form>
          )}
          <button type="button" className={s.save} aria-disabled={clean} onClick={save}>
            {clean && <Check aria-hidden="true" />}
            {clean ? "Saved" : "Save look"}
          </button>
        </header>

        <div className={s.hero}>
          <Hero ref={hero} worn={worn} />
        </div>

        <div className={s.tabs} role="tablist" aria-label="Wardrobe" onKeyDown={step}>
          {tabs.map((t) => (
            <button
              key={t.slot}
              id={`tab-${t.slot}`}
              type="button"
              role="tab"
              title={t.label}
              aria-label={t.label}
              aria-selected={tab === t.slot}
              aria-controls="wardrobe-panel"
              tabIndex={tab === t.slot ? 0 : -1}
              onClick={() => setTab(t.slot)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {t.icon}
              </svg>
            </button>
          ))}
        </div>

        <div id="wardrobe-panel" className={s.panel} role="tabpanel" aria-labelledby={`tab-${tab}`}>
          <fieldset key={tab} className={s.slots}>
            <legend className={s.srOnly}>{label}</legend>
            {items[tab].map((i) => {
              const on = i.id === chosen.id;
              return (
                <label key={i.id} className={s.slot} data-item={i.id} title={i.name}>
                  <input
                    type="radio"
                    name="item"
                    aria-label={i.name}
                    checked={on}
                    onChange={() => pick(tab, { id: i.id, tone: 0 })}
                  />
                  <span>
                    <Gear slot={tab} id={i.id} tone={on ? chosen.tone : 0} />
                  </span>
                </label>
              );
            })}
          </fieldset>

          <div className={s.card}>
            <div className={s.about}>
              <h2>{item.name}</h2>
              <p>{item.note}</p>
            </div>
            <fieldset className={s.tones}>
              <legend className={s.srOnly}>Colour</legend>
              {item.tones.map((t, k) => (
                <label key={t.name}>
                  <input
                    type="radio"
                    name="tone"
                    checked={chosen.tone === k}
                    onChange={() => pick(tab, { id: item.id, tone: k as 0 | 1 })}
                  />
                  <span
                    style={{
                      background: `linear-gradient(135deg, ${t.main} 50%, ${tab === "lamp" ? t.trim : t.deep} 50%)`,
                    }}
                  />
                  {t.name}
                </label>
              ))}
            </fieldset>
            <dl className={s.stats}>
              {stats.map((x) => {
                const now = total(look, x.id, x.base);
                const diff = now - total(saved, x.id, x.base);
                return (
                  <div key={x.id}>
                    <dt>{x.label}</dt>
                    <dd>
                      {diff !== 0 && (
                        <span className={s.diff} data-less={diff < 0 || undefined}>
                          {diff > 0 ? `+${diff}` : `−${-diff}`}
                        </span>
                      )}
                      {now}
                    </dd>
                    <span className={s.bar} aria-hidden="true">
                      <span style={{ transform: `scaleX(${now / 100})` }} />
                    </span>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        <div ref={friend} className={s.friend} aria-hidden="true">
          <svg viewBox="-84 -74 168 148" aria-hidden="true">
            <Friend id={pal.id} t={pal.tones[worn.friend.tone]} wing={s.wing} />
          </svg>
        </div>
        <div ref={burst} className={s.burst} aria-hidden="true">
          {sparks.map((i) => (
            <i key={i} />
          ))}
        </div>
        <p className={s.srOnly} aria-live="polite">
          {news}
        </p>
      </section>
    </>
  );
}
