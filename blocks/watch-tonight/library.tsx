"use client";

import { Bookmark, Check, Play, Plus, Search, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { FILMS, long, MOODS, nameOf } from "./films";
import { Player } from "./player";
import { Row } from "./row";
import { Stage, Title } from "./stage";
import { useLibrary } from "./use-library";
import s from "./watch-tonight.module.css";

export function Library() {
  const lib = useLibrary();
  const { film } = lib;
  const field = useRef<HTMLInputElement>(null);
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  const searching = lib.search !== null;

  // The arrows work like a remote, wherever the focus is.
  keys.current = (e) => {
    const at = e.target as HTMLElement;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") {
      if (lib.watching) lib.stop();
      else if (lib.open) lib.setOpen(false);
      else if (searching) lib.setSearch(null);
      return;
    }
    if (at.matches("input")) return;
    if (lib.watching) {
      if (e.key === "ArrowRight") lib.move(lib.seen + 10);
      if (e.key === "ArrowLeft") lib.move(lib.seen - 10);
      return;
    }
    if (e.key === "ArrowRight") lib.turn(1);
    else if (e.key === "ArrowLeft") lib.turn(-1);
    else if (e.key === "ArrowUp") lib.setOpen(true);
    else if (e.key === "ArrowDown") lib.setOpen(false);
    else return;
    e.preventDefault();
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  useEffect(() => {
    if (searching) field.current?.focus();
  }, [searching]);

  const left = Math.ceil(lib.left(film));

  return (
    <main className={s.app} data-watching={lib.watching || undefined}>
      <Stage film={film} way={lib.way} />
      <div className={s.shade} />

      {lib.watching ? (
        <Player lib={lib} />
      ) : (
        <>
          <header className={s.top}>
            <p className={s.brand}>Sixteen</p>
            <search className={s.search}>
              {searching ? (
                <input
                  ref={field}
                  type="search"
                  aria-label="Search all sixteen films"
                  placeholder="Title, story or language"
                  value={lib.search ?? ""}
                  onChange={(e) => lib.setSearch(e.target.value)}
                />
              ) : null}
              <button
                type="button"
                aria-label={searching ? "Close search" : "Search"}
                aria-expanded={searching}
                onClick={() => lib.setSearch(searching ? null : "")}
              >
                {searching ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
              </button>
            </search>
            <button
              type="button"
              className={s.list}
              aria-pressed={lib.listOnly}
              onClick={() => lib.setListOnly(!lib.listOnly)}
            >
              <Bookmark aria-hidden="true" />
              My list <b>{lib.list.length}</b>
            </button>
          </header>

          <section className={s.now} aria-label="Film on screen">
            <div aria-live="polite">
              <Title film={film} key={film.id} />
            </div>
            <p className={s.line}>
              {lib.seen > 0 ? `${long(left)} left of ${long(film.minutes)}` : long(film.minutes)}
              <span>{MOODS.find((m) => m.id === film.mood)?.name}</span>
              <span>{film.year}</span>
            </p>
            <div className={s.does}>
              <button type="button" className={s.play} onClick={lib.watch}>
                <Play aria-hidden="true" fill="currentColor" />
                {lib.seen > 0 ? "Go on" : "Play"}
              </button>
              <button
                type="button"
                aria-expanded={lib.open}
                aria-controls="film-story"
                onClick={() => lib.setOpen(!lib.open)}
              >
                {lib.open ? "Close story" : "The story"}
              </button>
              <button
                type="button"
                className={s.keep}
                aria-pressed={lib.inList}
                aria-label="Keep in my list"
                onClick={lib.keep}
              >
                {lib.inList ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
              </button>
            </div>
          </section>

          <aside id="film-story" className={s.story} hidden={!lib.open} aria-label="The story">
            <p>{film.story}</p>
            <dl>
              <div>
                <dt>Spoken</dt>
                <dd>{film.spoken}</dd>
              </div>
              <div>
                <dt>Subtitles</dt>
                <dd>{film.subtitles}</dd>
              </div>
            </dl>
          </aside>

          <section className={s.choose} aria-label="Find a film for tonight">
            <div className={s.wish}>
              <label className={s.time}>
                <span>
                  I have <output>{long(lib.time)}</output>
                </span>
                <input
                  type="range"
                  min={40}
                  max={180}
                  step={5}
                  value={lib.time}
                  aria-valuetext={long(lib.time)}
                  style={{ "--fill": (lib.time - 40) / 140 } as React.CSSProperties}
                  onChange={(e) => lib.setTime(Number(e.target.value))}
                />
              </label>
              <fieldset className={s.moods}>
                <legend className={s.srOnly}>Mood</legend>
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={lib.mood === m.id}
                    onClick={() => lib.setMood(lib.mood === m.id ? null : m.id)}
                  >
                    {m.name}
                  </button>
                ))}
              </fieldset>
              <p className={s.count} role="status">
                {lib.words
                  ? `${lib.row.length} found`
                  : lib.listOnly
                    ? `${lib.row.length} in my list`
                    : `${lib.row.length} of ${FILMS.length} fit`}
              </p>
            </div>
            {lib.row.length ? (
              <Row lib={lib} />
            ) : (
              <p className={s.none}>
                {lib.words
                  ? `No film with "${lib.search?.trim()}". Try a language.`
                  : lib.listOnly
                    ? "Your list is empty. Press the plus beside a film."
                    : "Nothing that short in this mood. Give it ten minutes more, or switch the mood off."}
              </p>
            )}
          </section>
        </>
      )}
      {lib.watching ? <h1 className={s.srOnly}>{nameOf(film)}</h1> : null}
    </main>
  );
}
