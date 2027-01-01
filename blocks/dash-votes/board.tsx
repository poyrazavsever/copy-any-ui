"use client";

import { Plus } from "lucide-react";
import { useRef, useState } from "react";
import s from "./dash-votes.module.css";
import {
  APP,
  firstWishes,
  joined,
  ME,
  type Order,
  orders,
  type State,
  sorted,
  states,
  type Wish,
} from "./data";
import { List } from "./list";
import { NewWish } from "./new-wish";
import { OpenWish } from "./open-wish";

const roadWords: Record<State, string> = {
  thinking: "Thinking",
  planned: "Planned",
  building: "Building",
  done: "Done",
};

export function Board() {
  const [wishes, setWishes] = useState<Wish[]>(firstWishes);
  const [order, setOrder] = useState<Order>("votes");
  const [only, setOnly] = useState<State | null>(null);
  const [open, setOpen] = useState("photos");
  const [writing, setWriting] = useState(false);
  const [team, setTeam] = useState(true);
  const [climber, setClimber] = useState<string | null>(null);
  /** The board as it was before two wishes were joined, and what was said about it. */
  const [undo, setUndo] = useState<{ wishes: Wish[]; text: string } | null>(null);
  const count = useRef(0);
  const side = useRef<HTMLElement>(null);

  const list = sorted(
    wishes.filter((w) => !only || w.state === only),
    order,
  );
  const most = Math.max(...wishes.map((w) => w.voters.size));
  const wish = wishes.find((w) => w.id === open) ?? wishes[0];

  const look = () => {
    if (!matchMedia("(max-width: 900px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      side.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" }),
    );
  };
  const show = (id: string) => {
    setOpen(id);
    setWriting(false);
    look();
  };
  const change = (id: string, next: (w: Wish) => Partial<Wish>) =>
    setWishes((all) => all.map((w) => (w.id === id ? { ...w, ...next(w) } : w)));
  const vote = (id: string, keep = false) => {
    setClimber(id);
    setUndo(null);
    change(id, (w) => {
      if (w.state === "done" || (keep && w.voters.has(ME))) return {};
      const voters = new Set(w.voters);
      const week = new Set(w.week);
      if (voters.delete(ME)) week.delete(ME);
      else {
        voters.add(ME);
        week.add(ME);
      }
      return { voters, week };
    });
  };
  const fresh = () => {
    count.current += 1;
    return `own${count.current}`;
  };

  return (
    <div className={s.board}>
      <header className={s.top}>
        <h1>Wishes for {APP}</h1>
        <label className={s.switch}>
          <input type="checkbox" checked={team} onChange={(e) => setTeam(e.target.checked)} />
          <i aria-hidden="true" />
          Team view
        </label>
        <button
          type="button"
          className={s.strong}
          onClick={() => {
            setWriting(true);
            look();
          }}
        >
          <Plus aria-hidden="true" />
          Write a wish
        </button>
      </header>

      <nav className={s.road} aria-label="Where the wishes stand">
        {states.map((x) => {
          const there = sorted(
            wishes.filter((w) => w.state === x),
            "votes",
          );
          return (
            <div key={x} data-only={only === x} data-state={x}>
              <button
                type="button"
                aria-pressed={only === x}
                onClick={() => setOnly(only === x ? null : x)}
              >
                {roadWords[x]} <span>{there.length}</span>
              </button>
              {x !== "thinking" && (
                <ul>
                  {there.slice(0, 2).map((w) => (
                    <li key={w.id}>
                      <button type="button" onClick={() => show(w.id)}>
                        {w.title}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <section className={s.wishes} aria-label="All wishes">
        <div className={s.sort}>
          {orders.map(([id, name]) => (
            <button
              key={id}
              type="button"
              aria-pressed={order === id}
              onClick={() => {
                setClimber(null);
                setOrder(id);
              }}
            >
              {name}
            </button>
          ))}
          {only && (
            <button type="button" onClick={() => setOnly(null)}>
              Show all {wishes.length}
            </button>
          )}
        </div>
        {undo && (
          <p className={s.undo} role="status">
            {undo.text}
            <button
              type="button"
              onClick={() => {
                setWishes(undo.wishes);
                setUndo(null);
              }}
            >
              Undo
            </button>
          </p>
        )}
        <List
          wishes={list}
          order={order}
          most={most}
          open={writing ? null : wish.id}
          climber={climber}
          onOpen={show}
          onVote={(id) => vote(id)}
        />
      </section>

      <section ref={side} className={s.side} aria-label={writing ? "New wish" : "Open wish"}>
        {writing ? (
          <NewWish
            wishes={wishes}
            onClose={() => setWriting(false)}
            onVote={(id) => {
              vote(id, true);
              show(id);
            }}
            onSave={(title, more) => {
              const id = fresh();
              setWishes((all) => [
                ...all,
                {
                  id,
                  title,
                  more: more || "No more words yet.",
                  by: "You",
                  age: 0,
                  state: "thinking",
                  voters: new Set([ME]),
                  week: new Set([ME]),
                  answer: "",
                  talk: [],
                  also: [],
                },
              ]);
              setOrder("new");
              setOnly(null);
              show(id);
            }}
          />
        ) : (
          <OpenWish
            key={wish.id}
            wish={wish}
            wishes={wishes}
            team={team}
            onState={(state) => change(wish.id, () => ({ state }))}
            onAnswer={(answer) => change(wish.id, () => ({ answer }))}
            onTalk={(text) =>
              change(wish.id, (w) => ({ talk: [...w.talk, { id: fresh(), who: "You", text }] }))
            }
            onJoin={(id) => {
              const from = wishes.find((w) => w.id === id);
              if (!from) return;
              const { wish: next, both } = joined(wish, from);
              setUndo({
                wishes,
                text: `“${from.title}” is now part of “${wish.title}”. ${both} people had voted for both.`,
              });
              setClimber(wish.id);
              setWishes((all) =>
                all.filter((w) => w.id !== id).map((w) => (w.id === wish.id ? next : w)),
              );
            }}
          />
        )}
      </section>
    </div>
  );
}
