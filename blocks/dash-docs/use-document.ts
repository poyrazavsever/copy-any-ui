import { type RefObject, useCallback, useEffect, useRef, useState } from "react";
import { type Comment, firstComments } from "./data";
import { type Caret, caretOf, clean, kindOf, putCaret } from "./rich";

type State = { html: string; comments: Comment[]; caret: Caret | null };
export type Seen = {
  headings: { text: string; top: number }[];
  checks: { block: number; top: number; done: boolean; text: string }[];
  /** For every comment still in the text: its top, and its end counted from the right edge. */
  anchors: Record<string, { top: number; end: number }>;
  words: number;
};

/** Reads headings, ticks, words and the places of the comments from the real text. */
const look = (root: HTMLElement): Seen => {
  const box = root.getBoundingClientRect();
  const blocks = [...root.children] as HTMLElement[];
  const anchors: Seen["anchors"] = {};
  for (const e of root.querySelectorAll<HTMLElement>("[data-c]")) {
    const id = e.dataset.c ?? "";
    const r = e.getClientRects()[0];
    if (r && !anchors[id]) anchors[id] = { top: r.top - box.top, end: r.right - box.right };
  }
  return {
    headings: blocks
      .filter((b) => kindOf(b) === "heading" && b.textContent?.trim())
      .map((b) => ({ text: b.textContent ?? "", top: b.offsetTop })),
    checks: blocks.flatMap((b, block) =>
      kindOf(b) === "check"
        ? [
            {
              block,
              top: b.offsetTop,
              done: b.dataset.done === "true",
              text: b.textContent ?? "",
            },
          ]
        : [],
    ),
    anchors,
    words: blocks.reduce((n, b) => n + (b.textContent?.match(/\S+/g)?.length ?? 0), 0),
  };
};

const snap = (root: HTMLElement, comments: Comment[]): State => ({
  html: root.innerHTML,
  comments,
  caret: caretOf(root),
});

/** The document, its comments and one history for both. */
export function useDocument(page: RefObject<HTMLDivElement | null>) {
  const [comments, setComments] = useState(firstComments);
  const [seen, setSeen] = useState<Seen | null>(null);
  const [depth, setDepth] = useState({ past: 0, future: 0 });
  const now = useRef(comments);
  const past = useRef<State[]>([]);
  const future = useRef<State[]>([]);
  const typed = useRef(0);

  const refresh = useCallback(() => {
    if (page.current) setSeen(look(page.current));
    setDepth({ past: past.current.length, future: future.current.length });
  }, [page]);

  /** Keeps the state before a change. Quick typing counts as one change. */
  const remember = useCallback(
    (typing = false) => {
      if (!page.current) return;
      const time = Date.now();
      if (!typing || time - typed.current > 900) {
        past.current = [...past.current.slice(-99), snap(page.current, now.current)];
        future.current = [];
      }
      typed.current = typing ? time : 0;
    },
    [page],
  );

  const change = useCallback(
    (run: (root: HTMLElement) => void) => {
      if (!page.current) return;
      remember();
      run(page.current);
      clean(page.current);
      refresh();
    },
    [page, remember, refresh],
  );

  const comment = useCallback((next: (all: Comment[]) => Comment[]) => {
    now.current = next(now.current);
    setComments(now.current);
  }, []);

  const travel = useCallback(
    (back: boolean) => {
      const root = page.current;
      const [from, to] = back ? [past, future] : [future, past];
      const target = from.current.pop();
      if (!root || !target) return;
      to.current.push(snap(root, now.current));
      // Only ever our own earlier innerHTML; pasted text comes in as plain text.
      root.innerHTML = target.html;
      now.current = target.comments;
      setComments(target.comments);
      typed.current = 0;
      const block = target.caret && root.children[target.caret.block];
      if (block && target.caret && root.contains(document.activeElement))
        putCaret(block, target.caret.offset);
      refresh();
    },
    [page, refresh],
  );

  useEffect(() => {
    if (!page.current) return;
    const watch = new ResizeObserver(refresh);
    watch.observe(page.current);
    document.fonts.ready.then(refresh);
    return () => watch.disconnect();
  }, [page, refresh]);

  return { comments, comment, seen, depth, remember, change, travel, refresh };
}
