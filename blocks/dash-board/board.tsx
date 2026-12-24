"use client";

import { Plus } from "lucide-react";
import {
  type FormEvent,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Vase } from "./art";
import { Avatar, CardItem } from "./card";
import s from "./dash-board.module.css";
import {
  type Card,
  type ColumnId,
  columns,
  firstCards,
  firstOrder,
  type Order,
  type PersonId,
  people,
} from "./data";
import { carry, find, place, type Shot, settle, shoot } from "./motion";

const nameOf = (id: ColumnId) => columns.find((c) => c.id === id)?.name ?? "";

export function Board() {
  const [cards, setCards] = useState(firstCards);
  const [order, setOrder] = useState<Order>(firstOrder);
  const [tab, setTab] = useState<ColumnId>("todo");
  const [held, setHeld] = useState<{ id: string; how: "gap" | "keys" } | null>(null);
  const [fresh, setFresh] = useState<{ id: string; how: "near" | "far" } | null>(null);
  const [only, setOnly] = useState<PersonId | null>(null);
  const [writing, setWriting] = useState<ColumnId | null>(null);
  const [say, setSay] = useState("");

  const root = useRef<HTMLDivElement>(null);
  const board = useRef(order);
  const before = useRef<Shot | null>(null);
  const flying = useRef<string | undefined>(undefined);
  const refocus = useRef<string | null>(null);
  const origin = useRef<Order | null>(null);
  const trip = useRef<ReturnType<typeof carry> | null>(null);
  const cameFrom = useRef(new Map<string, ColumnId>());
  const added = useRef(0);

  const titleOf = (id: string) => cards.find((c) => c.id === id)?.title ?? "";

  /** Every change of the board goes through here, so everything on it can move to its new place. */
  const commit = (next: Order, fly?: string) => {
    if (root.current) before.current = shoot(root.current);
    flying.current = fly;
    board.current = next;
    setOrder(next);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs after the board, the form or the tab changed
  useLayoutEffect(() => {
    const el = root.current;
    if (el && before.current) settle(el, before.current, flying.current);
    before.current = null;
    if (el && refocus.current) {
      const button = `[data-card="${refocus.current}"] [aria-roledescription]`;
      el.querySelector<HTMLElement>(button)?.focus();
      refocus.current = null;
    }
  }, [order, writing, tab]);

  useEffect(() => () => trip.current?.end(), []);

  const arrive = (id: string, wasDone: boolean) => {
    const spot = find(board.current, id);
    if (!spot) return;
    const isDone = spot.column === "done";
    setFresh(isDone && !wasDone ? { id, how: "near" } : null);
    const count = board.current[spot.column].length;
    setSay(
      `${titleOf(id)} dropped in ${nameOf(spot.column)}, position ${spot.index + 1} of ${count}.${
        isDone && !wasDone ? " Stamped as done." : ""
      }`,
    );
  };

  /* ---------- by hand ---------- */

  const hold = (id: string) => (e: PointerEvent<HTMLElement>) => {
    if (e.button !== 0 || !e.isPrimary || (e.target as Element).closest(`.${s.finish}`)) return;
    trip.current?.end();
    const card = e.currentTarget;
    const touch = e.pointerType !== "mouse";
    const from = { x: e.clientX, y: e.clientY };
    const started = find(board.current, id);
    let timer = 0;

    const lift = () => {
      if (!root.current || !started) return;
      origin.current = board.current;
      if (started.column !== "done") cameFrom.current.set(id, started.column);
      trip.current = carry({
        root: root.current,
        card,
        id,
        touch,
        from,
        order: () => board.current,
        move: (column, index) => {
          setTab(column);
          commit(place(board.current, id, column, index));
        },
        drop: () => {
          trip.current = null;
          setHeld(null);
          arrive(id, started.column === "done");
        },
      });
      setFresh(null);
      setHeld({ id, how: "gap" });
    };

    const follow = (ev: globalThis.PointerEvent) => trip.current?.to(ev.clientX, ev.clientY);
    const onMove = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      if (!trip.current) {
        if (Math.hypot(ev.clientX - from.x, ev.clientY - from.y) <= (touch ? 9 : 4)) return;
        // A finger that moves before the card is up wants to scroll.
        if (touch) return stop();
        lift();
      }
      follow(ev);
    };
    const onKey = (ev: globalThis.KeyboardEvent) => {
      if (ev.key !== "Escape" || !trip.current || !origin.current) return;
      commit(origin.current);
      stop();
    };
    // A finger that carries a card must not scroll the page. The card may leave the document on the
    // way, so this listens on the card itself.
    const onTouch = (ev: TouchEvent) => trip.current && ev.preventDefault();
    const stop = () => {
      clearTimeout(timer);
      trip.current?.release();
      removeEventListener("pointermove", onMove);
      removeEventListener("pointerup", stop);
      removeEventListener("pointercancel", stop);
      removeEventListener("keydown", onKey);
      card.removeEventListener("touchmove", onTouch);
    };
    addEventListener("pointermove", onMove);
    addEventListener("pointerup", stop);
    addEventListener("pointercancel", stop);
    addEventListener("keydown", onKey);
    card.addEventListener("touchmove", onTouch, { passive: false });
    if (touch) timer = window.setTimeout(lift, 230);
  };

  /* ---------- by keyboard ---------- */

  const liftByKey = (id: string) => {
    const spot = find(board.current, id);
    if (!spot) return;
    if (held?.id === id) {
      setHeld(null);
      arrive(id, find(origin.current ?? board.current, id)?.column === "done");
      return;
    }
    origin.current = board.current;
    if (spot.column !== "done") cameFrom.current.set(id, spot.column);
    setFresh(null);
    setHeld({ id, how: "keys" });
    setSay(
      `Picked up ${titleOf(id)}, position ${spot.index + 1} of ${board.current[spot.column].length} in ${nameOf(spot.column)}. Arrow keys move it, space drops it, escape puts it back.`,
    );
  };

  const steer = (id: string) => (e: KeyboardEvent) => {
    if (held?.id !== id || held.how !== "keys") return;
    const spot = find(board.current, id);
    if (!spot) return;
    if (e.key === "Escape") {
      refocus.current = id;
      if (origin.current) commit(origin.current);
      setTab(find(origin.current ?? board.current, id)?.column ?? tab);
      setHeld(null);
      setSay(`${titleOf(id)} is back where it was.`);
      return;
    }
    const across = { ArrowLeft: -1, ArrowRight: 1 }[e.key] ?? 0;
    const down = { ArrowUp: -1, ArrowDown: 1 }[e.key] ?? 0;
    if (!across && !down) return;
    e.preventDefault();
    const at = columns.findIndex((c) => c.id === spot.column) + across;
    if (at < 0 || at >= columns.length) return;
    const column = columns[at].id;
    const others = board.current[column].filter((x) => x !== id).length;
    const index = Math.max(0, Math.min(others, spot.index + down));
    if (column === spot.column && index === spot.index) return;
    refocus.current = id;
    commit(place(board.current, id, column, index), id);
    setTab(column);
    setSay(`${nameOf(column)}, position ${index + 1} of ${others + 1}.`);
  };

  const leave = (id: string) => () => {
    // Moving to another column also blurs the button; only a real exit drops the card.
    if (held?.id === id && held.how === "keys" && !refocus.current) {
      setHeld(null);
      arrive(id, false);
    }
  };

  /* ---------- one press, and new cards ---------- */

  const finish = (id: string) => () => {
    trip.current?.end();
    const spot = find(board.current, id);
    if (!spot) return;
    if (spot.column === "done") {
      const back = cameFrom.current.get(id) ?? "checking";
      commit(place(board.current, id, back, 0), id);
      setFresh(null);
      setSay(`${titleOf(id)} is back in ${nameOf(back)}.`);
    } else {
      cameFrom.current.set(id, spot.column);
      commit(place(board.current, id, "done", 0), id);
      setFresh({ id, how: "far" });
      setSay(`${titleOf(id)} is done.`);
    }
  };

  const write = (column: ColumnId | null) => {
    if (root.current) before.current = shoot(root.current);
    if (column) setTab(column);
    setWriting(column);
  };

  const add = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!writing) return;
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title")).trim();
    if (!title) return;
    added.current++;
    const card: Card = {
      id: `new-${added.current}`,
      title,
      tag: "Shop",
      who: data.get("who") as PersonId,
      due: "14 Nov",
      steps: [0, 1],
    };
    setCards((list) => [...list, card]);
    commit(place(board.current, card.id, writing, 0));
    setWriting(null);
    if (only && only !== card.who) setOnly(null);
    refocus.current = card.id;
    setSay(`${title} added to ${nameOf(writing)}.`);
  };

  const done = order.done.length;
  const left = (who: PersonId) =>
    cards.filter((c) => c.who === who && !order.done.includes(c.id)).length;

  return (
    <div ref={root} className={s.app} data-carrying={held?.how === "gap" || undefined}>
      <aside className={s.rail} aria-label="People">
        <svg viewBox="0 0 48 48" className={s.logo} aria-hidden="true">
          <path d="M4 22a20 20 0 0 1 40 0v14a8 8 0 0 1-8 8H12a8 8 0 0 1-8-8Z" />
          <path d="M12 22h24c0 8-5 13-9 13h-6c-4 0-9-5-9-13Z" className={s.logoBowl} />
        </svg>
        <div className={s.people}>
          <button
            type="button"
            aria-pressed={!only}
            aria-label={`Everyone, ${cards.length - done} open`}
            onClick={() => setOnly(null)}
          >
            <span className={s.avatar} data-who="all" aria-hidden="true">
              {cards.length - done}
            </span>
            <span className={s.first}>All</span>
          </button>
          {people.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={only === p.id}
              aria-label={`${p.name}, ${left(p.id)} open`}
              onClick={() => setOnly(only === p.id ? null : p.id)}
            >
              <Avatar who={p.id} />
              <span className={s.first}>{p.name}</span>
            </button>
          ))}
        </div>
      </aside>

      <main className={s.main}>
        <header className={s.head}>
          <div>
            <h1>Speckle, the winter tableware</h1>
            <p>
              In the shop on <strong>14 November</strong>, nine days from now
            </p>
          </div>
          <div className={s.count}>
            <Vase level={done / cards.length} />
            <p>
              <strong>
                {done} of {cards.length}
              </strong>
              cards done
            </p>
          </div>
          <button
            type="button"
            className={s.add}
            onClick={() =>
              write(matchMedia("(width < 760px)").matches && tab !== "done" ? tab : "todo")
            }
          >
            <Plus aria-hidden="true" /> Add a card
          </button>
        </header>

        <p id="board-hint" className={s.srOnly}>
          Press space to pick up a card, arrow keys to move it, space to drop it, escape to put it
          back.
        </p>
        <p className={s.srOnly} aria-live="assertive">
          {say}
        </p>

        {/* Phones show one column. A card carried onto a tab moves there. */}
        <div className={s.tabs}>
          {columns.map((c) => (
            <button
              key={c.id}
              type="button"
              data-tab={c.id}
              aria-pressed={tab === c.id}
              onClick={() => setTab(c.id)}
            >
              {c.name} <span>{order[c.id].length}</span>
            </button>
          ))}
        </div>

        <div className={s.columns}>
          {columns.map((c) => (
            <section
              key={c.id}
              className={s.column}
              data-column={c.id}
              data-shown={tab === c.id || undefined}
              aria-labelledby={`board-${c.id}`}
            >
              <div className={s.pane} data-pane={c.id} />
              <div className={s.columnHead}>
                <h2 id={`board-${c.id}`}>{c.name}</h2>
                <span className={s.number}>{order[c.id].length}</span>
                {c.id !== "done" && (
                  <button
                    type="button"
                    className={s.plus}
                    aria-label={`Add a card to ${c.name}`}
                    onClick={() => write(writing === c.id ? null : c.id)}
                  >
                    <Plus aria-hidden="true" />
                  </button>
                )}
              </div>
              {writing === c.id && (
                <form
                  className={s.form}
                  onSubmit={add}
                  onKeyDown={(e) => e.key === "Escape" && write(null)}
                >
                  <input
                    name="title"
                    required
                    maxLength={60}
                    aria-label="What needs doing?"
                    placeholder="What needs doing?"
                    autoComplete="off"
                    // biome-ignore lint/a11y/noAutofocus: the form opens on request
                    autoFocus
                  />
                  <fieldset>
                    <legend>Who does it?</legend>
                    {people.map((p, i) => (
                      <label key={p.id} title={p.name}>
                        <input type="radio" name="who" value={p.id} defaultChecked={i === 0} />
                        <Avatar who={p.id} />
                        <span className={s.srOnly}>{p.name}</span>
                      </label>
                    ))}
                  </fieldset>
                  <div>
                    <button type="submit" className={s.save}>
                      Add
                    </button>
                    <button type="button" onClick={() => write(null)}>
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              <ul className={s.list} data-list={c.id}>
                {order[c.id].map((id) => {
                  const card = cards.find((x) => x.id === id);
                  return card ? (
                    <CardItem
                      key={id}
                      card={card}
                      done={c.id === "done"}
                      held={held?.id === id ? held.how : undefined}
                      fresh={fresh?.id === id ? fresh.how : undefined}
                      quiet={only !== null && only !== card.who}
                      onHold={hold(id)}
                      onLift={() => liftByKey(id)}
                      onKeyDown={steer(id)}
                      onBlur={leave(id)}
                      onFinish={finish(id)}
                    />
                  ) : null;
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
