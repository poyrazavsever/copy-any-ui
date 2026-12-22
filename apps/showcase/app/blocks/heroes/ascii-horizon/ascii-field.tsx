"use client";

import { useEffect, useRef } from "react";
import styles from "./ascii.module.css";

const GLYPHS = "0000088888$$$S%#";
// ~360 columns at 11.5px is about 2,700px: wider than any common viewport plus the drift.
const COLS = 360;
const ROWS = 34;

// Deterministic PRNG so server and client render the same first frame.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function makeRow(rand: () => number) {
  let out = "";
  for (let c = 0; c < COLS; c++) {
    // Clustered runs: characters appear in short bursts separated by gaps.
    out += rand() < 0.42 ? GLYPHS[Math.floor(rand() * GLYPHS.length)] : " ";
  }
  return out;
}

const initialRand = rng(7);
const initialRows = Array.from({ length: ROWS }, () => makeRow(initialRand));

export function AsciiField() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rows = Array.from(root.children) as HTMLElement[];
    const data = initialRows.map((r) => r.split(""));
    const rand = rng(Date.now() % 100000);
    const id = window.setInterval(() => {
      // Flip a handful of characters per tick so the sky shimmers slowly.
      for (let i = 0; i < 90; i++) {
        const r = Math.floor(rand() * ROWS);
        const c = Math.floor(rand() * COLS);
        data[r][c] = rand() < 0.45 ? GLYPHS[Math.floor(rand() * GLYPHS.length)] : " ";
      }
      for (let r = 0; r < ROWS; r++) rows[r].textContent = data[r].join("");
    }, 140);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div ref={ref} className={styles.ascii} aria-hidden="true">
      {initialRows.map((row, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static row count
        <div key={i} className={styles.asciiRow}>
          {row}
        </div>
      ))}
    </div>
  );
}
