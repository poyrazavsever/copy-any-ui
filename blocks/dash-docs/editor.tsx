"use client";

import { BookOpen, PencilLine, Redo2, Undo2 } from "lucide-react";
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Comments } from "./comments";
import s from "./dash-docs.module.css";
import { type Comment, firstPage, ME } from "./data";
import { Outline } from "./outline";
import {
  blockOf,
  deleteChosen,
  isInside,
  type Kind,
  kindOf,
  mergeAt,
  putCaret,
  rangeIn,
  splitBlock,
  toggleInline,
  turn,
  turnChosen,
  unwrapComment,
  wrapComment,
} from "./rich";
import { found, SlashMenu } from "./slash-menu";
import { type Act, Toolbar } from "./toolbar";
import { useDocument } from "./use-document";

type Bar = { x: number; top: number; bottom: number; on: Act[] };
type Slash = { x: number; y: number; word: string; at: number };
const first = { __html: firstPage };

export function Editor() {
  const page = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const doc = useDocument(page);
  const { change, refresh, remember, travel } = doc;
  const [reading, setReading] = useState(false);
  const [bar, setBar] = useState<Bar | null>(null);
  const [slash, setSlash] = useState<Slash | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const number = useRef(10);

  /** What the caret stands in: the bar over chosen words, the slash menu, the comment. */
  const follow = useCallback(() => {
    const root = page.current;
    const range = root && rangeIn(root);
    if (!root || !range || reading) {
      setBar(null);
      setSlash(null);
      return;
    }
    const box = root.getBoundingClientRect();
    const block = blockOf(root, range.startContainer);
    if (!range.collapsed && range.toString().trim()) {
      const r = range.getBoundingClientRect();
      const kind = block && kindOf(block);
      const on: Act[] = [];
      if (isInside(root, "b")) on.push("bold");
      if (isInside(root, "mark")) on.push("mark");
      if (kind === "heading" || kind === "list") on.push(kind);
      setBar({
        x: r.left + r.width / 2 - box.left,
        top: r.top - box.top,
        bottom: r.bottom - box.top,
        on,
      });
      setSlash(null);
      return;
    }
    setBar(null);
    const word = block?.textContent?.match(/^\/(\p{L}*)$/u)?.[1];
    if (block && word !== undefined && document.activeElement === root)
      setSlash((o) => ({
        x: block.offsetLeft,
        y: block.offsetTop + block.offsetHeight,
        word,
        at: o?.word === word ? o.at : 0,
      }));
    else setSlash(null);
    const node = range.startContainer;
    const e = node instanceof Element ? node : node.parentElement;
    const id = e?.closest<HTMLElement>("[data-c]")?.dataset.c;
    if (id) setActive(id);
  }, [reading]);

  useEffect(() => {
    document.addEventListener("selectionchange", follow);
    return () => document.removeEventListener("selectionchange", follow);
  }, [follow]);

  const settled = doc.comments.filter((c) => c.settled);
  // The words of the comment in hand stand out on the page, those of a settled one no more.
  useEffect(() => {
    for (const e of page.current?.querySelectorAll<HTMLElement>("[data-c]") ?? []) {
      e.toggleAttribute("data-active", e.dataset.c === active && !reading);
      e.toggleAttribute(
        "data-settled",
        settled.some((c) => c.id === e.dataset.c),
      );
    }
  });

  const act = (what: Act) => {
    if (what === "comment") {
      const id = `c${number.current}`;
      let made = false;
      change((root) => {
        made = wrapComment(root, id);
      });
      if (!made) return;
      number.current += 1;
      setActive(id);
      setDraft(id);
      setBar(null);
    } else {
      change((root) => {
        if (what === "bold") toggleInline(root, "b");
        else if (what === "mark") toggleInline(root, "mark");
        else turnChosen(root, what);
      });
      follow();
    }
  };

  const pick = (kind: Kind) => {
    change((root) => {
      const range = rangeIn(root);
      const block = range && blockOf(root, range.startContainer);
      if (!block) return;
      block.textContent = "";
      putCaret(turn(block, kind), 0);
    });
    setSlash(null);
  };

  const keys = (e: KeyboardEvent<HTMLDivElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    const kinds = slash ? found(slash.word) : [];
    if (slash && kinds.length && (key === "arrowdown" || key === "arrowup")) {
      e.preventDefault();
      const step = key === "arrowdown" ? 1 : -1;
      setSlash({ ...slash, at: (slash.at + step + kinds.length) % kinds.length });
    } else if (slash && kinds.length && key === "enter") {
      e.preventDefault();
      pick(kinds[slash.at].kind);
    } else if (slash && key === "escape") {
      setSlash(null);
    } else if (mod && key === "z") {
      e.preventDefault();
      travel(!e.shiftKey);
    } else if (mod && key === "y") {
      e.preventDefault();
      travel(false);
    } else if (mod && key === "b") {
      e.preventDefault();
      act("bold");
    } else if (mod && e.altKey && key === "m") {
      e.preventDefault();
      act("comment");
    } else if (e.altKey && key === "f10") {
      e.preventDefault();
      desk.current?.querySelector<HTMLElement>("[role=toolbar] button")?.focus();
    }
  };

  // Typing inside a block is left to the browser; everything that changes blocks is done here.
  useEffect(() => {
    const root = page.current;
    if (!root) return;
    const before = (e: InputEvent) => {
      const own = (run: () => void) => {
        e.preventDefault();
        change(run);
        follow();
      };
      const back = e.inputType === "deleteContentBackward";
      if (e.inputType === "insertParagraph" || e.inputType === "insertLineBreak")
        own(() => splitBlock(root));
      else if (e.inputType.startsWith("history")) {
        e.preventDefault();
        travel(e.inputType === "historyUndo");
      } else if (e.inputType.startsWith("format") || e.inputType === "insertFromDrop")
        e.preventDefault();
      else if (!back && e.inputType !== "deleteContentForward") {
        remember(true);
        deleteChosen(root);
      } else {
        const range = rangeIn(root);
        const block = range && blockOf(root, range.startContainer);
        if (range && !range.collapsed && block !== blockOf(root, range.endContainer))
          own(() => deleteChosen(root));
        else if (range?.collapsed && block) {
          const probe = document.createRange();
          probe.selectNodeContents(block);
          if (back) probe.setEnd(range.startContainer, range.startOffset);
          else probe.setStart(range.startContainer, range.startOffset);
          if (probe.toString()) remember(true);
          else own(() => mergeAt(root, back));
        } else remember(true);
      }
    };
    root.addEventListener("beforeinput", before);
    return () => root.removeEventListener("beforeinput", before);
  }, [change, follow, remember, travel]);

  const paste = (e: ClipboardEvent) => {
    e.preventDefault();
    const lines = e.clipboardData
      .getData("text/plain")
      .split(/\r?\n/)
      .filter((l) => l.trim());
    change((root) => {
      lines.forEach((line, i) => {
        if (i) splitBlock(root);
        else if (!deleteChosen(root)) rangeIn(root)?.deleteContents();
        const range = rangeIn(root);
        if (!range) return;
        const text = document.createTextNode(line);
        range.insertNode(text);
        range.setStartAfter(text);
        range.collapse(true);
      });
    });
  };

  const tick = (block: number, done: boolean) =>
    change((root) => {
      (root.children[block] as HTMLElement).dataset.done = String(done);
    });

  const write = (id: string, text: string) => {
    const fresh: Comment = { id, by: ME, when: "now", text, replies: [], settled: false };
    doc.comment((all) => [...all, fresh]);
    setDraft(null);
  };
  const answer = (id: string, text: string) => {
    remember();
    doc.comment((all) =>
      all.map((c) => (c.id === id ? { ...c, replies: [...c.replies, { by: ME, text }] } : c)),
    );
    refresh();
  };
  const settle = (id: string, settled: boolean) => {
    remember();
    doc.comment((all) => all.map((c) => (c.id === id ? { ...c, settled } : c)));
    refresh();
    setActive(settled ? null : id);
  };
  const cancel = (id: string) => {
    if (page.current) unwrapComment(page.current, id);
    setDraft(null);
    setActive(null);
    refresh();
  };

  return (
    <div className={s.desk} ref={desk} data-reading={reading}>
      <header className={s.top}>
        <p>Ferry handbook</p>
        <div className={s.tools}>
          {!reading && (
            <>
              <button
                type="button"
                aria-label="Undo"
                disabled={!doc.depth.past}
                onClick={() => travel(true)}
              >
                <Undo2 size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Redo"
                disabled={!doc.depth.future}
                onClick={() => travel(false)}
              >
                <Redo2 size={20} aria-hidden="true" />
              </button>
            </>
          )}
          <button
            type="button"
            className={s.view}
            onClick={() => {
              if (draft) cancel(draft);
              setReading(!reading);
              setActive(null);
            }}
          >
            {reading ? (
              <PencilLine size={18} aria-hidden="true" />
            ) : (
              <BookOpen size={18} aria-hidden="true" />
            )}
            {reading ? "Write" : "Read"}
          </button>
        </div>
      </header>

      <Outline
        headings={doc.seen?.headings ?? []}
        words={doc.seen?.words}
        page={page}
        desk={desk}
      />

      <div className={s.paper}>
        {/* biome-ignore lint/a11y/useSemanticElements: a textarea cannot hold headings and ticks */}
        <div
          ref={page}
          className={s.page}
          contentEditable={!reading}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline
          aria-readonly={reading}
          aria-label="How we open in the morning"
          tabIndex={0}
          spellCheck={false}
          onInput={() => {
            refresh();
            follow();
          }}
          onKeyDown={reading ? undefined : keys}
          onPaste={reading ? undefined : paste}
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own text, see data.ts
          dangerouslySetInnerHTML={first}
        />
        {doc.seen?.checks.map((c) => (
          <input
            key={c.block}
            className={s.tick}
            type="checkbox"
            aria-label={c.text || "Empty line"}
            checked={c.done}
            style={{ top: c.top }}
            onChange={(e) => tick(c.block, e.target.checked)}
          />
        ))}
        {bar && !reading && <Toolbar {...bar} onAct={act} />}
        {slash && !reading && <SlashMenu {...slash} onPick={pick} />}
      </div>

      {!reading && (
        <Comments
          comments={doc.comments}
          anchors={doc.seen?.anchors}
          active={active}
          draft={draft}
          onActive={setActive}
          onWrite={write}
          onCancel={cancel}
          onAnswer={answer}
          onSettle={settle}
        />
      )}
    </div>
  );
}
