"use client";

import { type PointerEvent, useRef, useState } from "react";
import s from "./bento-toys.module.css";
import { tick } from "./sound";

type Cap = { id: string; label: string; x: number; y: number; w: number; tone: string };

const U = 58;
const rows: [indent: number, keys: [label: string, width?: number, id?: string][]][] = [
  [
    0,
    [
      ["esc", 1, "Escape"],
      ..."1234567890".split("").map((k): [string] => [k]),
      ["del", 1.8, "Backspace"],
    ],
  ],
  [0, [["tab", 1.5, "Tab"], ..."QWERTYUIOP".split("").map((k): [string] => [k]), ["?", 1.3]]],
  [
    0,
    [
      ["caps", 1.8, "CapsLock"],
      ..."ASDFGHJKL".split("").map((k): [string] => [k]),
      ["enter", 2, "Enter"],
    ],
  ],
  [
    0,
    [
      ["shift", 2.3, "Shift"],
      ..."ZXCVBNM".split("").map((k): [string] => [k]),
      [","],
      ["."],
      ["shift", 1.5, "Shift2"],
    ],
  ],
  [
    0,
    [
      ["ctrl", 1.3, "Control"],
      ["alt", 1.3, "Alt"],
      ["", 6.2, " "],
      ["alt", 1.3, "AltGraph"],
      ["ctrl", 1.3, "Control2"],
    ],
  ],
];

const caps: Cap[] = rows.flatMap(([, keys], row) => {
  let x = 24;
  return keys.map(([label, w = 1, id = label]) => {
    const cap = {
      id,
      label,
      x,
      y: 92 + row * U,
      w: w * U,
      tone: id === "Escape" ? "sun" : id === " " || id === "Enter" ? "cream" : "red",
    };
    x += w * U;
    return cap;
  });
});

export function Keyboard({ onWord }: { onWord: (word: string) => void }) {
  const [text, setText] = useState("");
  const board = useRef<SVGSVGElement>(null);
  const said = useRef<ReturnType<typeof setTimeout>>(undefined);
  const under = useRef(new Map<number, string>());

  const cap = (id: string, down: boolean) => {
    const key = id.length === 1 ? id.toUpperCase() : id;
    const el = [...(board.current?.querySelectorAll<SVGGElement>("[data-key]") ?? [])].find(
      (g) => g.dataset.key === key,
    );
    if (!el) return;
    if (down && !el.hasAttribute("data-down")) tick(key === " " ? 1500 : 2600);
    el.toggleAttribute("data-down", down);
  };

  const write = (next: string) => {
    const kept = next.slice(-16);
    setText(kept);
    clearTimeout(said.current);
    const word = kept.trim().split(/\s+/).pop() ?? "";
    if (word.length > 1) said.current = setTimeout(() => onWord(word.toLowerCase()), 650);
  };

  const type = (id: string) => {
    if (id === "Backspace") write(text.slice(0, -1));
    else if (id === "Enter" || id === "Escape") write("");
    else if (id.length === 1) write(text + id.toLowerCase());
  };

  const press = (e: PointerEvent) => {
    const id = (e.target as Element).closest<SVGGElement>("[data-key]")?.dataset.key;
    if (!id || e.button) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    under.current.set(e.pointerId, id);
    cap(id, true);
    type(id);
  };
  const lift = (e: PointerEvent) => {
    const id = under.current.get(e.pointerId);
    under.current.delete(e.pointerId);
    if (id) cap(id, false);
  };

  return (
    <div className={`${s.toy} ${s.keyboard}`}>
      <svg
        ref={board}
        viewBox="0 0 800 412"
        aria-hidden="true"
        onPointerDown={press}
        onPointerUp={lift}
        onPointerCancel={lift}
      >
        <defs>
          <linearGradient id="kb-case" x1="0" y1="0" x2="0.3" y2="1">
            <stop offset="0" stopColor="#fbfaf6" />
            <stop offset="1" stopColor="#dcdad2" />
          </linearGradient>
          <linearGradient id="kb-red" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dd4a33" />
            <stop offset="1" stopColor="#f2705a" />
          </linearGradient>
          <linearGradient id="kb-cream" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ece5d4" />
            <stop offset="1" stopColor="#fbf6ea" />
          </linearGradient>
          <linearGradient id="kb-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f0b21c" />
            <stop offset="1" stopColor="#ffcf52" />
          </linearGradient>
        </defs>
        <rect x="2" y="10" width="780" height="400" rx="30" fill="#b9b6ac" />
        <rect x="0" y="0" width="780" height="400" rx="30" fill="url(#kb-case)" />
        <rect
          x="1.5"
          y="1.5"
          width="777"
          height="397"
          rx="28.5"
          fill="none"
          stroke="#fff"
          strokeWidth="2"
        />
        <rect x="16" y="84" width="748" height="304" rx="14" fill="#2a1512" />
        <rect x="16" y="84" width="748" height="10" rx="5" fill="#160a08" />
        <g className={s.knurl}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={640 + i * 14} y="28" width="6" height="32" rx="3" fill="#c9c6bb" />
          ))}
        </g>
        {caps.map((k) => (
          <g key={k.id} className={s.cap} data-key={k.id} data-tone={k.tone}>
            <rect
              className={s.skirt}
              x={k.x + 2}
              y={k.y + 2}
              width={k.w - 4}
              height={U - 3}
              rx="9"
            />
            <g>
              <path
                className={s.slope}
                d={`M${k.x + 4} ${k.y + U - 9}l6 -11h${k.w - 20}l6 11q-1 5 -6 5h${-(k.w - 20)}q-5 0 -6 -5Z`}
              />
              <rect
                x={k.x + 8.5}
                y={k.y + 4}
                width={k.w - 17}
                height={U - 18}
                rx="8"
                fill={`url(#kb-${k.tone})`}
              />
              <rect
                className={s.shine}
                x={k.x + 9.5}
                y={k.y + 5}
                width={k.w - 19}
                height={U - 20}
                rx="7"
              />
              <text
                textAnchor={k.label.length > 1 ? "start" : "middle"}
                x={k.x + (k.label.length > 1 ? 15 : k.w / 2)}
                y={k.y + (k.label.length > 1 ? 28 : 31)}
              >
                {k.label}
              </text>
            </g>
          </g>
        ))}
      </svg>
      <input
        className={s.strip}
        aria-label="Try the keys"
        placeholder="type here"
        value={text}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(e) => write(e.target.value)}
        onKeyDown={(e) => {
          cap(e.key, true);
          if (e.key === "Enter" || e.key === "Escape") write("");
        }}
        onKeyUp={(e) => cap(e.key, false)}
        onBlur={() => {
          for (const g of board.current?.querySelectorAll("[data-down]") ?? [])
            g.removeAttribute("data-down");
        }}
      />
    </div>
  );
}
