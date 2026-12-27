"use client";

import { AlarmClock, BellRing, Check, Undo2, Volume2, VolumeX, X } from "lucide-react";
import { type CSSProperties, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Bells } from "./bells";
import {
  BELLS,
  type BellId,
  clock,
  day,
  isQuiet,
  LEVELS,
  type Level,
  type Quiet,
  type Ring,
  reduce,
  SNOOZE,
  START,
  when,
} from "./house";
import s from "./notify-bells.module.css";
import { makeChime } from "./sound";

type View = "new" | "all" | "later" | "bells";
const HOURS = Array.from({ length: 24 }, (_, h) => h);
const named = Object.fromEntries(BELLS.map((b) => [b.id, b.name])) as Record<BellId, string>;

function Row({
  ring,
  now,
  onRead,
  onSnooze,
  onWake,
}: {
  ring: Ring;
  now: number;
  onRead: () => void;
  onSnooze: (until: number) => void;
  onWake: () => void;
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    box.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus();
    const away = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("focusin", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("focusin", away);
    };
  }, [open]);

  return (
    <li
      className={s.row}
      data-read={ring.read}
      style={{ "--tie": `var(--${ring.bell})` } as CSSProperties}
    >
      <i className={s.tag} aria-hidden="true" />
      <div className={s.words}>
        <p>{ring.text}</p>
        <small>
          {named[ring.bell]}, {ring.from}
        </small>
      </div>
      <time>{when(ring.later ?? ring.at, now)}</time>
      <div className={s.acts}>
        {ring.later !== undefined ? (
          <button type="button" aria-label={`Bring back now: ${ring.text}`} onClick={onWake}>
            <Undo2 aria-hidden="true" />
          </button>
        ) : (
          <>
            <div ref={box} className={s.snooze}>
              <button
                ref={button}
                type="button"
                aria-label={`Remind me later: ${ring.text}`}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
              >
                <AlarmClock aria-hidden="true" />
              </button>
              {open && (
                <div
                  role="menu"
                  tabIndex={-1}
                  aria-label="Remind me"
                  className={s.menu}
                  onKeyDown={(e) => {
                    const items = [...e.currentTarget.querySelectorAll("button")];
                    const at = items.indexOf(document.activeElement as HTMLButtonElement);
                    const to = {
                      ArrowDown: at + 1,
                      ArrowUp: at - 1,
                      Home: 0,
                      End: items.length - 1,
                    }[e.key];
                    if (to !== undefined) {
                      e.preventDefault();
                      items[(to + items.length) % items.length].focus();
                    } else if (e.key === "Escape") {
                      setOpen(false);
                      button.current?.focus();
                    }
                  }}
                >
                  {SNOOZE.map((choice) => (
                    <button
                      key={choice.name}
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setOpen(false);
                        onSnooze(choice.until(now));
                      }}
                    >
                      {choice.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              aria-pressed={ring.read}
              aria-label={`${ring.read ? "Read" : "Mark as read"}: ${ring.text}`}
              onClick={onRead}
            >
              <Check aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </li>
  );
}

function Settings({
  levels,
  quiet,
  onLevel,
  onQuiet,
}: {
  levels: Record<BellId, Level>;
  quiet: Quiet;
  onLevel: (bell: BellId, level: Level) => void;
  onQuiet: (quiet: Quiet) => void;
}) {
  const hour = (key: "from" | "to", label: string) => (
    <label>
      <span>{label}</span>
      <select value={quiet[key]} onChange={(e) => onQuiet({ ...quiet, [key]: +e.target.value })}>
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {clock(h * 60)}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className={s.settings}>
      {BELLS.map((bell) => (
        <fieldset key={bell.id} style={{ "--tie": `var(--${bell.id})` } as CSSProperties}>
          <legend className={s.hidden}>{bell.name}</legend>
          <i className={s.tag} aria-hidden="true" />
          <div className={s.words} aria-hidden="true">
            <p>{bell.name}</p>
            <small>{LEVELS[levels[bell.id] - 1].swing}</small>
          </div>
          <div className={s.levels}>
            {LEVELS.map(({ level, name }) => (
              <label key={level}>
                <input
                  type="radio"
                  name={`nb-${bell.id}`}
                  checked={levels[bell.id] === level}
                  onChange={() => onLevel(bell.id, level)}
                />
                <span>{name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className={s.hours}>
        <div className={s.words}>
          <p>Quiet hours</p>
          <small>Only bells you can't miss still move.</small>
        </div>
        {hour("from", "from")}
        {hour("to", "to")}
        <button
          type="button"
          role="switch"
          aria-checked={quiet.on}
          aria-label="Quiet hours"
          className={s.switch}
          onClick={() => onQuiet({ ...quiet, on: !quiet.on })}
        >
          <i />
        </button>
      </div>
    </div>
  );
}

export function Centre() {
  const [house, send] = useReducer(reduce, START);
  const [view, setView] = useState<View>("new");
  const [bell, setBell] = useState<BellId | null>(null);
  const [loud, setLoud] = useState(false);
  const chime = useMemo(makeChime, []);
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => () => chime.close(), [chime]);

  const here = house.rings.filter((r) => r.later === undefined);
  const fresh = here.filter((r) => !r.read);
  const later = house.rings.filter((r) => r.later !== undefined);
  const unread = Object.fromEntries(
    BELLS.map((b) => [b.id, fresh.filter((r) => r.bell === b.id).length]),
  ) as Record<BellId, number>;
  const rows = (view === "all" ? here : view === "later" ? later : fresh).filter(
    (r) => !bell || r.bell === bell,
  );
  const quietNow = isQuiet(house.quiet, house.now);
  const { strike } = house;
  const said =
    strike.text === ""
      ? ""
      : strike.bells.length
        ? `${strike.bells.map((b) => named[b]).join(" and ")} rang. ${strike.text}`
        : `Quiet hours. ${strike.muted.map((b) => named[b]).join(" and ")} did not ring. ${strike.text}`;

  const views: [View, string, number | null][] = [
    ["new", "New", fresh.length],
    ["all", "All", here.length],
    ["later", "Later", later.length],
    ["bells", "How loud", null],
  ];

  return (
    <>
      <div ref={top}>
        <Bells
          house={house}
          chosen={bell}
          unread={unread}
          chime={chime}
          onChoose={(id) => {
            setBell(bell === id ? null : id);
            if (view === "bells") setView("new");
          }}
        />
      </div>
      <div className={s.panel}>
        <div className={s.side}>
          <h1>Someone rang</h1>
          <p>
            14 Fennel Street
            <br />
            {day(house.now)}, {clock(house.now)}
            {quietNow && ", quiet hours"}
          </p>
          <div className={s.tools}>
            <button
              type="button"
              className={s.main}
              onClick={() => {
                send({ type: "ring" });
                setBell(null);
                if (view !== "all") setView("new");
                const box = top.current?.getBoundingClientRect();
                if (box && box.bottom < 220) top.current?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <BellRing aria-hidden="true" />
              Ring the next one
            </button>
            <button
              type="button"
              className={s.loud}
              aria-pressed={loud}
              onClick={() => {
                if (loud) chime.off();
                else chime.on();
                setLoud(!loud);
              }}
            >
              {loud ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
              Sound {loud ? "on" : "off"}
            </button>
          </div>
        </div>

        <div className={s.body}>
          <div className={s.bar}>
            <fieldset className={s.views}>
              <legend className={s.hidden}>Show</legend>
              {views.map(([id, name, count]) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="nb-view"
                    checked={view === id}
                    onChange={() => setView(id)}
                  />
                  <span>
                    {name}
                    {count !== null && <b>{count}</b>}
                  </span>
                </label>
              ))}
            </fieldset>
            {bell && view !== "bells" && (
              <button type="button" className={s.only} onClick={() => setBell(null)}>
                Only {named[bell]}
                <X aria-label=", show all bells" />
              </button>
            )}
            {view !== "bells" && view !== "later" && rows.some((r) => !r.read) && (
              <button
                type="button"
                className={s.clear}
                onClick={() => send({ type: "readAll", bell })}
              >
                Mark all read
              </button>
            )}
          </div>
          {view === "bells" ? (
            <Settings
              levels={house.levels}
              quiet={house.quiet}
              onLevel={(id, level) => send({ type: "level", bell: id, level })}
              onQuiet={(quiet) => send({ type: "quiet", quiet })}
            />
          ) : rows.length ? (
            <ul className={s.list}>
              {rows.map((ring) => (
                <Row
                  key={ring.id}
                  ring={ring}
                  now={house.now}
                  onRead={() => send({ type: "read", id: ring.id })}
                  onSnooze={(until) => send({ type: "snooze", id: ring.id, until })}
                  onWake={() => send({ type: "wake", id: ring.id })}
                />
              ))}
            </ul>
          ) : (
            <p className={s.empty}>
              {view === "later" ? "Nothing put off." : "All quiet. The bells hang still."}
            </p>
          )}
        </div>
        <p className={s.hidden} aria-live="polite">
          {said}
        </p>
      </div>
    </>
  );
}
