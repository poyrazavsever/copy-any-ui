"use client";

import { ArrowLeft, ArrowRight, Undo2 } from "lucide-react";
import {
  type CSSProperties,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Envelope } from "./envelope";
import { Flight, type Spot, type Trip } from "./flight";
import s from "./inbox-holes.module.css";
import { type HoleId, holes, type Letter, letters, senders } from "./post";
import { Sheet } from "./sheet";

type Place = "pile" | HoleId;
type Item = { id: string; place: Place };

const byId = new Map(letters.map((l) => [l.id, l]));
const first: Item[] = letters.map((l) => ({ id: l.id, place: l.lies ?? "pile" }));
const nameOf = (h: HoleId) => holes.find((o) => o.id === h)?.name ?? "";
const count = (n: number) => `${n} ${n === 1 ? "letter" : "letters"}`;
// Every letter lies a little differently, always the same way.
const lean = new Map(letters.map((l, i) => [l.id, [(i * 53) % 11, (i * 29) % 13]]));
const tilt = (id: string, by: number) => (((lean.get(id)?.[0] ?? 5) - 5) / 5) * by;
const shift = (id: string, by: number) => (((lean.get(id)?.[1] ?? 6) - 6) / 6) * by;

/** One point perspective: the wall is seen from its middle, so every box shows other sides. */
function Box({ col, row }: { col: number; row: number }) {
  const vx = (col - 1.5) / 1.5;
  const l = 5 * (1 - vx * 0.9);
  const r = 100 - 5 * (1 + vx * 0.9);
  const t = row ? 5 : 13;
  const b = row ? 88 : 95;
  return (
    <svg className={s.box} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path className={s.back} d={`M${l} ${t}H${r}V${b}H${l}z`} />
      <path className={s.roof} d={`M0 0H100L${r} ${t}H${l}z`} />
      <path className={s.left} d={`M0 0 ${l} ${t}V${b}L0 100z`} />
      <path className={s.right} d={`M100 0 ${r} ${t}V${b}L100 100z`} />
      <path className={s.floor} d={`M0 100 ${l} ${b}H${r}L100 100z`} />
    </svg>
  );
}

export function Room() {
  const [items, setItems] = useState(first);
  const [past, setPast] = useState<Item[][]>([]);
  const [desk, setDesk] = useState<Place>("pile");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [aim, setAim] = useState<HoleId | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const [sender, setSender] = useState("Halden Print");
  const [goal, setGoal] = useState<HoleId>("bills");
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLButtonElement>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const spots = useRef(new Map<string, HTMLElement>());
  const boxes = useRef(new Map<HoleId, HTMLElement>());
  const hand = useRef({
    id: -1,
    x: 0,
    y: 0,
    sx: 0,
    sy: 0,
    vx: 0,
    vy: 0,
    at: 0,
    r: 0,
    moved: false,
  });
  const focus = useRef(false);

  const lying = items.filter((i) => i.place === desk);
  const onDesk = desk === "pile" ? lying : [...lying].reverse();
  const current = onDesk[0]?.id;
  const waiting = items.filter((i) => i.place === "pile").length;
  const matches = items.filter((i) => i.place === "pile" && byId.get(i.id)?.from === sender);
  const flying = new Set(trips.map((t) => t.letter.id));

  const spotOf = useCallback((el: HTMLElement | undefined, r: number): Spot | null => {
    const home = root.current?.getBoundingClientRect();
    if (!el || !home) return null;
    const b = el.getBoundingClientRect();
    return {
      x: b.left + b.width / 2 - home.left,
      y: b.top + b.height / 2 - home.top,
      w: el.offsetWidth,
      r,
    };
  }, []);

  const send = useCallback(
    (ids: string[], hole: HoleId, v = { x: 0, y: 0 }, r = 0) => {
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const next: Trip[] = [];
      ids.forEach((id, i) => {
        const letter = byId.get(id);
        const from = spotOf(cards.current.get(id), r || tilt(id, 5));
        if (letter && from && !calm) next.push({ letter, from, v, delay: i * 130 });
      });
      focus.current = document.activeElement === top.current;
      setPast((p) => [...p.slice(-19), items]);
      setTrips((t) => [...t.filter((o) => !ids.includes(o.letter.id)), ...next]);
      const rest = items.filter((i) => !ids.includes(i.id));
      setItems([...rest, ...ids.map((id) => ({ id, place: hole }))]);
      const left = rest.filter((i) => i.place === "pile").length;
      setSaid(
        `${ids.length > 1 ? count(ids.length) : `The letter from ${byId.get(ids[0])?.from}`} went to ${nameOf(hole)}. ${left ? `${count(left)} left.` : "All sorted."}`,
      );
      if (desk !== "pile" && !rest.some((i) => i.place === desk)) setDesk("pile");
    },
    [items, desk, spotOf],
  );

  const leaf = useCallback(
    (by: 1 | -1) => {
      if (onDesk.length < 2) return;
      const ids = onDesk.map((i) => i.id);
      const order = by > 0 ? [...ids.slice(1), ids[0]] : [ids[ids.length - 1], ...ids.slice(0, -1)];
      const moved = by > 0 ? ids[0] : order[0];
      const el = cards.current.get(moved);
      if (el && !matchMedia("(prefers-reduced-motion: reduce)").matches)
        el.animate(
          [
            { translate: "0 0", zIndex: by > 0 ? 40 : 0 },
            { translate: `${by * -64}% -6%`, zIndex: by > 0 ? 40 : 0, offset: 0.45 },
            { translate: `${by * -64}% -6%`, zIndex: by > 0 ? 0 : 40, offset: 0.46 },
            { translate: "0 0", zIndex: by > 0 ? 0 : 40 },
          ],
          { duration: 460, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
        );
      focus.current = document.activeElement === top.current;
      const sorted = desk === "pile" ? order : [...order].reverse();
      setItems([
        ...items.filter((i) => i.place !== desk),
        ...sorted.map((id) => ({ id, place: desk })),
      ]);
    },
    [items, desk, onDesk],
  );

  const undo = useCallback(() => {
    const last = past[past.length - 1];
    if (!last) return;
    setPast(past.slice(0, -1));
    setItems(last);
    setTrips([]);
    setDesk("pile");
    setSaid("Taken back.");
  }, [past]);

  /** Takes everything out of a hole and spreads it on the desk, or goes back to the new post. */
  const lay = (place: Place) => {
    const from = place === "pile" ? null : boxes.current.get(place)?.getBoundingClientRect();
    entry.current = from
      ? { x: from.left + from.width / 2, y: from.top + from.height / 2 }
      : "below";
    // The next key press should find the letters, not the hole.
    focus.current = true;
    setDesk(place);
    setSaid(place === "pile" ? "New post" : `${nameOf(place)} is on the desk`);
  };
  const entry = useRef<{ x: number; y: number } | "below" | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when another stack comes to the desk
  useLayoutEffect(() => {
    const from = entry.current;
    entry.current = null;
    if (!from || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    onDesk.forEach(({ id }, i) => {
      const el = cards.current.get(id);
      if (!el) return;
      const b = el.getBoundingClientRect();
      const x = from === "below" ? 0 : from.x - b.left - b.width / 2;
      const y = from === "below" ? b.height * 1.6 : from.y - b.top - b.height / 2;
      el.animate(
        [
          { translate: `${x}px ${y}px`, scale: from === "below" ? "1" : "0.5" },
          { translate: "0 0", scale: "1" },
        ],
        {
          duration: 520,
          delay: Math.min(5, onDesk.length - 1 - i) * 45,
          easing: "cubic-bezier(0.2, 0.9, 0.25, 1)",
          fill: "backwards",
        },
      );
    });
  }, [desk]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: another stack on the desk counts too
  useEffect(() => {
    if (focus.current && current) top.current?.focus({ preventScroll: true });
    focus.current = false;
  }, [current, desk]);

  useEffect(() => {
    if (open) return;
    const key = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (on.closest?.("select, input, textarea, dialog")) return;
      if (e.key === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        undo();
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const hole = holes[Number(e.key) - 1];
      if (hole && current && hole.id !== desk) send([current], hole.id);
      else if (e.key === "ArrowRight") leaf(1);
      else if (e.key === "ArrowLeft") leaf(-1);
      else if (e.key === "Enter" && current && on === document.body) setOpen(current);
      else return;
      e.preventDefault();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open, current, desk, send, leaf, undo]);

  /** The hole under the letter, or the one a throw would reach. */
  const reach = (x: number, y: number, vx: number, vy: number): HoleId | null => {
    let best: HoleId | null = null;
    let near = 1e9;
    const fast = Math.hypot(vx, vy) > 0.32;
    for (const [id, el] of boxes.current) {
      if (id === desk) continue;
      const b = el.getBoundingClientRect();
      if (x > b.left && x < b.right && y > b.top && y < b.bottom) return id;
      if (!fast) continue;
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      // Only what lies ahead counts.
      if ((cx - x) * vx + (cy - y) * vy <= 0) continue;
      const d = Math.hypot(cx - x - vx * 230, cy - y - vy * 230);
      if (d < near) {
        near = d;
        best = id;
      }
    }
    return near < 520 ? best : null;
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    hand.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      sx: e.clientX,
      sy: e.clientY,
      vx: 0,
      vy: 0,
      at: e.timeStamp,
      r: 0,
      moved: false,
    };
  };
  const drag = (e: PointerEvent<HTMLButtonElement>) => {
    const h = hand.current;
    if (h.id !== e.pointerId) return;
    const ms = Math.max(1, e.timeStamp - h.at);
    h.vx += ((e.clientX - h.x) / ms - h.vx) * 0.35;
    h.vy += ((e.clientY - h.y) / ms - h.vy) * 0.35;
    h.x = e.clientX;
    h.y = e.clientY;
    h.at = e.timeStamp;
    if (!h.moved && Math.hypot(h.x - h.sx, h.y - h.sy) < 6) return;
    h.moved = true;
    h.r += (Math.max(-16, Math.min(16, h.vx * 11)) - h.r) * 0.25;
    const el = current && cards.current.get(current);
    if (el) {
      el.dataset.held = "";
      el.style.transform = `translate(${h.x - h.sx}px, ${h.y - h.sy}px) rotate(${h.r}deg) scale(1.03)`;
    }
    setAim(reach(h.x, h.y, h.vx, h.vy));
  };
  const drop = (e: PointerEvent<HTMLButtonElement>, thrown: boolean) => {
    const h = hand.current;
    if (h.id !== e.pointerId) return;
    h.id = -1;
    setAim(null);
    const el = current && cards.current.get(current);
    if (!h.moved || !el || !current) return;
    const idle = e.timeStamp - h.at > 80;
    const v = idle ? { x: 0, y: 0 } : { x: h.vx, y: h.vy };
    const to = thrown ? reach(h.x, h.y, v.x, v.y) : null;
    if (to) send([current], to, v, h.r || 0.01);
    delete el.dataset.held;
    el.style.transform = "";
  };

  const close = useCallback(() => setOpen(null), []);
  const put = useCallback(
    (hole: HoleId, sent?: boolean) => {
      setOpen(null);
      if (!open || hole === desk) return;
      send([open], hole);
      if (sent)
        setSaid(
          `Your answer to ${byId.get(open)?.from} is on its way. The letter went to Waiting.`,
        );
    },
    [open, desk, send],
  );
  const reading: Letter | null = (open && byId.get(open)) || null;

  return (
    <div ref={root} className={s.room}>
      <section className={s.wall} aria-label="Pigeonholes">
        {holes.map((h, i) => {
          const inside = items.filter((o) => o.place === h.id);
          const shown = desk === h.id ? [] : inside;
          return (
            <button
              key={h.id}
              ref={(el) => {
                if (el) boxes.current.set(h.id, el);
              }}
              type="button"
              className={s.hole}
              data-aim={aim === h.id || undefined}
              aria-pressed={desk === h.id}
              disabled={!inside.length}
              aria-label={`${h.name}, ${count(inside.length)}`}
              onClick={() => lay(desk === h.id ? "pile" : h.id)}
            >
              <span className={s.inside}>
                <Box col={i % 4} row={Math.floor(i / 4)} />
                {shown.slice(-5).map((o, n, all) => {
                  const letter = byId.get(o.id);
                  if (!letter) return null;
                  const back = all.length - 1 - n;
                  return (
                    <span
                      key={o.id}
                      ref={(el) => {
                        if (el) spots.current.set(o.id, el);
                        else spots.current.delete(o.id);
                      }}
                      className={s.lying}
                      data-away={flying.has(o.id) || undefined}
                      style={
                        {
                          "--back": back,
                          "--r": `${tilt(o.id, 3.4)}deg`,
                          "--x": `${shift(o.id, 1.5)}em`,
                        } as CSSProperties
                      }
                    >
                      <Envelope letter={letter} />
                    </span>
                  );
                })}
              </span>
              <span className={s.lip}>
                <kbd>{i + 1}</kbd>
                <span className={s.label}>{h.name}</span>
                <span className={s.many}>{inside.length || ""}</span>
              </span>
            </button>
          );
        })}
      </section>

      <div className={s.desk}>
        <div className={s.lead}>
          <h1>
            {desk === "pile"
              ? waiting
                ? `${count(waiting)} to sort`
                : "All sorted"
              : nameOf(desk)}
          </h1>
          <p>
            {desk !== "pile" ? (
              `${count(lying.length)} in this hole. Throw one into another, or open it.`
            ) : waiting ? (
              <>
                <span className={s.mouse}>
                  Throw it into a hole or press its number. Click it to read.
                </span>
                <span className={s.touch}>Throw it into a hole. Tap it to read.</span>
              </>
            ) : (
              "Nothing left on the desk. Put the kettle on."
            )}
          </p>
          <div className={s.tools}>
            {desk !== "pile" && (
              <button type="button" className={s.link} onClick={() => lay("pile")}>
                Back to the new post
              </button>
            )}
            {past.length > 0 && desk === "pile" && (
              <button type="button" className={s.link} onClick={undo}>
                <Undo2 aria-hidden="true" /> Take the last one back
              </button>
            )}
          </div>
        </div>

        <div className={s.pile}>
          <button
            type="button"
            className={s.turn}
            aria-label="Previous letter"
            disabled={onDesk.length < 2}
            onClick={() => leaf(-1)}
          >
            <ArrowLeft aria-hidden="true" />
          </button>
          <div className={s.stack}>
            {onDesk.map(({ id }, n) => {
              const letter = byId.get(id);
              if (!letter) return null;
              const deep = Math.min(n, 5);
              return (
                <div
                  key={id}
                  ref={(el) => {
                    if (el) cards.current.set(id, el);
                    else cards.current.delete(id);
                  }}
                  className={s.card}
                  style={
                    {
                      zIndex: 30 - n,
                      "--r": `${n ? tilt(id, 7) : tilt(id, 1.4)}deg`,
                      "--x": `${n ? shift(id, 0.9) : 0}em`,
                      "--y": `${deep * -0.16}em`,
                    } as CSSProperties
                  }
                >
                  {n ? (
                    <Envelope letter={letter} />
                  ) : (
                    <button
                      ref={top}
                      type="button"
                      className={s.take}
                      aria-label={`Open the letter from ${letter.from}: ${letter.subject}`}
                      onPointerDown={down}
                      onPointerMove={drag}
                      onPointerUp={(e) => drop(e, true)}
                      onPointerCancel={(e) => drop(e, false)}
                      onClick={() => {
                        if (!hand.current.moved) setOpen(id);
                        hand.current.moved = false;
                      }}
                    >
                      <Envelope letter={letter} />
                    </button>
                  )}
                </div>
              );
            })}
            {!onDesk.length && (
              <button
                type="button"
                className={s.again}
                onClick={() => {
                  setPast([]);
                  setItems(first);
                  entry.current = "below";
                  setSaid("The post is here again.");
                }}
              >
                Bring the post again
              </button>
            )}
          </div>
          <button
            type="button"
            className={s.turn}
            aria-label="Next letter"
            disabled={onDesk.length < 2}
            onClick={() => leaf(1)}
          >
            <ArrowRight aria-hidden="true" />
          </button>
        </div>

        <form
          className={s.rule}
          onSubmit={(e) => {
            e.preventDefault();
            if (matches.length) send(matches.map((m) => m.id).reverse(), goal);
          }}
        >
          <p>
            All from{" "}
            <select aria-label="Sender" value={sender} onChange={(e) => setSender(e.target.value)}>
              {senders.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>{" "}
            go to{" "}
            <select
              aria-label="Hole"
              value={goal}
              onChange={(e) => setGoal(e.target.value as HoleId)}
            >
              {holes.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </p>
          <button type="submit" className={s.main} disabled={!matches.length || desk !== "pile"}>
            {matches.length ? `Sort ${count(matches.length)}` : "None on the desk"}
          </button>
        </form>
      </div>

      {trips.map((t) => (
        <Flight
          key={t.letter.id}
          trip={t}
          aim={(id) => spotOf(spots.current.get(id), tilt(id, 3.4))}
          onLand={(id) => setTrips((all) => all.filter((o) => o.letter.id !== id))}
        />
      ))}
      <Sheet letter={reading} origin={top} onClose={close} onPut={put} />
      <p className={s.hidden} role="status">
        {said}
      </p>
    </div>
  );
}
