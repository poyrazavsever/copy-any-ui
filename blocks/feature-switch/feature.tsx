"use client";

import { useEffect, useRef, useState } from "react";
import { Calls, headSpot } from "./calls";
import {
  type CallTime,
  caller,
  type Day,
  firstFree,
  people,
  startBusy,
  startCall,
  startWeek,
  type TopicId,
  topics,
} from "./data";
import s from "./feature-switch.module.css";
import { Hours } from "./hours";
import { Notes } from "./notes";
import { Team } from "./team";
import { useCaller } from "./use-caller";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Feature() {
  const [topic, setTopic] = useState<TopicId>("calls");
  const [busy, setBusy] = useState(startBusy);
  /** Who has the caller on the line: an index in `people`, or -1. */
  const [holder, setHolder] = useState(firstFree(startBusy));
  /** While it rings: how many phones have been tried. null when it rests. */
  const [tried, setTried] = useState<number | null>(null);
  const [week, setWeek] = useState<Day[]>(startWeek);
  const [call, setCall] = useState<CallTime>(startCall);
  const [ready, setReady] = useState(false);

  const panel = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const round = useRef(0);
  const dragging = useRef(false);
  const { settle, snap, hop, still } = useCaller(panel, ball);

  const ringing = tried !== null;

  useEffect(() => {
    snap();
    setReady(true);
  }, [snap]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: each of these moves the place of the circle
  useEffect(() => {
    if (ready && !ringing) settle(dragging.current ? 900 : undefined);
  }, [ready, ringing, topic, holder, call, settle]);

  function open(next: TopicId) {
    round.current++;
    setTried(null);
    setTopic(next);
  }

  async function ring(nowBusy: string[]) {
    const mine = ++round.current;
    const answer = firstFree(nowBusy);
    setHolder(answer);
    if (still()) return setTried(null);

    const spot = (i: number, landed: boolean) => () =>
      headSpot(panel.current, air.current, i, landed);
    const lift = (air.current?.clientHeight ?? 200) * 0.42;
    setTried(0);
    if (!(await hop(spot(-1, false), 480, lift * 0.5))) return;
    await wait(160);
    const last = answer < 0 ? people.length - 1 : answer;
    for (let i = 0; i <= last; i++) {
      if (mine !== round.current) return;
      const landed = await hop(spot(i, i === answer), i === 0 ? 300 : 430, i === 0 ? 0 : lift);
      if (!landed || mine !== round.current) return;
      if (i !== answer) setTried(i + 1);
    }
    setTried(null);
  }

  function toggle(id: string) {
    const next = busy.includes(id) ? busy.filter((b) => b !== id) : [...busy, id];
    setBusy(next);
    ring(next);
  }

  const scenes = {
    calls: (
      <Calls
        air={air}
        busy={busy}
        holder={holder}
        onRing={() => ring(busy)}
        onToggle={toggle}
        tried={tried}
      />
    ),
    hours: (
      <Hours
        call={call}
        onCall={setCall}
        onDrag={(on) => {
          dragging.current = on;
        }}
        onWeek={setWeek}
        week={week}
      />
    ),
    team: <Team busy={busy} holder={holder} onPass={setHolder} />,
    notes: <Notes holder={holder} />,
  };

  return (
    <section className={s.section} aria-labelledby="feature-switch-title">
      <div className={s.words}>
        <div className={s.intro}>
          <h2 id="feature-switch-title">Every call finds someone</h2>
          <p>A phone system for firms of three to thirty people, on the phones you already have.</p>
        </div>
        <ul className={s.topics}>
          {topics.map((t) => (
            <li key={t.id} data-on={t.id === topic || undefined}>
              <h3>
                <button
                  aria-controls={`feature-switch-${t.id}`}
                  aria-expanded={t.id === topic}
                  onClick={() => open(t.id)}
                  type="button"
                >
                  {t.name}
                </button>
              </h3>
              <div className={s.fold}>
                <p>{t.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.panel} data-ready={ready || undefined} ref={panel}>
        {topics.map((t) => (
          <section
            aria-label={t.name}
            className={s.scene}
            data-open={t.id === topic || undefined}
            id={`feature-switch-${t.id}`}
            inert={t.id !== topic}
            key={t.id}
          >
            {scenes[t.id]}
          </section>
        ))}
        <span aria-hidden="true" className={s.ball} ref={ball}>
          {caller.initials}
        </span>
      </div>
    </section>
  );
}
