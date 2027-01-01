"use client";

import { Undo2 } from "lucide-react";
import { useRef, useState } from "react";
import { Bars } from "./bars";
import s from "./dash-gradebook.module.css";
import {
  AVERAGE,
  type Book,
  classAverage,
  firstBook,
  type Mark,
  pupils,
  reasons,
  show,
  works,
} from "./data";
import { Card } from "./pupil";
import { Table } from "./table";

export function Gradebook() {
  const [past, setPast] = useState<Book[]>([]);
  const [book, setBook] = useState<Book>(firstBook);
  const [at, setAt] = useState(2);
  const [sorted, setSorted] = useState(true);
  const [chosen, setChosen] = useState("emre");
  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(pupils.map((p) => [p.id, p.note])),
  );
  const [said, setSaid] = useState("");
  const card = useRef<HTMLDivElement>(null);

  const pupil = pupils.find((p) => p.id === chosen) ?? pupils[0];
  const word = pupils.filter((p) => reasons(book.marks[p.id], book.weights).length > 0).length;
  const name = at === AVERAGE ? "Average" : works[at].name;

  const change = (next: Book, text: string) => {
    setPast((all) => [...all, book]);
    setBook(next);
    setSaid(text);
  };
  const mark = (id: string, col: number, m: Mark) => {
    const marks = book.marks[id].map((old, i) => (i === col ? m : old));
    const who = pupils.find((p) => p.id === id)?.name;
    change(
      { ...book, marks: { ...book.marks, [id]: marks } },
      `${who}, ${works[col].name}: ${m === null ? "cleared" : m === "excused" ? "excused" : show(m)}`,
    );
    setAt((now) => (now === AVERAGE ? now : col));
  };
  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    setBook(last);
    setPast((all) => all.slice(0, -1));
    setSaid("Undone");
  };
  const open = (id: string) => {
    setChosen(id);
    if (!matchMedia("(max-width: 1000px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className={s.page}>
      <header className={s.top}>
        <h1>English, 7b</h1>
        <p>
          <i aria-hidden="true" />
          {word} {word === 1 ? "pupil needs" : "pupils need"} a word
        </p>
        <p role="status" className={s.said}>
          {said}
        </p>
        <button type="button" className={s.undo} disabled={!past.length} onClick={undo}>
          <Undo2 aria-hidden="true" />
          Undo
        </button>
      </header>

      <section className={s.class} aria-label="Class">
        <div className={s.head}>
          <h2>
            {name} <span>{classAverage(book, at) ?? "–"} on average</span>
          </h2>
          <fieldset>
            <legend className={s.hidden}>Order of the bars</legend>
            <button type="button" aria-pressed={sorted} onClick={() => setSorted(true)}>
              By mark
            </button>
            <button type="button" aria-pressed={!sorted} onClick={() => setSorted(false)}>
              By name
            </button>
          </fieldset>
        </div>
        <Bars book={book} at={at} sorted={sorted} chosen={chosen} onPick={open} />
      </section>

      <div className={s.desk}>
        <Table
          book={book}
          at={at}
          chosen={chosen}
          onColumn={setAt}
          onPupil={setChosen}
          onOpen={open}
          onMark={mark}
          onWeight={(col, w) =>
            change(
              { ...book, weights: book.weights.map((old, i) => (i === col ? w : old)) },
              `${works[col].name} counts ${w} times`,
            )
          }
          onWrong={setSaid}
          onUndo={undo}
        />
        <div className={s.side} ref={card}>
          <Card
            pupil={pupil}
            book={book}
            note={notes[chosen]}
            onNote={(text) => setNotes((all) => ({ ...all, [chosen]: text }))}
            onExcuse={(col) => mark(chosen, col, "excused")}
          />
        </div>
      </div>
    </div>
  );
}
