"use client";

import { ArrowRight, Search } from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type Command, commands, search } from "./commands";
import s from "./search-overlay.module.css";

const GLIDE = { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

function Marked({ text, query }: { text: string; query: string }) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  );
}

const Keys = ({ keys }: { keys: string }) => (
  <span className={s.keys} aria-hidden="true">
    <kbd>{keys[0]}</kbd>
    <ArrowRight size={14} strokeWidth={1.75} />
    <kbd>{keys[1]}</kbd>
  </span>
);

export function Palette({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(true);
  const [text, setText] = useState("New");
  const [active, setActive] = useState(0);
  const [mod, setMod] = useState("Ctrl");
  const [done, setDone] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const ghosts = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  // Where every row was, and the row itself, just before the last keystroke changed the list.
  const before = useRef(new Map<string, { top: number; node: HTMLElement }>());

  const query = text.trim();
  const { heading, found, common } = useMemo(() => search(text), [text]);
  const options = [...found, ...common];
  const order = `${heading}|${options.map(({ id }) => id).join()}|${found.length}`;

  const rows = () =>
    list.current ? [...list.current.querySelectorAll<HTMLElement>("[data-row]")] : [];

  const type = (value: string) => {
    const origin = list.current?.getBoundingClientRect().top ?? 0;
    before.current = new Map(
      rows().map((node) => [
        node.dataset.row ?? "",
        { top: node.getBoundingClientRect().top - origin, node },
      ]),
    );
    setText(value);
    setActive(0);
    scroller.current?.scrollTo({ top: 0 });
  };

  // FLIP: rows start from where they were on screen, even mid-glide, and travel to their new place.
  // biome-ignore lint/correctness/useExhaustiveDependencies: must run whenever the order changes
  useLayoutEffect(() => {
    const box = list.current;
    if (!box || !scroller.current) return;
    scroller.current.style.height = `${box.offsetHeight}px`;
    const old = before.current;
    if (!old.size) return;
    before.current = new Map();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    for (const node of rows()) {
      for (const animation of node.getAnimations()) animation.cancel();
      const was = old.get(node.dataset.row ?? "");
      old.delete(node.dataset.row ?? "");
      if (was) {
        const move = was.top - node.offsetTop;
        if (Math.abs(move) > 0.5)
          node.animate([{ transform: `translateY(${move}px)` }, { transform: "none" }], GLIDE);
      } else {
        node.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "none" },
          ],
          { ...GLIDE, delay: 70, fill: "backwards" },
        );
      }
    }
    // React has let go of the rows that left: fade them out where they stood.
    for (const { top, node } of old.values()) {
      for (const animation of node.getAnimations()) animation.cancel();
      node.removeAttribute("id");
      node.style.top = `${top}px`;
      ghosts.current?.append(node);
      node
        .animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 100,
          easing: "ease-out",
          fill: "forwards",
        })
        .finished.then(
          () => node.remove(),
          () => node.remove(),
        );
    }
  }, [order]);

  // The highlight glides to the active row; the row is kept in view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: also follows a new order
  useLayoutEffect(() => {
    const row = rows().filter((node) => node.role === "option")[active];
    if (!row || !pill.current || !scroller.current) return;
    pill.current.style.transform = `translateY(${row.offsetTop}px)`;
    pill.current.style.height = `${row.offsetHeight}px`;
    const box = scroller.current;
    const limit = Number.parseFloat(getComputedStyle(box).maxHeight) || Number.POSITIVE_INFINITY;
    const view = Math.min(list.current?.offsetHeight ?? 0, limit);
    const foot = row.offsetTop + row.offsetHeight + 12;
    if (row.offsetTop < box.scrollTop + 48) box.scrollTop = active ? row.offsetTop - 48 : 0;
    else if (foot > box.scrollTop + view) box.scrollTop = foot - view;
  }, [active, order]);

  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.userAgent)) setMod("⌘");
  }, []);

  useEffect(() => {
    // Runs after the commit, when the side that takes focus is no longer inert.
    if (open) input.current?.focus({ preventScroll: true });
    else opener.current?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(""), 2600);
    return () => clearTimeout(timer);
  }, [done]);

  const close = () => setOpen(false);

  const show = () => {
    setDone("");
    setOpen(true);
  };

  const run = (command?: Command) => {
    if (!command) return;
    close();
    setDone(command.title);
  };

  useEffect(() => {
    let first = "";
    let timer = 0;
    const onKey = (event: globalThis.KeyboardEvent) => {
      const key = event.key.toUpperCase();
      if ((event.metaKey || event.ctrlKey) && key === "K") {
        event.preventDefault();
        setDone("");
        setOpen(true);
        input.current?.focus({ preventScroll: true });
        input.current?.select();
        return;
      }
      if (open && event.key === "Escape") setOpen(false);
      if (open || event.metaKey || event.ctrlKey || event.altKey || key.length > 1) return;
      const hit = commands.find(({ keys }) => keys === first + key);
      clearTimeout(timer);
      first = hit ? "" : key;
      if (hit) setDone(hit.title);
      timer = window.setTimeout(() => {
        first = "";
      }, 900);
    };
    addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    const last = options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: active === last ? 0 : active + 1,
      ArrowUp: active === 0 ? last : active - 1,
      PageDown: last,
      PageUp: 0,
    };
    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key]);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(options[active]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const option = (command: Command, index: number, query: string) => (
    // biome-ignore lint/a11y/useKeyWithClickEvents: keys are handled by the combobox input
    // biome-ignore lint/a11y/useFocusableInteractive: focus stays in the input, see aria-activedescendant
    <div
      key={command.id}
      data-row={command.id}
      id={`command-${command.id}`}
      role="option"
      aria-selected={index === active}
      className={s.option}
      onClick={() => run(command)}
      onPointerMove={() => index !== active && setActive(index)}
    >
      <span className={s.icon}>
        <command.icon size={21} strokeWidth={1.6} aria-hidden="true" />
      </span>
      <span className={s.text}>
        <strong>
          <Marked text={command.title} query={query} />
        </strong>
        <span>
          <Marked text={command.note} query={query} />
        </span>
      </span>
      <Keys keys={command.keys} />
    </div>
  );

  return (
    <div className={s.stage} data-open={open}>
      <div className={s.page} inert={open}>
        <header className={s.top}>
          <h2>Season overview</h2>
          <button
            ref={opener}
            type="button"
            className={s.opener}
            onClick={show}
            aria-haspopup="dialog"
          >
            <Search size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Search or run a command</span>
            <kbd>{mod} K</kbd>
          </button>
        </header>
        {children}
      </div>

      <div className={s.dim} onPointerDown={close} />

      <div
        className={s.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Command search"
        inert={!open}
      >
        <div className={s.field}>
          <Search size={22} strokeWidth={1.6} aria-hidden="true" />
          <input
            ref={input}
            value={text}
            onChange={(event) => type(event.target.value)}
            onKeyDown={onKeyDown}
            role="combobox"
            aria-label="Search commands"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="command-list"
            aria-activedescendant={options[active] ? `command-${options[active].id}` : undefined}
            placeholder="What do you need?"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
          />
          <button type="button" className={s.esc} onClick={close} aria-label="Close search">
            <kbd>Esc</kbd>
          </button>
        </div>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: only keeps focus in the input */}
        <div ref={scroller} className={s.scroller} onMouseDown={(event) => event.preventDefault()}>
          <div ref={ghosts} className={s.ghosts} aria-hidden="true" />
          <div ref={list} id="command-list" role="listbox" aria-label="Commands" className={s.list}>
            <div ref={pill} className={s.pill} role="presentation" />
            <div data-row="h-found" role="presentation" className={s.heading}>
              {heading}
            </div>
            {options.slice(0, found.length).map((command, i) => option(command, i, query))}
            {common.length > 0 && (
              <div data-row="h-common" role="presentation" className={s.heading} data-rule>
                Common actions
              </div>
            )}
            {common.map((command, i) => option(command, found.length + i, ""))}
          </div>
        </div>
      </div>

      <output className={s.toast} data-shown={done !== ""}>
        {done && `Opened: ${done}`}
      </output>
    </div>
  );
}
