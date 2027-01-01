"use client";

import { ArrowUp, Square } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { ask, QUESTIONS, scriptedAnswer } from "./ask";
import s from "./dash-ask.module.css";
import type { PieceId } from "./data";
import { Kept } from "./kept";
import { Tray } from "./pieces";
import { Sheet, type SheetData } from "./sheet";

const before = (id: number, question: string): SheetData => ({
  id,
  question,
  answer: scriptedAnswer(question),
  state: "done",
});
const FIRST = [before(0, QUESTIONS[5]), before(1, QUESTIONS[0])];

export function ShopTalk() {
  const [sheets, setSheets] = useState<SheetData[]>(FIRST);
  const [open, setOpen] = useState(1);
  const [kept, setKept] = useState<PieceId[]>(["ladle"]);
  const [text, setText] = useState("");
  const request = useRef<AbortController | null>(null);

  const last = sheets[sheets.length - 1];
  const busy = last.state === "looking" || last.state === "writing";
  const next = QUESTIONS.filter((q) => !sheets.some((sh) => sh.question === q)).slice(0, 3);

  const change = (id: number, to: Partial<SheetData>) =>
    setSheets((all) => all.map((sh) => (sh.id === id ? { ...sh, ...to } : sh)));

  const put = async (question: string) => {
    if (busy || !question.trim()) return;
    const id = last.id + 1;
    setText("");
    setOpen(id);
    setSheets((all) => [...all, { id, question: question.trim(), answer: null, state: "looking" }]);
    const control = new AbortController();
    request.current = control;
    try {
      const answer = await ask(question, control.signal);
      change(id, { answer, state: "writing" });
    } catch {
      change(id, { state: "stopped" });
    }
  };
  const stop = () => {
    request.current?.abort();
    if (last.state === "writing") change(last.id, { state: "stopped" });
  };
  const tray = useMemo(
    () => ({
      kept,
      toggle: (id: PieceId) =>
        setKept((all) => (all.includes(id) ? all.filter((k) => k !== id) : [...all, id])),
    }),
    [kept],
  );

  return (
    <Tray value={tray}>
      <div className={s.app}>
        <div className={s.main}>
          <header className={s.head}>
            <h1>Ask Osmunda Furniture</h1>
          </header>
          <div className={s.sheets}>
            {sheets.map((sh) => (
              <Sheet
                key={sh.id}
                onGoOn={() => change(sh.id, { state: "writing" })}
                onOpen={() => setOpen(sh.id)}
                onWritten={() => change(sh.id, { state: "done" })}
                open={open === sh.id}
                sheet={sh}
              />
            ))}
          </div>
          <div className={s.asking}>
            {next.length > 0 && (
              <ul className={s.ideas}>
                {next.map((q) => (
                  <li key={q}>
                    <button disabled={busy} onClick={() => put(q)} type="button">
                      {q}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <form
              className={s.field}
              onSubmit={(e) => {
                e.preventDefault();
                put(text);
              }}
            >
              <input
                aria-label="Your question"
                onChange={(e) => setText(e.target.value)}
                placeholder="Ask about a chair, a size, a day"
                type="text"
                value={text}
              />
              {busy ? (
                <button aria-label="Stop" key="stop" onClick={stop} type="button">
                  <Square aria-hidden="true" fill="currentColor" size={16} />
                </button>
              ) : (
                <button aria-label="Ask" disabled={!text.trim()} key="ask" type="submit">
                  <ArrowUp aria-hidden="true" size={22} />
                </button>
              )}
            </form>
            <p>A demo with fixed answers.</p>
          </div>
        </div>
        <Kept kept={kept} onAsk={put} onRemove={tray.toggle} />
      </div>
    </Tray>
  );
}
