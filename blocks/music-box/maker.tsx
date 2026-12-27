"use client";

import { Check, Copy, Eraser, Pause, Play, Undo2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Machine, type MachineHandle } from "./machine";
import s from "./music-box.module.css";
import { makeComb } from "./sound";
import { count, EMPTY, put, read, same, TUNES, type Tune, write } from "./tune";

export function Maker() {
  const [tune, setTune] = useState<Tune>(TUNES[0].tune);
  const [past, setPast] = useState<Tune[]>([]);
  const [pace, setPace] = useState(0);
  const [motor, setMotor] = useState(false);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const comb = useMemo(makeComb, []);
  const machine = useRef<MachineHandle>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => () => comb.close(), [comb]);

  /** A whole new strip. Everything before it stays in reach of Undo. */
  const load = (next: Tune) => {
    if (same(next, tune)) return;
    setPast([...past.slice(-99), tune]);
    setTune(next);
  };

  useEffect(() => {
    const open = () => {
      const sent = read(location.hash);
      if (sent) setTune(sent);
    };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, []);
  useEffect(() => {
    setLink(`${location.origin}${location.pathname}#tune=${write(tune)}`);
    setCopied(false);
  }, [tune]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      field.current?.select();
      document.execCommand("copy");
    }
    setCopied(true);
  };
  const pins = count(tune);

  return (
    <div className={s.maker}>
      <div className={s.intro}>
        <h1>Turn the handle</h1>
        <p>
          Set your own pins, sixteen steps by fifteen notes. Pocket Moth presses the tune we hum
          longest at the end of the winter single.
        </p>
      </div>

      <Machine
        tune={tune}
        comb={comb}
        handle={machine}
        onPin={(step, note, on, fresh) => {
          if (fresh) setPast((p) => [...p.slice(-99), tune]);
          setTune((t) => put(t, step, note, on));
        }}
        onSpeed={setPace}
        onMotor={setMotor}
      />

      <div className={s.tools}>
        <button
          type="button"
          aria-pressed={motor}
          className={s.play}
          onClick={() => machine.current?.motor(!motor)}
        >
          {motor ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          <span>{motor ? "Let it run out" : "Turn it for me"}</span>
        </button>
        <button
          type="button"
          disabled={past.length === 0}
          onClick={() => {
            setTune(past[past.length - 1]);
            setPast(past.slice(0, -1));
          }}
        >
          <Undo2 aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button type="button" disabled={pins === 0} onClick={() => load(EMPTY)}>
          <Eraser aria-hidden="true" />
          <span>Clear</span>
        </button>
        <p className={s.pace}>
          {pace ? (
            <>
              <b>{pace}</b> beats a minute
            </>
          ) : (
            "At rest"
          )}
        </p>
      </div>

      <div className={s.shelf}>
        <fieldset className={s.tunes}>
          <legend className={s.hidden}>Begin with an old tune</legend>
          {TUNES.map((t) => (
            <button
              key={t.name}
              type="button"
              aria-pressed={same(t.tune, tune)}
              onClick={() => load(t.tune)}
            >
              {t.name}
            </button>
          ))}
        </fieldset>
        <div className={s.share}>
          <label>
            <span className={s.hidden}>Link to this tune</span>
            <input ref={field} readOnly value={link} onFocus={(e) => e.target.select()} />
          </label>
          <button type="button" disabled={pins === 0} onClick={copy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
        <p className={s.hidden} aria-live="polite">
          {copied ? "Link copied" : ""}
        </p>
      </div>
    </div>
  );
}
