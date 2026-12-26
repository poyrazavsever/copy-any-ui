"use client";

import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { makeClack } from "./clack";
import { Board, Curtain, Edge, Logo } from "./front";
import s from "./game-title.module.css";
import { Chapters, Credits, NewGame, Options, Quit } from "./panels";
import { sheetUrl } from "./sheets";
import { createStage, type Stage } from "./stage";
import {
  type Action,
  actions,
  chapters,
  firstState,
  keyName,
  type SetId,
  sets,
  type TitleState,
} from "./story";
import { usePad } from "./use-pad";

type Entry = "continue" | "new" | "chapters" | "options" | "credits" | "quit";

const menu: { id: Entry; name: string; set: SetId }[] = [
  { id: "continue", name: "Continue", set: "ferry" },
  { id: "new", name: "New game", set: "rock" },
  { id: "chapters", name: "Chapters", set: "whale" },
  { id: "options", name: "Options", set: "works" },
  { id: "credits", name: "Credits", set: "backstage" },
  { id: "quit", name: "Quit", set: "asleep" },
];

interface Card {
  small: string;
  name: string;
  button: string;
}

export function TitleScreen({
  start = firstState,
  onPlay,
  onChange,
}: {
  start?: TitleState;
  /** The player begins: which slot, and in which chapter. */
  onPlay?: (slot: number, chapter: number) => void;
  onChange?: (state: TitleState) => void;
}) {
  const [state, setState] = useState(start);
  const save = state.saves[state.last];
  const home = save ? chapters[save.chapter].set : "ferry";
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<Entry | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [preview, setPreview] = useState<SetId | null>(null);
  const [lifted, setLifted] = useState(false);
  const [pad, setPad] = useState(false);
  const [asking, setAsking] = useState<Action | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const flat = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const clack = useRef<ReturnType<typeof makeClack> | null>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const panel = useRef<HTMLDivElement>(null);
  const again = useRef<HTMLButtonElement>(null);

  const entry = menu[index];
  const set = preview ?? (entry.id === "continue" ? home : entry.set);
  const [firstSet] = useState(home);

  const change = (part: Partial<TitleState>) => {
    const next = { ...state, ...part };
    setState(next);
    onChange?.(next);
  };

  useEffect(() => {
    if (!flat.current || !canvas.current) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sound = makeClack();
    clack.current = sound;
    const made = createStage({
      flat: flat.current,
      canvas: canvas.current,
      first: firstSet,
      calm,
      onStop: sound.stop,
    });
    stage.current = made;
    const up = setTimeout(() => setLifted(true), 350);
    return () => {
      clearTimeout(up);
      made.destroy();
      sound.close();
    };
  }, [firstSet]);

  useEffect(() => {
    stage.current?.show(set);
  }, [set]);

  const open = useCallback((id: Entry) => {
    setView(id);
    setPreview(null);
  }, []);

  const play = (slot: number, chapter: number, saves = state.saves) => {
    const c = chapters[chapter];
    if (saves !== state.saves || slot !== state.last) change({ saves, last: slot });
    setPreview(c.set);
    setCard({
      small: `Chapter ${c.number.toLowerCase()}`,
      name: c.name,
      button: "Back to the title",
    });
    onPlay?.(slot, chapter);
  };

  const choose = (i: number) => {
    setIndex(i);
    const { id } = menu[i];
    if (id === "continue" && save) play(state.last, save.chapter);
    else open(id === "continue" ? "new" : id);
  };

  const back = useCallback(() => {
    setAsking(null);
    setPreview(null);
    if (card) setCard(null);
    setView(null);
    requestAnimationFrame(() => items.current[index]?.focus({ preventScroll: true }));
  }, [card, index]);

  // Focus follows the screen: into the panel, onto the card.
  useEffect(() => {
    if (card) again.current?.focus({ preventScroll: true });
    else if (view)
      (
        panel.current?.querySelector<HTMLElement>("[aria-current]") ??
        panel.current?.querySelector<HTMLElement>("[data-nav]:not([data-back])") ??
        panel.current?.querySelector<HTMLElement>("[data-back]")
      )?.focus({ preventScroll: true });
  }, [view, card]);

  const move = (by: number) => {
    if (card) return again.current?.focus();
    if (!view) {
      const next = (index + by + menu.length) % menu.length;
      setIndex(next);
      items.current[next]?.focus({ preventScroll: true });
      return;
    }
    const stops = [...(panel.current?.querySelectorAll<HTMLElement>("[data-nav]") ?? [])];
    const now = stops.indexOf(document.activeElement as HTMLElement);
    const next = stops[(now + by + stops.length) % stops.length] ?? stops[0];
    next?.focus();
  };

  const act = (action: Action) => {
    stage.current?.wake();
    if (action === "up" || action === "down") move(action === "up" ? -1 : 1);
    else if (action === "back") {
      if (view || card) back();
    } else if (action === "open") {
      const at = document.activeElement;
      if (card) back();
      else if (at instanceof HTMLButtonElement && root.current?.contains(at)) at.click();
      else if (!view) choose(index);
    } else if (view === "options")
      document.activeElement?.dispatchEvent(
        new CustomEvent("adjust", { bubbles: true, detail: action === "left" ? -1 : 1 }),
      );
  };

  usePad(act, setPad);

  const onKey = useRef<(e: KeyboardEvent) => void>(() => {});
  useEffect(() => {
    onKey.current = (e) => {
      if (e.defaultPrevented || asking || e.ctrlKey || e.metaKey || e.altKey) return;
      const at = document.activeElement;
      const inside = root.current?.contains(at) || at === document.body;
      const box = root.current?.getBoundingClientRect();
      if (!inside || !box || box.top > innerHeight * 0.6 || box.bottom < innerHeight * 0.4) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const hit = actions.find((a) => state.keys[a.id] === key);
      if (!hit) return;
      // Enter on a button already clicks it.
      if (hit.id === "open" && (key === "Enter" || key === " ") && at instanceof HTMLButtonElement)
        return;
      if ((hit.id === "left" || hit.id === "right") && view !== "options") return;
      e.preventDefault();
      act(hit.id);
    };
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey.current(e);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  const caption = (() => {
    const shown = chapters.find((c) => c.set === set && (view === "chapters" || view === "new"));
    if (view === "chapters" && preview === "unpainted")
      return { name: "Not painted yet", more: "Reach the end of chapter three" };
    if (view === "chapters" && shown)
      return { name: shown.name, more: `Chapter ${shown.number.toLowerCase()}` };
    if (entry.id === "continue" && save)
      return {
        name: chapters[save.chapter].name,
        more: `Chapter ${chapters[save.chapter].number.toLowerCase()}, ${save.done} percent, ${save.time}`,
      };
    return {
      continue: { name: "The first page", more: "No saved game yet" },
      new: { name: "Lantern rock", more: "Where it begins" },
      chapters: { name: "The whale road", more: "Three of five chapters open" },
      options: { name: "Behind the lamp", more: "Sound, text size and keys" },
      credits: { name: "Behind the stage", more: "The people who cut the paper" },
      quit: { name: "Everyone is asleep", more: "Your game is saved" },
    }[entry.id];
  })();

  const drop = card ? "down" : !lifted || view === "quit" ? "low" : "up";
  const keys = state.keys;

  return (
    <div
      ref={root}
      className={s.screen}
      data-size={state.size}
      data-view={view ?? "menu"}
      data-card={card ? "" : undefined}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") return;
        const b = e.currentTarget.getBoundingClientRect();
        stage.current?.look(
          ((e.clientX - b.left) / b.width) * 2 - 1,
          ((e.clientY - b.top) / b.height) * 2 - 1,
        );
      }}
      onPointerLeave={() => stage.current?.look(0, 0)}
    >
      <Theatre stage={stage} flat={flat} canvas={canvas} first={firstSet} />
      <Curtain drop={drop} />
      <Board />
      <Edge side="left" />
      <Edge side="right" />

      {card && (
        <div className={s.card} role="status">
          <p>{card.small}</p>
          <h2>{card.name}</h2>
          <button ref={again} type="button" onClick={back}>
            {card.button}
          </button>
        </div>
      )}

      <div className={s.front} inert={card !== null}>
        <div className={s.hung} inert={view !== null}>
          <i className={s.strings} aria-hidden="true" />
          <h1>
            <Logo />
          </h1>
        </div>
        <nav className={s.menu} aria-label="Main menu" inert={view !== null}>
          <i
            className={s.tag}
            style={{ transform: `translateY(${index * 100}%)` }}
            aria-hidden="true"
          >
            <svg viewBox="0 0 420 60" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 3L396 0L420 31L394 60L0 56Z" />
            </svg>
          </i>
          <ul>
            {menu.map((m, i) => (
              <li key={m.id}>
                <button
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  type="button"
                  data-on={i === index ? "" : undefined}
                  // Only a mouse that really moves chooses, not a menu that slides under it.
                  onPointerMove={(e) => {
                    if (e.pointerType === "touch" || i === index || view) return;
                    if (!e.movementX && !e.movementY) return;
                    setIndex(i);
                    if (root.current?.contains(document.activeElement))
                      e.currentTarget.focus({ preventScroll: true });
                    clack.current?.tick();
                  }}
                  onFocus={() => setIndex(i)}
                  onClick={() => choose(i)}
                >
                  {m.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div
          className={s.panel}
          ref={panel}
          inert={view === null}
          data-open={view ? "" : undefined}
        >
          {view && (
            <>
              <button type="button" className={s.back} data-nav="" data-back="" onClick={back}>
                <ArrowLeft aria-hidden="true" />
                Back
              </button>
              <h2>{menu.find((m) => m.id === view)?.name}</h2>
              {view === "new" && <NewGame saves={state.saves} onStart={play} />}
              {view === "chapters" && (
                <Chapters
                  now={save?.chapter ?? 0}
                  onLook={setPreview}
                  onStart={(c) => play(state.last, c)}
                />
              )}
              {view === "options" && (
                <Options
                  state={state}
                  asking={asking}
                  onAsk={setAsking}
                  onChange={(part) => {
                    if (part.sound !== undefined) {
                      clack.current?.volume(part.sound);
                      clack.current?.stop(0.5, 0);
                    }
                    change(part);
                  }}
                />
              )}
              {view === "credits" && <Credits />}
              {view === "quit" && (
                <Quit
                  onStay={back}
                  onQuit={() =>
                    setCard({
                      small: "Saved. See you soon.",
                      name: "Good night",
                      button: "Light the lamp again",
                    })
                  }
                />
              )}
            </>
          )}
        </div>

        <p className={s.hints} aria-hidden="true">
          <span>
            <kbd>{pad ? "✥" : keyName(keys.up)}</kbd>
            {!pad && <kbd>{keyName(keys.down)}</kbd>} Choose
          </span>
          <span>
            <kbd>{pad ? "A" : keyName(keys.open)}</kbd> Open
          </span>
          {view && (
            <span>
              <kbd>{pad ? "B" : keyName(keys.back)}</kbd> Back
            </span>
          )}
        </p>
      </div>

      <p className={s.caption} aria-live="polite">
        <strong key={caption.name}>{caption.name}</strong>
        <span>{caption.more}</span>
      </p>
    </div>
  );
}

/** The stage itself. Drag it on a touch screen to look behind the sheets. */
function Theatre({
  stage,
  flat,
  canvas,
  first,
}: {
  stage: React.RefObject<Stage | null>;
  flat: React.RefObject<HTMLDivElement | null>;
  canvas: React.RefObject<HTMLCanvasElement | null>;
  first: SetId;
}) {
  const from = useRef<number | null>(null);
  return (
    <div
      className={s.stage}
      aria-hidden="true"
      onPointerDown={(e) => {
        if (e.pointerType === "touch") from.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (from.current === null) return;
        stage.current?.look(((from.current - e.clientX) / e.currentTarget.offsetWidth) * 2.4, 0);
      }}
      onPointerUp={() => {
        from.current = null;
        stage.current?.look(0, 0);
      }}
      onPointerCancel={() => {
        from.current = null;
        stage.current?.look(0, 0);
      }}
    >
      <div ref={flat} className={s.flat}>
        {sets[first].layers.map((l) => (
          // biome-ignore lint/performance/noImgElement: drawings made on the spot, nothing to optimise
          <img key={l.id} src={sheetUrl(l.id)} alt="" data-sheet={l.id} draggable={false} />
        ))}
      </div>
      <canvas ref={canvas} />
    </div>
  );
}
