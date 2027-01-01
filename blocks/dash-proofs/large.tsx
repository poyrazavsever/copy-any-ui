import { ArrowLeft, ArrowRight, Columns2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Actions } from "./actions";
import s from "./dash-proofs.module.css";
import { type Picture, pictureOf } from "./data";
import { Photo } from "./photo";
import type { Choice } from "./use-choice";

export function Large({
  id,
  all,
  choice,
  locked,
  onGo,
  onBack,
  onChoose,
  onDoubt,
  onCompare,
}: {
  id: string;
  all: Picture[];
  choice: Choice;
  locked: boolean;
  onGo: (id: string) => void;
  onBack: () => void;
  onChoose: (id: string, from?: Element | null) => void;
  onDoubt: (id: string) => void;
  onCompare: (id: string) => void;
}) {
  const picture = pictureOf(id);
  const at = all.findIndex((p) => p.id === id);
  const stage = useRef<HTMLDivElement>(null);
  const step = (n: number) => onGo(all[(at + n + all.length) % all.length].id);
  const choose = () => onChoose(id, stage.current?.firstElementChild);

  const run = useRef<Record<string, () => void>>({});
  run.current = {
    ArrowRight: () => step(1),
    ArrowLeft: () => step(-1),
    Escape: onBack,
    " ": choose,
    u: () => onDoubt(id),
    c: () => onCompare(id),
  };
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (on.matches("textarea") && e.key !== "Escape") return;
      // A button that has the focus keeps its own space key.
      if (e.key === " " && on.matches("button")) return;
      const go = run.current[e.key];
      if (!go) return;
      e.preventDefault();
      go();
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  }, []);

  // The large picture takes the focus, so the keys work at once.
  useEffect(() => stage.current?.focus({ preventScroll: true }), []);

  return (
    <section className={s.large} aria-label={`Picture ${id}`}>
      <div className={s.stage}>
        {/* biome-ignore lint/a11y/useSemanticElements: a picture, not a part of a form */}
        <div
          ref={stage}
          className={s.fit}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: it holds the focus while the keys turn the pictures
          tabIndex={0}
          role="group"
          aria-label={picture.title}
        >
          <Photo key={id} picture={picture} />
        </div>
        <button type="button" aria-label="Picture before" onClick={() => step(-1)}>
          <ArrowLeft size={24} aria-hidden="true" />
        </button>
        <button type="button" aria-label="Next picture" onClick={() => step(1)}>
          <ArrowRight size={24} aria-hidden="true" />
        </button>
      </div>
      <div className={s.info}>
        <button
          type="button"
          className={s.close}
          aria-label="Back to all pictures"
          onClick={onBack}
        >
          <X size={24} aria-hidden="true" />
        </button>
        <h2>{picture.title}</h2>
        <p aria-live="polite">
          {at + 1} of {all.length}
        </p>
        <Actions
          id={id}
          choice={choice}
          locked={locked}
          onChoose={choose}
          onDoubt={() => onDoubt(id)}
        />
        <label>
          Note to the photographer
          <textarea
            rows={4}
            value={choice.notes[id] ?? ""}
            readOnly={locked}
            onChange={(e) => choice.note(id, e.target.value)}
          />
        </label>
        <button type="button" className={s.beside} onClick={() => onCompare(id)}>
          <Columns2 size={19} aria-hidden="true" />
          Put another beside it
        </button>
      </div>
    </section>
  );
}
