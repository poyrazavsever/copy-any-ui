"use client";

import { Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Board } from "./board";
import s from "./dash-front-desk.module.css";
import {
  stays as first,
  freeRooms,
  refusal,
  rooms,
  type Stay,
  sleepsHere,
  stillIn,
  surname,
  TODAY,
  weekday,
} from "./data";
import { House } from "./house";
import { Detail, Today, WalkIn } from "./panel";

type View = { kind: "today" } | { kind: "walk"; room?: number } | { kind: "stay"; id: string };

export function Desk() {
  const [stays, setStays] = useState<Stay[]>(first);
  const [view, setView] = useState<View>({ kind: "today" });
  const [said, setSaid] = useState<{ text: string; no?: boolean; before?: Stay[] } | null>(null);
  const stay = view.kind === "stay" ? stays.find((x) => x.id === view.id) : undefined;

  useEffect(() => {
    if (!said) return;
    const wait = setTimeout(() => setSaid(null), 8000);
    return () => clearTimeout(wait);
  }, [said]);

  // On a phone the house is further up: bring it back, so that the window is seen to light.
  const plan = useRef<HTMLDivElement>(null);
  const lookUp = () => {
    if (!matchMedia("(max-width: 699px)").matches) return;
    setView({ kind: "today" });
    plan.current?.scrollIntoView({ block: "start" });
  };

  const free = freeRooms(stays, TODAY).length;
  const coming = stays.filter((x) => x.state === "booked" && x.from === TODAY).length;
  const going = stays.filter((x) => x.state === "in" && x.to === TODAY).length;

  const change = (id: string, part: Partial<Stay>, text?: string) => {
    setStays(stays.map((x) => (x.id === id ? { ...x, ...part } : x)));
    if (text) setSaid({ text, before: stays });
  };
  const checkIn = (x: Stay) => {
    const other = stillIn(stays, x.room);
    if (other)
      return setSaid({
        no: true,
        text: `${surname(other)} has to check out of room ${x.room} first.`,
      });
    change(x.id, { state: "in" }, `${x.guest} is in room ${x.room}.`);
    lookUp();
  };
  const checkOut = (x: Stay) =>
    change(
      x.id,
      { state: "out", to: Math.max(x.from, Math.min(x.to, TODAY)) },
      `${x.guest} has left room ${x.room}.`,
    );
  const move = (x: Stay, room: number, from: number) => {
    if (room === x.room && from === x.from) return;
    const no = refusal(stays, x, room, from);
    if (no) return setSaid({ text: no, no: true });
    if (x.state === "in" && stillIn(stays, room))
      return setSaid({ text: `Room ${room} is not empty yet.`, no: true });
    change(
      x.id,
      {
        room,
        from,
        to: from + x.to - x.from,
        ...(x.state === "in" && x.from < TODAY && { since: TODAY }),
      },
      room === x.room
        ? `${surname(x)} now comes on ${weekday(from)} ${from} June.`
        : `${surname(x)} now has room ${room}${from === x.from ? "" : `, from ${from} June`}.`,
    );
  };
  const today = () => setView({ kind: "today" });

  return (
    <div className={s.desk}>
      <header className={s.top}>
        <div>
          <h1>Tuesday 8 June</h1>
          <p>Sallow House, {rooms.length} rooms</p>
        </div>
        <dl className={s.facts}>
          <div>
            <dt>{free === 1 ? "room free tonight" : "rooms free tonight"}</dt>
            <dd>{free}</dd>
          </div>
          <div>
            <dt>still to arrive</dt>
            <dd>{coming}</dd>
          </div>
          <div>
            <dt>still to leave</dt>
            <dd>{going}</dd>
          </div>
        </dl>
        <button type="button" className={s.walk} onClick={() => setView({ kind: "walk" })}>
          <Plus aria-hidden />
          Walk-in
        </button>
      </header>

      <div ref={plan} className={s.plan}>
        <House
          stays={stays}
          chosen={stay?.room}
          onRoom={(room) => {
            const here =
              stays.find((x) => x.room === room && sleepsHere(x, TODAY)) ?? stillIn(stays, room);
            setView(here ? { kind: "stay", id: here.id } : { kind: "walk", room });
          }}
        />
        <Board
          stays={stays}
          chosen={stay?.id}
          onPick={(id) => setView({ kind: "stay", id })}
          onMove={move}
        />
        <div className={s.said} role="status" data-open={!!said} data-no={said?.no}>
          {said && (
            <>
              <span>{said.text}</span>
              {said.before && (
                <button
                  type="button"
                  onClick={() => {
                    if (said.before) setStays(said.before);
                    setSaid(null);
                  }}
                >
                  Undo
                </button>
              )}
            </>
          )}
        </div>
      </div>

      <aside
        className={s.panel}
        data-view={stay ? "stay" : view.kind === "walk" ? "walk" : "today"}
      >
        {stay ? (
          <Detail
            stay={stay}
            stays={stays}
            onChange={(part) => change(stay.id, part)}
            onMove={(room, from) => move(stay, room, from)}
            onIn={() => checkIn(stay)}
            onOut={() => checkOut(stay)}
            onClose={today}
          />
        ) : view.kind === "walk" ? (
          <WalkIn
            key={view.room}
            stays={stays}
            first={view.room}
            onClose={today}
            onAdd={(x) => {
              const id = `w${stays.length}`;
              setStays([...stays, { ...x, id }]);
              setSaid({ text: `${x.guest} is in room ${x.room}.`, before: stays });
              setView({ kind: "stay", id });
              lookUp();
            }}
          />
        ) : (
          <Today
            stays={stays}
            onPick={(id) => setView({ kind: "stay", id })}
            onWalk={(room) => setView({ kind: "walk", room })}
            onIn={checkIn}
            onOut={checkOut}
          />
        )}
      </aside>
    </div>
  );
}
