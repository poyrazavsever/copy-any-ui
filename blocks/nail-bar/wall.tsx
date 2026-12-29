"use client";

import type { CSSProperties } from "react";
import { useLook } from "./look-context";
import s from "./nail-bar.module.css";
import { MOODS } from "./studio";

/** Dark lettering on the light polishes, light on the rest. */
function ink(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2 ? "var(--sec-ink)" : "var(--sec-accent-fg)";
}

export function Wall() {
  const { polish, set } = useLook();
  const wear = (id: string) => {
    set({ polish: id, tidy: false });
    document.getElementById("top")?.scrollIntoView();
  };
  return (
    <section className={s.wall} id="colours" aria-labelledby="wall-title">
      <h2 id="wall-title">What mood are your hands in?</h2>
      {MOODS.map((m) => (
        <div className={s.mood} key={m.name}>
          <div>
            <h3>{m.name}</h3>
            <p>{m.line}</p>
          </div>
          {m.polishes.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={polish === p.id}
              onClick={() => wear(p.id)}
              style={{ "--polish": p.hex, "--on-polish": ink(p.hex) } as CSSProperties}
            >
              <strong>{p.name}</strong>
              <span>{polish === p.id ? "On the hand" : "Put it on"}</span>
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}
