"use client";

import { Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./game-title.module.css";
import {
  type Action,
  actions,
  chapters,
  credits,
  firstKeys,
  keyName,
  rebind,
  type Save,
  type SetId,
  type TitleState,
} from "./story";

export function NewGame({
  saves,
  onStart,
}: {
  saves: (Save | null)[];
  onStart: (slot: number, chapter: number, saves: (Save | null)[]) => void;
}) {
  const [sure, setSure] = useState<number | null>(null);
  const begin = (i: number) =>
    onStart(
      i,
      0,
      saves.map((v, j) =>
        j === i ? { name: `Game ${i + 1}`, chapter: 0, done: 0, time: "0 min" } : v,
      ),
    );
  return (
    <>
      <p className={s.lead}>Pick a slot for the new game.</p>
      <ul className={s.slots}>
        {saves.map((save, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a slot is its place
          <li key={i}>
            <button
              type="button"
              data-nav=""
              data-sure={sure === i ? "" : undefined}
              onClick={() => (!save || sure === i ? begin(i) : setSure(i))}
              onBlur={() => setSure(null)}
            >
              <b>{i + 1}</b>
              <span>
                <strong>{sure === i ? "Paint over it?" : (save?.name ?? "Empty")}</strong>
                <small>
                  {sure === i
                    ? "Press again to replace this game"
                    : save
                      ? `${chapters[save.chapter].name}, ${save.time}`
                      : "Start here"}
                </small>
              </span>
              {save && sure !== i && <em>{save.done}%</em>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Chapters({
  now,
  onLook,
  onStart,
}: {
  now: number;
  onLook: (set: SetId) => void;
  onStart: (chapter: number) => void;
}) {
  return (
    <ol className={s.chapters}>
      {chapters.map((c, i) => (
        <li key={c.name}>
          <button
            type="button"
            data-nav=""
            aria-disabled={!c.open}
            aria-current={i === now ? "step" : undefined}
            onFocus={() => onLook(c.set)}
            onPointerMove={(e) => {
              if (e.pointerType === "touch" || !(e.movementX || e.movementY)) return;
              if (document.activeElement !== e.currentTarget)
                e.currentTarget.focus({ preventScroll: true });
            }}
            onClick={() => c.open && onStart(i)}
          >
            <small>{c.number}</small>
            <strong>{c.name}</strong>
            {!c.open && <Lock aria-label="Locked" />}
            {i === now && <small>You are here</small>}
          </button>
        </li>
      ))}
    </ol>
  );
}

const sizes: TitleState["size"][] = ["Small", "Normal", "Large"];

export function Options({
  state,
  asking,
  onAsk,
  onChange,
}: {
  state: TitleState;
  asking: Action | null;
  onAsk: (action: Action | null) => void;
  onChange: (part: Partial<TitleState>) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const live = useRef({ state, onChange });
  useEffect(() => {
    live.current = { state, onChange };
  });

  // Left and right come from the menu keys or from a game controller.
  useEffect(() => {
    const el = box.current;
    const adjust = (e: Event) => {
      const by = (e as CustomEvent<number>).detail;
      const { state: now, onChange: set } = live.current;
      if (e.target === range.current) set({ sound: Math.max(0, Math.min(10, now.sound + by)) });
      else if ((e.target as HTMLElement).getAttribute("role") === "radio") {
        const next = sizes[Math.max(0, Math.min(2, sizes.indexOf(now.size) + by))];
        set({ size: next });
        el?.querySelector<HTMLElement>(`[data-value="${next}"]`)?.focus();
      }
    };
    el?.addEventListener("adjust", adjust);
    return () => el?.removeEventListener("adjust", adjust);
  }, []);

  useEffect(() => {
    if (!asking) return;
    const listen = (e: KeyboardEvent) => {
      if (["Shift", "Control", "Alt", "Meta", "Tab"].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      live.current.onChange({ keys: rebind(live.current.state.keys, asking, e.key) });
      onAsk(null);
    };
    window.addEventListener("keydown", listen, true);
    return () => window.removeEventListener("keydown", listen, true);
  }, [asking, onAsk]);

  const changed = actions.some((a) => state.keys[a.id] !== firstKeys[a.id]);

  return (
    <div className={s.options} ref={box}>
      <div className={s.row}>
        <label htmlFor="gt-sound">Sound</label>
        <output htmlFor="gt-sound">{state.sound || "Off"}</output>
        <input
          ref={range}
          id="gt-sound"
          type="range"
          min={0}
          max={10}
          value={state.sound}
          data-nav=""
          style={{ backgroundSize: `${state.sound * 10}% 100%` }}
          onChange={(e) => onChange({ sound: +e.target.value })}
        />
      </div>
      <div className={s.sizes} role="radiogroup" aria-label="Text size">
        <span aria-hidden="true">Text size</span>
        <div>
          {sizes.map((size) => {
            const on = size === state.size;
            return (
              // biome-ignore lint/a11y/useSemanticElements: buttons take the menu keys, native radios would answer the arrows themselves
              <button
                key={size}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                data-value={size}
                data-nav={on ? "" : undefined}
                onClick={() => onChange({ size })}
              >
                {size}
              </button>
            );
          })}
        </div>
      </div>
      <div className={s.keys}>
        <h3>Keys</h3>
        <ul>
          {actions.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                data-nav=""
                data-asking={asking === a.id ? "" : undefined}
                onClick={() => onAsk(asking === a.id ? null : a.id)}
                onBlur={() => asking === a.id && onAsk(null)}
              >
                <span>{a.name}</span>
                <kbd>{asking === a.id ? "Press a key" : keyName(state.keys[a.id])}</kbd>
              </button>
            </li>
          ))}
        </ul>
        {changed && (
          <button
            type="button"
            className={s.reset}
            data-nav=""
            onClick={() => {
              onChange({ keys: firstKeys });
              box.current?.querySelector<HTMLElement>("li [data-nav]")?.focus();
            }}
          >
            Put the first keys back
          </button>
        )}
      </div>
    </div>
  );
}

export function Credits() {
  return (
    <dl className={s.credits}>
      {credits.map(([job, name]) => (
        <div key={job}>
          <dt>{job}</dt>
          <dd>{name}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Quit({ onStay, onQuit }: { onStay: () => void; onQuit: () => void }) {
  return (
    <>
      <p className={s.lead}>Wren hangs up the coat. The boat will be here in the morning.</p>
      <div className={s.quit}>
        <button type="button" data-nav="" onClick={onStay}>
          Stay a while
        </button>
        <button type="button" data-nav="" onClick={onQuit}>
          Put out the lamp
        </button>
      </div>
    </>
  );
}
