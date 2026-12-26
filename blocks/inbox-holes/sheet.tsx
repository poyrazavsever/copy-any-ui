"use client";

import { X } from "lucide-react";
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./inbox-holes.module.css";
import { type HoleId, holes, type Letter, money } from "./post";

function Text({ letter }: { letter: Letter }) {
  const total = letter.sum?.reduce((n, [, c]) => n + c, 0) ?? 0;
  return (
    <>
      <p className={s.head}>
        <b>{letter.from}</b>
        <span>
          {letter.when}, {letter.time}
        </span>
      </p>
      <h2>{letter.subject}</h2>
      {letter.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {letter.sum && (
        <table>
          <tbody>
            {letter.sum.map(([what, cents]) => (
              <tr key={what}>
                <th scope="row">{what}</th>
                <td>{cents ? money(cents) : "free"}</td>
              </tr>
            ))}
            <tr className={s.total}>
              <th scope="row">To pay</th>
              <td>{money(total)}</td>
            </tr>
          </tbody>
        </table>
      )}
      <p className={s.sign}>{letter.sign}</p>
    </>
  );
}

type Props = {
  letter: Letter | null;
  origin: RefObject<HTMLElement | null>;
  onClose: () => void;
  onPut: (hole: HoleId, sent?: boolean) => void;
};

/** The open letter: it leaves the envelope folded in three and opens flap by flap. */
export function Sheet({ letter, origin, onClose, onPut }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const folds = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState(false);
  const id = letter?.id;

  useLayoutEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (id && !d.open) d.showModal();
    if (!id && d.open) d.close();
  }, [id]);

  useEffect(() => {
    setOpen(false);
    setReply(false);
    const real = paper.current;
    const f = folds.current;
    if (!id || !real || !f) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOpen(true);
      return;
    }
    const box = real.getBoundingClientRect();
    const from = origin.current?.getBoundingClientRect();
    const third = box.height / 3;
    f.style.setProperty("--third", `${third}px`);
    f.style.width = `${box.width}px`;
    f.style.height = `${box.height}px`;
    const [top, , low] = f.children as unknown as HTMLElement[];
    const scale = from ? from.width / box.width : 0.7;
    const dx = from ? from.left + from.width / 2 - (box.left + box.width / 2) : 0;
    const dy = from ? from.top + from.height / 2 - (box.top + box.height / 2) : 200;
    const soft = "cubic-bezier(0.3, 0.05, 0.2, 1)";
    const runs = [
      f.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: 0 },
          {
            transform: `translate(${dx}px, ${dy - 60}px) scale(${scale})`,
            opacity: 1,
            offset: 0.2,
          },
          { transform: "none", opacity: 1 },
        ],
        { duration: 620, easing: soft, fill: "both" },
      ),
      top.animate(
        [
          { transform: "perspective(1400px) rotateX(-180deg)" },
          { transform: "perspective(1400px) rotateX(9deg)", offset: 0.8 },
          { transform: "perspective(1400px) rotateX(0deg)" },
        ],
        { duration: 560, delay: 380, easing: soft, fill: "both" },
      ),
      low.animate(
        [
          { transform: "perspective(1400px) rotateX(180deg)" },
          { transform: "perspective(1400px) rotateX(-9deg)", offset: 0.8 },
          { transform: "perspective(1400px) rotateX(0deg)" },
        ],
        { duration: 600, delay: 700, easing: soft, fill: "both" },
      ),
    ];
    let live = true;
    runs[2].finished.then(
      () => live && setOpen(true),
      () => {},
    );
    return () => {
      live = false;
      for (const r of runs) r.cancel();
    };
  }, [id, origin]);

  // Numbers file the open letter too.
  useEffect(() => {
    if (!id) return;
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.ctrlKey || e.metaKey || e.altKey) return;
      const hole = holes[Number(e.key) - 1];
      if (hole) {
        e.preventDefault();
        e.stopPropagation();
        onPut(hole.id);
      }
    };
    addEventListener("keydown", key, true);
    return () => removeEventListener("keydown", key, true);
  }, [id, onPut]);

  return (
    <dialog
      ref={dialog}
      className={s.dialog}
      aria-label={letter ? `Letter from ${letter.from}` : undefined}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={(e) => e.key === "Escape" && dialog.current?.close()}
    >
      {letter && (
        <div className={s.reading}>
          <div className={s.leaf}>
            <div ref={paper} className={s.paper} data-open={open || undefined}>
              <Text letter={letter} />
            </div>
            {!open && (
              <div ref={folds} className={s.folds} aria-hidden="true">
                {[0, 1, 2].map((n) => (
                  <div key={n} className={s.fold} style={{ ["--n" as string]: n }}>
                    <div className={s.print}>
                      <div className={s.paper} data-open>
                        <Text letter={letter} />
                      </div>
                    </div>
                    <div className={s.blank} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className={s.after}>
            <button
              type="button"
              className={s.close}
              aria-label="Fold it up again"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden="true" />
            </button>
            {reply ? (
              <form
                className={s.reply}
                onSubmit={(e) => {
                  e.preventDefault();
                  onPut("waiting", true);
                }}
              >
                <label>
                  Write back to {letter.from}
                  <textarea required rows={5} autoFocus />
                </label>
                <button type="submit" className={s.main}>
                  Send and wait
                </button>
                <button type="button" className={s.link} onClick={() => setReply(false)}>
                  Not now
                </button>
              </form>
            ) : (
              <>
                <h3>Put it in</h3>
                <ul>
                  {holes.map((h, i) => (
                    <li key={h.id}>
                      <button type="button" onClick={() => onPut(h.id)}>
                        <span aria-hidden="true">{i + 1}</span>
                        {h.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className={s.main} onClick={() => setReply(true)}>
                  Write back
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
