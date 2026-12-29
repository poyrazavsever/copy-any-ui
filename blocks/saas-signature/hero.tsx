"use client";

import { useRef, useState } from "react";
import { clock, duration, ORDER, pounds, TOTAL } from "./data";
import { type Dab, lengthOf } from "./ink";
import { Pad } from "./pad";
import s from "./saas-signature.module.css";
import { useSample } from "./sample";
import { SignedCopy } from "./signed-copy";

/** Most kettles take about three minutes for a full jug. */
const KETTLE = 180;

/** Runs once, when the button appears. */
function focusOnce(el: HTMLElement | null) {
  el?.focus({ preventScroll: true });
}

export function Hero() {
  const { signed, sign, reset } = useSample();
  const [mode, setMode] = useState<"draw" | "type">("draw");
  const [strokes, setStrokes] = useState<Dab[][]>([]);
  const [name, setName] = useState("");
  const [take, setTake] = useState(0);
  const [written, setWritten] = useState(false);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const drawTab = useRef<HTMLButtonElement>(null);
  const copy = useRef<HTMLDialogElement>(null);

  const choose = (next: "draw" | "type") => {
    setMode(next);
    setProblem("");
    if (next === "type") requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
  };

  const finish = () => {
    if (mode === "draw" && strokes.reduce((sum, d) => sum + lengthOf(d), 0) < 60) {
      setProblem("The line is still empty. Draw on it, or choose Type.");
      return;
    }
    if (mode === "type" && !name.trim()) {
      setProblem("Type your name first.");
      input.current?.focus();
      return;
    }
    setProblem("");
    setWritten(false);
    sign({ how: mode === "draw" ? "drawn" : "typed", strokes, name: name.trim() });
  };

  const again = () => {
    reset();
    setStrokes([]);
    setWritten(false);
    requestAnimationFrame(() => drawTab.current?.focus({ preventScroll: true }));
  };

  const done = signed !== null && written;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">Sign it, then open the paint.</h1>
      <div className={s.intro}>
        <p>
          Fairhand sends your offers and contracts out for signature. This work order is a sample
          and the empty line is yours: finger, mouse or keyboard.
        </p>
        <ol className={s.status} aria-label="Status of the work order">
          <li data-done="">
            <b>Sent</b> <span>07:52</span>
          </li>
          <li data-done="">
            <b>Opened</b> <span>07:58</span>
          </li>
          <li data-done={done ? "" : undefined} data-signed={done ? "" : undefined}>
            <b>Signed</b> <span>{done ? clock(signed.after) : "Your turn"}</span>
          </li>
        </ol>
      </div>

      <div className={s.sheet} id="sample">
        <div className={s.who}>
          <p>Work order {ORDER.number}</p>
          <h2>{ORDER.painter}</h2>
          <p>Painter and decorator</p>
          <p className={s.where}>
            {ORDER.place}
            <br />
            {ORDER.dates}
          </p>
        </div>
        <table className={s.lines}>
          <caption className={s.hidden}>The work and what it costs</caption>
          <tbody>
            {ORDER.lines.map((line) => (
              <tr key={line.what}>
                <th scope="row">{line.what}</th>
                <td>{pounds(line.pence)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total, paid when done</th>
              <td>{pounds(TOTAL)}</td>
            </tr>
          </tfoot>
        </table>

        <div className={s.theirs}>
          <p className={s.script}>
            <span className={s.hidden}>Signature of </span>
            {ORDER.painter}
          </p>
          <p className={s.under}>{ORDER.painter}, signed 07:51</p>
        </div>

        <div className={s.yours}>
          <Pad
            mode={mode}
            strokes={strokes}
            name={name}
            signed={signed !== null}
            take={take}
            inputRef={input}
            onStroke={(dabs) => {
              setProblem("");
              setStrokes((all) => [...all, dabs]);
            }}
            onName={(text) => {
              setProblem("");
              setName(text);
            }}
            onEnter={finish}
            onWritten={() => setWritten(true)}
          />
          {done && (
            <svg className={s.check} viewBox="0 0 120 100" aria-hidden="true">
              <path d="M10 54 L42 86 L110 12" pathLength="1" />
            </svg>
          )}
          <div className={s.controls}>
            {signed ? (
              <>
                <p role="status" className={s.result}>
                  {done && (
                    <>
                      <b>Signed at {clock(signed.after)}</b>
                      <span>
                        {signed.after < KETTLE
                          ? `${duration(signed.after)}. The kettle is still going.`
                          : `${duration(signed.after)}. The kettle won this one.`}
                      </span>
                    </>
                  )}
                </p>
                <div className={s.after}>
                  <button type="button" className={s.quiet} onClick={again}>
                    Sign again
                  </button>
                  <button
                    type="button"
                    className={s.quiet}
                    onClick={() => {
                      setWritten(false);
                      setTake((n) => n + 1);
                    }}
                  >
                    Replay
                  </button>
                  <button
                    type="button"
                    className={s.button}
                    ref={focusOnce}
                    onClick={() => copy.current?.showModal()}
                  >
                    See the signed copy
                  </button>
                </div>
              </>
            ) : (
              <>
                <fieldset className={s.switch}>
                  <legend className={s.hidden}>How do you want to sign?</legend>
                  <button
                    ref={drawTab}
                    type="button"
                    aria-pressed={mode === "draw"}
                    onClick={() => choose("draw")}
                  >
                    Draw
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "type"}
                    onClick={() => choose("type")}
                  >
                    Type
                  </button>
                </fieldset>
                <button
                  type="button"
                  className={s.quiet}
                  disabled={mode === "draw" ? !strokes.length : !name}
                  onClick={() => (mode === "draw" ? setStrokes([]) : setName(""))}
                >
                  Clear
                </button>
                <p role="alert" className={s.problem}>
                  {problem}
                </p>
                <button type="button" className={s.button} onClick={finish}>
                  Sign the work order
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      <p className={s.sampleNote}>
        Only a sample. Your signature stays in this browser tab and nothing is agreed.
      </p>
      <SignedCopy ref={copy} signed={signed} />
    </section>
  );
}
