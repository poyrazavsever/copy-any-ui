"use client";

import { useEffect, useState } from "react";
import s from "./chocolate-maker.module.css";
import { useChoice } from "./choice";
import { BAR_GRAMS, BARS, type Bar, pounds, ROW_GRAMS, ROWS, START } from "./data";
import { PIECE, PieceSymbol, Row, Wrapper } from "./drawing";

const ALL = Array.from({ length: ROWS }, (_, i) => i);
/** Whole rows that look out of the wrapper beside the one just broken off. */
const OUT = 2;

export function Hero() {
  const { bar, choose, add } = useChoice();
  const [shown, setShown] = useState<Bar>(START);
  const [closed, setClosed] = useState(false);
  const [broken, setBroken] = useState(0);

  // Another bar: the wrapper closes, changes its paper, tears back, and a row snaps off.
  useEffect(() => {
    if (bar.id === shown.id) {
      setClosed(false);
      return;
    }
    setClosed(true);
    const change = setTimeout(() => {
      setShown(bar);
      setBroken(0);
    }, 340);
    return () => clearTimeout(change);
  }, [bar, shown.id]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: every newly opened bar loses a row
  useEffect(() => {
    const snap = setTimeout(() => setBroken((n) => Math.max(1, n)), 950);
    return () => clearTimeout(snap);
  }, [shown.id]);

  const left = BAR_GRAMS - broken * ROW_GRAMS;
  const open = closed ? 0 : Math.min(ROWS, broken + OUT);
  const last = broken === ROWS;

  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <h1 id="hero-title">Six bars, six hillsides</h1>
      <div className={s.pick}>
        <p className={s.taste}>
          <b>
            {bar.cocoa}%, {bar.from}
          </b>
          {bar.taste}
        </p>
        <fieldset className={s.swatches}>
          <legend className={s.hide}>Choose a bar</legend>
          {BARS.map((b) => (
            <label key={b.id} style={{ background: b.paper, color: b.ink }}>
              <input
                type="radio"
                name="hero-bar"
                checked={b.id === bar.id}
                onChange={() => choose(b.id)}
                aria-label={`${b.cocoa} percent, ${b.from}`}
              />
              <span aria-hidden="true">{b.cocoa}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.stage}>
        <svg viewBox="0 0 1600 560" aria-hidden="true">
          <PieceSymbol />
          <linearGradient id="chocolate-fold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="0.045" stopColor="#fff" stopOpacity="0.08" />
            <stop offset="0.9" stopColor="#1a0508" stopOpacity="0.02" />
            <stop offset="0.96" stopColor="#1a0508" stopOpacity="0.28" />
            <stop offset="1" stopColor="#1a0508" stopOpacity="0.42" />
          </linearGradient>
          <linearGradient id="chocolate-curl" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.018" stopColor="#fff" stopOpacity="0.1" />
            <stop offset="0.05" stopColor="#1a0508" stopOpacity="0.16" />
            <stop offset="0.1" stopColor="#1a0508" stopOpacity="0" />
          </linearGradient>
          {/* What is eaten goes, so the rest moves up and out of its wrapper */}
          <g
            className={s.wrapper}
            style={{ transform: `translate(${90 - Math.max(0, broken - 1) * PIECE}px, 40px)` }}
          >
            {ALL.map((i) => (
              <g
                key={i}
                transform={`translate(${i * PIECE} 0)`}
                className={s.row}
                data-state={i < broken - 1 ? "gone" : i === broken - 1 ? "snapped" : "whole"}
              >
                <g>
                  <rect y="0" width={PIECE} height={PIECE * 3} className={s.shadow} />
                  <Row
                    at={i}
                    rough={i === broken - 1 ? "right" : i === broken && i > 0 ? "left" : undefined}
                  />
                </g>
              </g>
            ))}
            <g className={s.wrapper} style={{ transform: `translateX(${open * PIECE + 20}px)` }}>
              <Wrapper bar={shown} />
            </g>
          </g>
        </svg>
      </div>

      <div className={s.actions}>
        <button
          type="button"
          className={s.button}
          onClick={() => setBroken((n) => (n === ROWS ? 0 : n + 1))}
        >
          {last ? "Open a new one" : "Break off a row"}
        </button>
        <p aria-live="polite">
          <b>{left} g</b> {last ? "left. It happens." : `left of ${BAR_GRAMS}`}
        </p>
        <button
          type="button"
          className={s.plain}
          onClick={() => {
            add(bar.id);
            document.getElementById("box")?.scrollIntoView();
          }}
        >
          Put it in a box, {pounds(bar.pence)}
        </button>
      </div>
    </section>
  );
}
