import { Check, MessageSquare } from "lucide-react";
import { type CSSProperties, type KeyboardEvent, useRef } from "react";
import s from "./dash-proofs.module.css";
import type { Picture } from "./data";
import { Photo } from "./photo";
import type { Choice } from "./use-choice";

export function Wall({
  pictures,
  choice,
  locked,
  onOpen,
  onChoose,
  onDoubt,
  onCompare,
}: {
  pictures: Picture[];
  choice: Choice;
  locked: boolean;
  onOpen: (id: string) => void;
  onChoose: (id: string, from?: Element | null) => void;
  onDoubt: (id: string) => void;
  onCompare: (id: string) => void;
}) {
  const wall = useRef<HTMLUListElement>(null);

  const keys = (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
    const all = [...(wall.current?.querySelectorAll<HTMLElement>("[data-open]") ?? [])];
    const at = all.indexOf(e.currentTarget);
    const here = e.currentTarget.getBoundingClientRect();
    /** The picture in the row above or below that stands nearest. */
    const row = (down: boolean) => {
      const x = here.left + here.width / 2;
      const rest = all.filter((b) => {
        const r = b.getBoundingClientRect();
        return down ? r.top > here.bottom - 2 : r.bottom < here.top + 2;
      });
      const edge = (b: HTMLElement) => Math.round(b.getBoundingClientRect().top);
      const near = down ? Math.min(...rest.map(edge)) : Math.max(...rest.map(edge));
      const far = (b: HTMLElement) => {
        const r = b.getBoundingClientRect();
        return Math.abs(r.left + r.width / 2 - x);
      };
      return rest.filter((b) => edge(b) === near).sort((a, b) => far(a) - far(b))[0];
    };
    const run: Record<string, () => void> = {
      " ": () => onChoose(id, e.currentTarget.firstElementChild),
      u: () => onDoubt(id),
      c: () => onCompare(id),
      ArrowRight: () => all[at + 1]?.focus(),
      ArrowLeft: () => all[at - 1]?.focus(),
      ArrowDown: () => row(true)?.focus(),
      ArrowUp: () => row(false)?.focus(),
    };
    if (!run[e.key] || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    run[e.key]();
  };

  return (
    <section className={s.wall} aria-label="Pictures">
      {pictures.length === 0 && <p className={s.none}>No picture here yet.</p>}
      <ul ref={wall}>
        {pictures.map((p) => {
          const chosen = choice.isChosen(p.id);
          const unsure = choice.isUnsure(p.id);
          return (
            <li key={p.id} style={{ "--ratio": p.ratio } as CSSProperties}>
              <button
                type="button"
                className={s.frame}
                data-open={p.id}
                aria-label={`${p.id}, ${p.title}${chosen ? ", chosen" : unsure ? ", unsure" : ""}`}
                aria-keyshortcuts="Space U C Enter"
                onClick={() => onOpen(p.id)}
                onKeyDown={(e) => keys(e, p.id)}
                // Space chooses, so its release must not open the picture as well.
                onKeyUp={(e) => e.key === " " && e.preventDefault()}
              >
                <Photo picture={p} still />
              </button>
              <span className={s.number} aria-hidden="true">
                {p.id}
                {choice.notes[p.id] && <MessageSquare size={15} />}
              </span>
              <button
                type="button"
                className={s.corner}
                data-state={chosen ? "chosen" : unsure ? "unsure" : "open"}
                aria-pressed={chosen}
                aria-label={`Choose ${p.id}, ${p.title}`}
                disabled={locked}
                tabIndex={-1}
                onClick={(e) =>
                  onChoose(
                    p.id,
                    e.currentTarget.parentElement?.querySelector("[data-open]")?.firstElementChild,
                  )
                }
              >
                {unsure ? <b>?</b> : <Check size={20} strokeWidth={2.6} aria-hidden="true" />}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
