"use client";

import { Download, Pause, Play, Undo2, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./dash-transcript.module.css";
import {
  asText,
  type Chapter,
  type Cuts,
  clock,
  firstChapters,
  firstCut,
  firstNames,
  full,
  longPauses,
  TITLE,
  timing,
  ums,
  words,
} from "./data";
import { type Choice, inside, Text } from "./text";
import { usePlayer, wordAt } from "./use-player";
import { Wave } from "./wave";

const first: Cuts = { cut: new Set(firstCut), short: new Set() };

export function Editor() {
  const [cuts, setCuts] = useState<Cuts>(first);
  const [past, setPast] = useState<Cuts[]>([]);
  const [names, setNames] = useState<string[]>(firstNames);
  const [chapters, setChapters] = useState<Chapter[]>(firstChapters);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [saved, setSaved] = useState(false);
  const count = useRef(0);
  const room = useRef<HTMLDivElement>(null);
  const player = usePlayer(cuts);

  const { start, total } = timing(cuts);
  const said = wordAt(player.time, start, cuts);
  const chosen = words.filter((w) => inside(choice, w.id));
  const allGone = chosen.length > 0 && chosen.every((w) => cuts.cut.has(w.id));
  const pauses = chosen.filter((w) => longPauses.includes(w.id) && !cuts.cut.has(w.id));
  const umsLeft = ums.filter((id) => !cuts.cut.has(id));
  const pausesLeft = longPauses.filter((id) => !cuts.short.has(id) && !cuts.cut.has(id));
  const less = Math.round(full.total) - Math.round(total);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2200);
    return () => clearTimeout(t);
  }, [saved]);

  /** Every change of the talk goes through here, so it can be taken back. */
  const edit = (next: Partial<Cuts>) => {
    // The play head stays on its word when something before it is cut.
    const after = { ...cuts, ...next };
    const into = player.time - start[said];
    const t = timing(after);
    player.seek(Math.min(t.total - 0.05, t.start[said] + (after.cut.has(said) ? 0 : into)));
    setPast([...past, cuts]);
    setCuts(after);
  };
  const toggle = (set: Set<number>, ids: number[], on: boolean) => {
    const next = new Set(set);
    for (const id of ids) on ? next.add(id) : next.delete(id);
    return next;
  };
  const cutChosen = () => {
    if (chosen.length)
      edit({
        cut: toggle(
          cuts.cut,
          chosen.map((w) => w.id),
          !allGone,
        ),
      });
  };
  const playFrom = (id: number) => {
    player.seek(start[id]);
    player.setPlaying(true);
  };
  const sentence = () => {
    if (!choice) return;
    let a = Math.min(...choice);
    let b = Math.max(...choice);
    while (a > 0 && !words[a - 1].end && words[a - 1].turn === words[a].turn) a--;
    while (!words[b].end) b++;
    setChoice([a, b]);
  };
  const goTo = (id: number) => {
    player.seek(start[id]);
    setChoice([id, id]);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    room.current
      ?.querySelector(`[data-word="${id}"]`)
      ?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
  };
  const save = () => {
    const url = URL.createObjectURL(
      new Blob([asText(cuts, names, chapters)], { type: "text/plain" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "a-garden-beside-the-light.txt";
    a.click();
    URL.revokeObjectURL(url);
    setSaved(true);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: one shortcut for the whole tool
    <div
      ref={room}
      className={s.editor}
      onKeyDown={(e) => {
        if (
          !(e.ctrlKey || e.metaKey) ||
          e.key !== "z" ||
          (e.target as HTMLElement).matches("input")
        )
          return;
        e.preventDefault();
        const last = past[past.length - 1];
        if (!last) return;
        setCuts(last);
        setPast(past.slice(0, -1));
      }}
    >
      <aside className={s.chapters} aria-label="Chapters">
        <h1>{TITLE}</h1>
        <ol>
          {[...chapters]
            .sort((a, b) => a.word - b.word)
            .map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => goTo(c.word)} aria-label={`Go to ${c.title}`}>
                  {clock(start[c.word])}
                </button>
                <input
                  aria-label={`Name of the chapter at ${clock(start[c.word])}`}
                  value={c.title}
                  onChange={(e) =>
                    setChapters((all) =>
                      all.map((x) => (x.id === c.id ? { ...x, title: e.target.value } : x)),
                    )
                  }
                />
                {c.word > 0 && (
                  <button
                    type="button"
                    aria-label={`Remove the chapter ${c.title}`}
                    onClick={() => setChapters((all) => all.filter((x) => x.id !== c.id))}
                  >
                    <X aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
        </ol>
      </aside>

      <div className={s.page}>
        <Text
          cuts={cuts}
          names={names}
          choice={choice}
          said={said}
          onChoose={setChoice}
          onCut={cutChosen}
          onPlay={() => (player.playing ? player.setPlaying(false) : playFrom(choice?.[1] ?? said))}
        />
      </div>

      <aside className={s.tools} aria-label="The whole talk">
        <p className={s.length}>
          <strong>{clock(total)}</strong>
          {less ? `was ${clock(full.total)}, ${less} seconds shorter` : "the full length"}
        </p>
        <div className={s.sweep}>
          <button
            type="button"
            onClick={() => edit({ cut: toggle(cuts.cut, ums, umsLeft.length > 0) })}
          >
            {umsLeft.length ? `Cut ${umsLeft.length} ums` : `Bring back ${ums.length} ums`}
          </button>
          <button
            type="button"
            onClick={() => edit({ short: toggle(cuts.short, longPauses, pausesLeft.length > 0) })}
          >
            {pausesLeft.length ? `Shorten ${pausesLeft.length} pauses` : "Long pauses again"}
          </button>
          <button
            type="button"
            disabled={!past.length}
            onClick={() => {
              setCuts(past[past.length - 1]);
              setPast(past.slice(0, -1));
            }}
          >
            <Undo2 aria-hidden="true" />
            Undo
          </button>
          <button type="button" onClick={save}>
            <Download aria-hidden="true" />
            <span aria-live="polite">{saved ? "Text saved" : "Text with times"}</span>
          </button>
        </div>
        <fieldset>
          <legend>Voices</legend>
          {names.map((name, i) => (
            <input
              // biome-ignore lint/suspicious/noArrayIndexKey: the two voices never change places
              key={i}
              data-speaker={i}
              aria-label={`Name of voice ${i + 1}`}
              value={name}
              maxLength={14}
              onChange={(e) => setNames(names.map((n, x) => (x === i ? e.target.value : n)))}
            />
          ))}
        </fieldset>
      </aside>

      <footer className={s.foot}>
        <div className={s.bar}>
          <button
            type="button"
            className={s.play}
            aria-label={player.playing ? "Pause" : "Play"}
            onClick={() => player.setPlaying(!player.playing)}
          >
            {player.playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </button>
          <p className={s.time}>{clock(player.time)}</p>
          {choice ? (
            <div className={s.chosen}>
              <button type="button" className={s.cut} onClick={cutChosen}>
                {allGone ? "Bring back" : "Cut"} {chosen.length === 1 ? "the word" : chosen.length}
              </button>
              <button type="button" onClick={sentence}>
                The sentence
              </button>
              <button
                type="button"
                disabled={Math.max(...choice) + 1 >= words.length}
                onClick={() => setChoice([Math.min(...choice), Math.max(...choice) + 1])}
              >
                One more
              </button>
              <button type="button" onClick={() => playFrom(Math.min(...choice))}>
                Play from here
              </button>
              {pauses.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const ids = pauses.map((w) => w.id);
                    edit({
                      short: toggle(cuts.short, ids, !ids.every((id) => cuts.short.has(id))),
                    });
                  }}
                >
                  {pauses.every((w) => cuts.short.has(w.id))
                    ? "Long pause again"
                    : "Shorten the pause"}
                </button>
              )}
              {!chapters.some((c) => c.word === Math.min(...choice)) && (
                <button
                  type="button"
                  onClick={() => {
                    count.current += 1;
                    const word = Math.min(...choice);
                    setChapters([
                      ...chapters,
                      { id: `own${count.current}`, word, title: "New chapter" },
                    ]);
                  }}
                >
                  Chapter here
                </button>
              )}
            </div>
          ) : (
            <p className={s.hint}>Choose words in the text to cut them.</p>
          )}
          <button
            type="button"
            className={s.tones}
            aria-pressed={player.tones}
            onClick={player.switchTones}
          >
            {player.tones ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
            {player.tones ? "Soft tones are on" : "No recording, play soft tones"}
          </button>
        </div>
        <Wave
          cuts={cuts}
          start={start}
          total={total}
          time={player.time}
          choice={choice}
          onSeek={player.seek}
        />
      </footer>
    </div>
  );
}
