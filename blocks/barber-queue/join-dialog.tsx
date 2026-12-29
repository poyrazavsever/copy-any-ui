"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./barber-queue.module.css";
import { BARBERS, CUT_IDS, CUTS, type CutId, ordinal, type Turn, time } from "./shop";

export function Sum({ turn }: { turn: Turn }) {
  if (!turn.parts.length) return <>Chair {turn.chair + 1} is free now.</>;
  return (
    <>
      {turn.parts.map((p, i) => (
        <span key={`${p.name}-${p.min}`}>
          {i > 0 && " + "}
          {p.min} for {p.name}
        </span>
      ))}
      {turn.parts.length > 1 && <> = {turn.wait} min</>}
    </>
  );
}

export function JoinDialog({
  first,
  turn,
  place,
  clock,
  onClose,
  onJoin,
}: {
  first: CutId;
  turn: Turn;
  place: number;
  clock: number;
  onClose: () => void;
  onJoin: (name: string, cut: CutId) => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  const [cut, setCut] = useState(first);
  const [name, setName] = useState("");
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    const dialog = box.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: a click on the backdrop is extra, Escape already closes
    <dialog
      ref={box}
      className={s.dialog}
      aria-labelledby="join-title"
      onCancel={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const clean = name.trim();
          if (clean) return onJoin(clean, cut);
          setMissing(true);
          box.current?.querySelector<HTMLInputElement>("#join-name")?.focus();
        }}
      >
        <div className={s.dialogHead}>
          <h2 id="join-title">Join the queue</h2>
          <button type="button" className={s.close} onClick={onClose} aria-label="Close">
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        <label className={s.field} htmlFor="join-name">
          What do we call out?
          <input
            id="join-name"
            value={name}
            maxLength={14}
            autoComplete="given-name"
            placeholder="First name"
            aria-invalid={missing}
            aria-describedby={missing ? "join-error" : undefined}
            onChange={(e) => {
              setName(e.target.value);
              setMissing(false);
            }}
          />
          {missing && (
            <span className={s.error} id="join-error">
              Please give us a first name.
            </span>
          )}
        </label>

        <fieldset className={s.cuts}>
          <legend>What are you having?</legend>
          {CUT_IDS.map((id) => (
            <label key={id}>
              <input type="radio" name="cut" checked={cut === id} onChange={() => setCut(id)} />
              <span>{CUTS[id].name}</span>
              <span className={s.cutMin}>{CUTS[id].min} min</span>
              <b>£{CUTS[id].price}</b>
            </label>
          ))}
        </fieldset>

        <div className={s.dialogFoot}>
          <p>
            You would be {ordinal(place)}, with {BARBERS[turn.chair]} at {time(clock + turn.wait)}.
            <span>
              <Sum turn={turn} />
            </span>
          </p>
          <button type="submit" className={s.big}>
            Take place {place}
          </button>
        </div>
      </form>
    </dialog>
  );
}
