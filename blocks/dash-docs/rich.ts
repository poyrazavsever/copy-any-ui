/* Everything that changes the document itself. Each direct child of the page is one block. */

export type Kind = "title" | "heading" | "text" | "list" | "check" | "note";
export type Caret = { block: number; offset: number };

const INLINE = "b, mark, span[data-c]";

export const kindOf = (block: Element): Kind =>
  block.tagName === "H1"
    ? "title"
    : block.tagName === "H2"
      ? "heading"
      : ((block as HTMLElement).dataset.kind as Kind | undefined) || "text";

export const blockOf = (root: Element, node: Node | null): HTMLElement | null => {
  let n = node;
  while (n && n.parentNode !== root) n = n.parentNode;
  return n instanceof HTMLElement ? n : null;
};

/** The selection, if it lies inside the page. */
export const rangeIn = (root: Element): Range | null => {
  const sel = getSelection();
  if (!sel?.rangeCount) return null;
  const range = sel.getRangeAt(0);
  return root.contains(range.startContainer) && root.contains(range.endContainer) ? range : null;
};

const select = (range: Range) => {
  const sel = getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
};

const offsetIn = (block: Element, node: Node, offset: number) => {
  const r = document.createRange();
  r.setStart(block, 0);
  r.setEnd(node, offset);
  return r.toString().length;
};

export const caretOf = (root: Element): Caret | null => {
  const range = rangeIn(root);
  const block = range && blockOf(root, range.startContainer);
  if (!range || !block) return null;
  return {
    block: [...root.children].indexOf(block),
    offset: offsetIn(block, range.startContainer, range.startOffset),
  };
};

export const putCaret = (block: Element, offset: number) => {
  const range = document.createRange();
  const walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  let left = offset;
  range.selectNodeContents(block);
  range.collapse(offset <= 0);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const size = n.nodeValue?.length ?? 0;
    if (left <= size) {
      range.setStart(n, left);
      range.collapse(true);
      break;
    }
    left -= size;
  }
  select(range);
};

const tidy = (block: Element) => {
  for (const e of block.querySelectorAll(INLINE)) if (!e.textContent) e.remove();
  for (const e of block.querySelectorAll("br")) if (block.textContent) e.remove();
  block.normalize();
  if (!block.textContent && !block.querySelector("br")) block.append(document.createElement("br"));
};

/** Turns a block into another kind. The title stays a title. */
export const turn = (block: HTMLElement, kind: Kind) => {
  if (kindOf(block) === "title" || kindOf(block) === kind) return block;
  const next = document.createElement(kind === "heading" ? "h2" : "p");
  if (kind !== "heading" && kind !== "text") next.dataset.kind = kind;
  if (kind === "check") next.dataset.done = "false";
  next.append(...block.childNodes);
  block.replaceWith(next);
  return next;
};

const blocksIn = (root: Element, range: Range) => {
  const all = [...root.children] as HTMLElement[];
  const a = blockOf(root, range.startContainer);
  const b = blockOf(root, range.endContainer);
  return a && b ? all.slice(all.indexOf(a), all.indexOf(b) + 1) : [];
};

/** All chosen blocks become `kind`, or plain text again if they already are. */
export const turnChosen = (root: Element, kind: Kind) => {
  const range = rangeIn(root);
  if (!range) return;
  const { startContainer, startOffset, endContainer, endOffset } = range;
  const blocks = blocksIn(root, range).filter((b) => kindOf(b) !== "title");
  const back = blocks.every((b) => kindOf(b) === kind);
  const made = blocks.map((b) => turn(b, back ? "text" : kind));
  if (!made.length) return;
  const again = document.createRange();
  // Text nodes move along, so the old ends still hold, except when a whole block was the end.
  again.selectNodeContents(made[0]);
  if (root.contains(startContainer)) again.setStart(startContainer, startOffset);
  const last = made[made.length - 1];
  again.setEnd(last, last.childNodes.length);
  if (root.contains(endContainer)) again.setEnd(endContainer, endOffset);
  select(again);
};

/** The chosen text as whole text nodes; nodes at the edges are cut. */
const textIn = (root: Element, range: Range): Text[] => {
  const found: Text[] = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null)
    if (range.intersectsNode(n)) found.push(n);
  const { startContainer, startOffset, endContainer, endOffset } = range;
  return found.flatMap((n) => {
    let node = n;
    const to = n === endContainer ? endOffset : n.length;
    const from = n === startContainer ? startOffset : 0;
    if (to <= from) return [];
    if (to < n.length) n.splitText(to);
    if (from > 0) node = n.splitText(from);
    return [node];
  });
};

/** Takes one text node out of the element around it and leaves the rest inside. */
const lift = (node: Text, around: Element) => {
  const before = document.createRange();
  before.setStartBefore(around);
  before.setEndBefore(node);
  const head = before.extractContents();
  around.before(head);
  const after = document.createRange();
  after.setStartAfter(node);
  after.setEndAfter(around);
  around.after(after.extractContents());
  around.replaceWith(...around.childNodes);
};

const wrap = (node: Text, tag: string, id?: string) => {
  const e = document.createElement(tag);
  if (id) e.dataset.c = id;
  node.replaceWith(e);
  e.append(node);
};

const around = (node: Text, selector: string) => node.parentElement?.closest(selector) ?? null;

export const isInside = (root: Element, selector: string) => {
  const range = rangeIn(root);
  if (!range) return false;
  const n = range.startContainer;
  // At the end of one text node the chosen words begin in the next.
  const start =
    n instanceof Text && range.startOffset === n.length && !range.collapsed
      ? (n.parentElement?.closest(INLINE)?.nextSibling ?? n.nextSibling ?? n)
      : n;
  const e = start instanceof Element ? start : start.parentElement;
  return Boolean(e?.closest(selector));
};

const chooseNodes = (root: Element, nodes: Text[]) => {
  const a = nodes[0];
  const b = nodes[nodes.length - 1];
  if (!a || !b) return;
  const range = document.createRange();
  range.setStart(a, 0);
  range.setEnd(b, b.length);
  for (const block of blocksIn(root, range))
    for (const e of block.querySelectorAll(INLINE)) if (!e.textContent) e.remove();
  select(range);
};

/** Bold or marker on the chosen words, or off when all of them have it. */
export const toggleInline = (root: Element, tag: "b" | "mark") => {
  const range = rangeIn(root);
  if (!range || range.collapsed) return;
  const nodes = textIn(root, range);
  const off = nodes.every((n) => around(n, tag));
  for (const n of nodes) {
    const has = around(n, tag);
    if (off && has) lift(n, has);
    else if (!off && !has) wrap(n, tag);
  }
  chooseNodes(root, nodes);
};

export const wrapComment = (root: Element, id: string) => {
  const range = rangeIn(root);
  if (!range || range.collapsed) return false;
  const nodes = textIn(root, range).filter((n) => !around(n, "[data-c]"));
  for (const n of nodes) wrap(n, "span", id);
  if (nodes.length) getSelection()?.collapseToEnd();
  return nodes.length > 0;
};

export const unwrapComment = (root: Element, id: string) => {
  for (const e of root.querySelectorAll(`[data-c="${id}"]`)) e.replaceWith(...e.childNodes);
  root.normalize();
};

const join = (first: HTMLElement, second: HTMLElement) => {
  const at = first.textContent?.length ?? 0;
  first.append(...second.childNodes);
  second.remove();
  tidy(first);
  putCaret(first, at);
};

/** Deletes the chosen text. True when it reached over several blocks. */
export const deleteChosen = (root: Element) => {
  const range = rangeIn(root);
  if (!range || range.collapsed) return false;
  const blocks = blocksIn(root, range);
  if (blocks.length < 2) return false;
  range.deleteContents();
  for (const b of blocks.slice(1, -1)) b.remove();
  join(blocks[0], blocks[blocks.length - 1]);
  return true;
};

/** Enter: the rest of the block goes into a new one. An empty list line ends the list. */
export const splitBlock = (root: Element) => {
  if (!deleteChosen(root)) rangeIn(root)?.deleteContents();
  const range = rangeIn(root);
  const block = range && blockOf(root, range.startContainer);
  if (!range || !block) return;
  const kind = kindOf(block);
  if (!block.textContent && kind !== "text" && kind !== "title") {
    putCaret(turn(block, "text"), 0);
    return;
  }
  range.setEnd(block, block.childNodes.length);
  const rest = range.extractContents();
  const next = document.createElement("p");
  if (kind === "list" || kind === "check") next.dataset.kind = kind;
  if (kind === "check") next.dataset.done = "false";
  next.append(rest);
  block.after(next);
  tidy(block);
  tidy(next);
  putCaret(next, 0);
};

/** Backspace at the start or Delete at the end of a block. False: nothing special to do. */
export const mergeAt = (root: Element, back: boolean) => {
  const range = rangeIn(root);
  const block = range && blockOf(root, range.startContainer);
  if (!range?.collapsed || !block) return false;
  const at = offsetIn(block, range.startContainer, range.startOffset);
  if (at !== (back ? 0 : (block.textContent?.length ?? 0))) return false;
  if (back && kindOf(block) !== "text" && kindOf(block) !== "title") {
    putCaret(turn(block, "text"), 0);
    return true;
  }
  const other = (back ? block.previousElementSibling : block.nextElementSibling) as HTMLElement;
  if (other && back) join(other, block);
  else if (other) join(block, other);
  return true;
};

export const clean = (root: Element) => {
  for (const b of root.children) tidy(b);
};
