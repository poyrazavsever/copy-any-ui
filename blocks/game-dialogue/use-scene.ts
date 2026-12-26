import { useCallback, useEffect, useRef, useState } from "react";
import type { Who } from "./rig";
import {
  type Beat,
  beats,
  type Choice,
  type EndingId,
  type Fact,
  plain,
  read,
  type Word,
} from "./story";
import type { Theatre } from "./theatre";

export type Speed = "Slow" | "Normal" | "Fast";

export interface Said {
  who: Who;
  text: string;
}

/** Everything a save file needs. */
export interface SceneState {
  beat: string;
  /** The line being spoken now: the player's choice first, then the answer. */
  line: Said;
  /** Set while the player's own line is spoken. */
  reply: string | null;
  facts: Fact[];
  history: Said[];
  ending: EndingId | null;
}

export const firstScene: SceneState = {
  beat: "start",
  line: { who: beats.start.who, text: beats.start.text },
  reply: null,
  facts: [],
  history: [{ who: beats.start.who, text: plain(beats.start.text) }],
  ending: null,
};

const tempo: Record<Speed, number> = { Slow: 1.55, Normal: 1, Fast: 0.5 };

/** How long a word takes to say, with a rest after a comma or a full stop. */
const length = ({ text }: Word) =>
  85 + text.length * 34 + (/[.?!]$/.test(text) ? 330 : /,$/.test(text) ? 170 : 0);

export function useScene(theatre: React.RefObject<Theatre | null>) {
  const [scene, setScene] = useState(firstScene);
  /** Words said so far. The first line is simply there when the page opens. */
  const [said, setSaid] = useState(99);
  const [speed, setSpeed] = useState<Speed>("Normal");
  const [auto, setAuto] = useState(false);
  const [skip, setSkip] = useState(false);
  const [found, setFound] = useState<EndingId[]>([]);
  const [before, setBefore] = useState<SceneState[]>([]);
  const words = read(scene.line.text, scene.line.who);
  const done = said >= words.length;
  const opened = useRef(false);
  const pace = useRef(1);
  const hurry = useRef(false);
  useEffect(() => {
    pace.current = tempo[speed];
    hurry.current = skip;
  }, [speed, skip]);

  const beat: Beat = beats[scene.beat];
  const choosing = done && scene.reply === null && !!beat.choices;

  const go = useCallback((id: string) => {
    const next = beats[id];
    setSaid(0);
    setScene((s) => ({
      ...s,
      beat: id,
      reply: null,
      line: { who: next.who, text: next.text },
      facts: next.learn && !s.facts.includes(next.learn) ? [...s.facts, next.learn] : s.facts,
      history: [...s.history, { who: next.who, text: plain(next.text) }],
    }));
  }, []);

  const choose = (c: Choice) => {
    if (c.needs && !scene.facts.includes(c.needs)) return;
    opened.current = true;
    setBefore((b) => [...b, scene]);
    setSaid(0);
    setScene((s) => ({
      ...s,
      reply: c.to,
      line: { who: "fox", text: c.text },
      history: [...s.history, { who: "fox", text: plain(c.text) }],
    }));
  };

  // Words come one by one, and each brings its gestures with it.
  const { line, reply } = scene;
  useEffect(() => {
    const stage = theatre.current;
    const list = read(line.text, line.who);
    if (!opened.current) {
      stage?.play("heron", "nod");
      return;
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    if (hurry.current || calm) {
      for (const w of list) for (const c of w.cues) stage?.play(c.who, c.play);
      setSaid(list.length);
      return;
    }
    // Whoever was still busy with the line before comes back to rest.
    if (!list.some((w) => w.cues.some((c) => c.who === line.who))) stage?.play(line.who, null);
    stage?.talk(line.who);
    let i = 0;
    const say = () => {
      const word = list[i];
      for (const c of word.cues) stage?.play(c.who, c.play);
      i++;
      setSaid((n) => Math.max(n, i));
      if (i < list.length) timer = window.setTimeout(say, length(word) * pace.current);
      else timer = window.setTimeout(() => stage?.talk(null), length(word) * pace.current * 0.6);
    };
    timer = window.setTimeout(say, 90);
    return () => {
      clearTimeout(timer);
      stage?.talk(null);
    };
  }, [line, theatre]);

  const next = useCallback(() => {
    if (reply) go(reply);
    else if (beat.next) go(beat.next);
    else if (beat.end) {
      const end = beat.end;
      setFound((f) => (f.includes(end) ? f : [...f, end]));
      setScene((s) => ({ ...s, ending: end }));
      setSkip(false);
    }
  }, [reply, beat, go]);

  // The answer to a choice comes by itself. So does every line in auto and skip.
  useEffect(() => {
    if (!done || scene.ending || !opened.current) return;
    if (choosing) {
      setSkip(false);
      return;
    }
    if (!reply && !auto && !skip) return;
    const wait = skip ? 160 : reply ? 650 * pace.current : 1500 * pace.current;
    const t = setTimeout(next, wait);
    return () => clearTimeout(t);
  }, [done, choosing, reply, auto, skip, scene.ending, next]);

  // Each ending has its own way over the river.
  const { ending, beat: at } = scene;
  useEffect(() => {
    const stage = theatre.current;
    if (!stage) return;
    if (at === "proud") stage.move({ patch: 1 });
    if (ending === "swim") {
      stage.move({ foxY: 172, foxX: -150, dawn: 0.45, boat: -90 });
      stage.play("heron", "lift");
      stage.play("fox", "lean");
    } else if (ending) {
      stage.move({ foxX: -236, foxY: 28, heronX: -168, bank: 1000, boat: 150, dawn: 1 });
      stage.play("fox", ending === "mended" ? "show" : "sad");
      stage.play("heron", ending === "mended" ? "lift" : "turn");
    }
  }, [ending, at, theatre]);

  const finish = () => {
    theatre.current?.talk(null);
    setSaid(99);
  };

  const put = (state: SceneState) => {
    const stage = theatre.current;
    stage?.move({
      foxX: 0,
      foxY: 0,
      heronX: 0,
      bank: 0,
      boat: 0,
      dawn: 0,
      patch: 0,
    });
    stage?.play("heron", null);
    stage?.play("fox", null);
    opened.current = false;
    setSkip(false);
    setSaid(99);
    setScene(state);
  };

  return {
    scene,
    words,
    said,
    done,
    choosing,
    choices: (beat.choices ?? []).filter((c) => !c.until || !scene.facts.includes(c.until)),
    speed,
    setSpeed,
    auto,
    setAuto,
    skip,
    startSkip: () => {
      opened.current = true;
      if (!skip) finish();
      setSkip((v) => !v);
    },
    found,
    choose,
    next,
    finish,
    restart: () => {
      setBefore([]);
      put(firstScene);
    },
    undo: before.length
      ? () => {
          setBefore((b) => b.slice(0, -1));
          put(before[before.length - 1]);
        }
      : null,
  };
}
