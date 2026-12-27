"use client";

import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Lightbulb,
  RotateCcw,
  Undo2,
} from "lucide-react";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Cat } from "./cat";
import s from "./game-ladder.module.css";
import {
  type Change,
  change,
  hint,
  judge,
  now,
  puzzles,
  report,
  room,
  type State,
  solved,
  start,
  steps,
} from "./rules";
import { Rung, type RungHandle } from "./rung";

const STORE = "one-letter-at-a-time";
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const nth = ["first", "second", "third", "fourth"];
const big = (word: string) => word.toUpperCase();
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The place where a word differs from the one below it. */
function turnedAt(rungs: string[], n: number) {
  if (!n) return undefined;
  const place = [...rungs[n]].findIndex((letter, i) => letter !== rungs[n - 1][i]);
  return { place, was: rungs[n - 1][place] };
}

function verdict(state: State) {
  const n = steps(state);
  const { par } = puzzles[state.puzzle];
  const help = state.hints ? ` With ${state.hints} ${state.hints === 1 ? "hint" : "hints"}.` : "";
  if (n === par) return `${n} steps, and there is no shorter way.${help}`;
  return `${n} steps. It can be done in ${par}.${help}`;
}

export function Game() {
  /* The whole game is in `state`; everything on the screen follows from it. */
  const [state, setState] = useState<State>(() => start(0));
  const [place, setPlace] = useState(0);
  const [wrong, setWrong] = useState<Change | null>(null);
  const [tip, setTip] = useState<(Change & { open: boolean }) | null>(null);
  const [note, setNote] = useState("Pick a letter on the loose rung, then type a new one.");
  const [best, setBest] = useState<Record<number, number>>({});
  const [copied, setCopied] = useState(false);
  const [jumped, setJumped] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const loose = useRef<RungHandle>(null);
  const next = useRef<HTMLButtonElement>(null);
  const hadFocus = useRef(false);
  const timer = useRef(0);

  const { from, to, par } = puzzles[state.puzzle];
  const word = now(state);
  const done = solved(state);
  const full = !done && room(state) === 0;
  const top = Math.max(par, steps(state) + (done || full ? 0 : 1)) + 1;
  const rows = top + 1;
  /* Empty rungs between the loose one and the word at the top. */
  const free = Math.max(0, top - steps(state) - (done || full ? 1 : 2));
  const spare = useMemo(
    () => Array.from({ length: top }, (_, n) => n).filter((n) => n > steps(state)),
    [top, state],
  );

  useEffect(() => {
    try {
      setBest(JSON.parse(localStorage.getItem(STORE) ?? "{}"));
    } catch {}
    return () => clearTimeout(timer.current);
  }, []);

  const go = useCallback((to: State, say: string, jump = false) => {
    clearTimeout(timer.current);
    hadFocus.current = !!root.current?.querySelector("[data-place]:focus");
    setState(to);
    setWrong(null);
    setTip(null);
    setCopied(false);
    setJumped(jump);
    setNote(say);
  }, []);

  /* The tiles of the loose rung are new after every step, so the focus moves up with them. */
  useBefore(() => {
    if (!hadFocus.current) return;
    hadFocus.current = false;
    if (done) next.current?.focus({ preventScroll: true });
    else
      root.current
        ?.querySelector<HTMLElement>(`[data-place="${place}"]`)
        ?.focus({ preventScroll: true });
  }, [state]);

  const put = (letter: string) => {
    if (done) return;
    if (full) {
      loose.current?.sag();
      setNote("The ladder has no rungs left. Undo a few.");
      return;
    }
    const move = { place, letter };
    const answer = judge(state, move);
    const made = big(change(word, move));
    if (answer === "ok") {
      const to = { ...state, rungs: [...state.rungs, change(word, move)] };
      if (!solved(to)) {
        go(to, room(to) ? `${made}. Next rung.` : `${made}, and the ladder ends here. Undo a few.`);
        return;
      }
      go(to, verdict(to));
      if (!best[to.puzzle] || steps(to) < best[to.puzzle]) {
        const all = { ...best, [to.puzzle]: steps(to) };
        setBest(all);
        try {
          localStorage.setItem(STORE, JSON.stringify(all));
        } catch {}
      }
      return;
    }
    if (answer === "same") {
      setNote(`That is a ${big(letter)} already.`);
      return;
    }
    setNote(
      answer === "used"
        ? `You have stood on ${made} before.`
        : `${made} is not in our list of words.`,
    );
    loose.current?.sag();
    setWrong(null);
    clearTimeout(timer.current);
    requestAnimationFrame(() => setWrong(move));
    timer.current = window.setTimeout(() => setWrong(null), 950);
  };

  const undo = () => {
    if (!steps(state)) return;
    const rungs = state.rungs.slice(0, -1);
    go({ ...state, rungs }, `Back on ${big(rungs[rungs.length - 1])}.`);
  };

  const help = () => {
    if (done) return;
    if (tip) {
      setNote(`Put ${"aefhilmnorsx".includes(tip.letter) ? "an" : "a"} ${big(tip.letter)} there.`);
      setTip({ ...tip, open: true });
      setPlace(tip.place);
      return;
    }
    const found = hint(state);
    if (!found) {
      setNote("No way up from here. Undo a rung.");
      return;
    }
    setState({ ...state, hints: state.hints + 1 });
    setTip({ ...found, open: false });
    setPlace(found.place);
    setNote(`Change the ${nth[found.place]} letter.`);
  };

  const open = (n: number) => {
    const puzzle = (n + puzzles.length) % puzzles.length;
    setPlace(0);
    const p = puzzles[puzzle];
    go(start(puzzle), `${big(p.from)} to ${big(p.to)}. The shortest way is ${p.par} steps.`, true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report(state));
      setCopied(true);
    } catch {
      setNote("Your browser does not let us copy. Select the text instead.");
    }
  };

  const press = useRef<(event: KeyboardEvent) => void>(() => {});
  press.current = (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    const at = event.target as HTMLElement;
    if (at !== document.body && !root.current?.contains(at)) return;
    const key = event.key.toLowerCase();
    if (/^[a-z]$/.test(key)) put(key);
    else if (/^[1-4]$/.test(key)) setPlace(Number(key) - 1);
    else if (key === "backspace") undo();
    else if (key === "arrowleft" || key === "arrowright") {
      const to = (place + (key === "arrowleft" ? 3 : 1)) % 4;
      setPlace(to);
      if (at.dataset.place)
        root.current?.querySelector<HTMLElement>(`[data-place="${to}"]`)?.focus();
    } else return;
    event.preventDefault();
  };
  useEffect(() => {
    const listen = (event: KeyboardEvent) => press.current(event);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  const lit = [...to].map((letter, i) => word[i] === letter);

  return (
    <div className={s.layout} ref={root}>
      <header className={s.head}>
        <h1>One letter at a time</h1>
        <p className={s.lead}>
          Climb from <strong>{big(from)}</strong> to <strong>{big(to)}</strong>. Change one letter
          on each rung, and every rung has to be a real word.
        </p>
        <nav className={s.pager} aria-label="Ladders">
          <button type="button" onClick={() => open(state.puzzle - 1)} aria-label="Previous ladder">
            <ChevronLeft aria-hidden />
          </button>
          <p>
            Ladder {state.puzzle + 1} of {puzzles.length}
            {best[state.puzzle] && <span>, your best is {best[state.puzzle]}</span>}
          </p>
          <button type="button" onClick={() => open(state.puzzle + 1)} aria-label="Next ladder">
            <ChevronRight aria-hidden />
          </button>
        </nav>
      </header>

      <div className={s.stage}>
        <div
          key={state.puzzle}
          className={s.ladder}
          data-done={done}
          style={{ "--rows": rows, "--spare": free } as CSSProperties}
        >
          <span className={s.rail} />
          <span className={s.rail} data-side="right" />
          {state.rungs.map((rung, n) => (
            <Rung
              key={rung}
              kind="set"
              row={top - n}
              word={rung}
              turned={turnedAt(state.rungs, n)}
            />
          ))}
          {spare.map((n) =>
            n === steps(state) + 1 && !done ? (
              <Rung
                key={`loose-${n}`}
                kind="loose"
                row={top - n}
                word={word}
                picked={place}
                wrong={wrong}
                onPick={setPlace}
                handle={loose}
              />
            ) : (
              <Rung key={`spare-${n}`} kind="empty" row={top - n} word="" />
            ),
          )}
          <Rung kind="goal" row={0} word={to} lit={lit} />
          <Cat
            row={done ? 0 : top - steps(state)}
            step={steps(state)}
            happy={done}
            still={jumped}
          />
        </div>
        <p className={s.hidden}>
          {`Your ladder so far, from the ground up: ${state.rungs.map(big).join(", ")}. The word at the top is ${big(to)}.`}
        </p>
      </div>

      <div className={s.panel}>
        <p className={s.note} role="status">
          {note}
        </p>
        {done ? (
          <div className={s.result}>
            <pre>{report(state)}</pre>
            <div className={s.tools}>
              <button type="button" data-main onClick={() => open(state.puzzle + 1)} ref={next}>
                Next ladder
                <ArrowRight aria-hidden />
              </button>
              <button type="button" onClick={copy}>
                <Copy aria-hidden />
                {copied ? "Copied" : "Copy result"}
              </button>
              <button type="button" onClick={() => open(state.puzzle)} aria-label="Climb again">
                <RotateCcw aria-hidden />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* biome-ignore lint/a11y/useSemanticElements: a group of keys is not a set of form fields */}
            <div className={s.keys} role="group" aria-label="Letters">
              {KEYS.map((line) => (
                <div key={line}>
                  {[...line].map((letter) => (
                    <button
                      type="button"
                      key={letter}
                      onClick={() => put(letter)}
                      data-tip={tip?.open && tip.letter === letter}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <div className={s.tools}>
              <button type="button" onClick={help}>
                <Lightbulb aria-hidden />
                Hint
              </button>
              <button type="button" onClick={undo} disabled={!steps(state)}>
                <Undo2 aria-hidden />
                Undo
              </button>
              <button
                type="button"
                onClick={() => open(state.puzzle)}
                disabled={!steps(state)}
                aria-label="Start again"
              >
                <RotateCcw aria-hidden />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
