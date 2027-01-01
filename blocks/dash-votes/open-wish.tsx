"use client";

import { type FormEvent, useState } from "react";
import s from "./dash-votes.module.css";
import { APP, alike, joined, type State, states, stateWords, type Wish } from "./data";

type Props = {
  wish: Wish;
  wishes: Wish[];
  team: boolean;
  onState: (state: State) => void;
  onAnswer: (text: string) => void;
  onTalk: (text: string) => void;
  onJoin: (from: string) => void;
};

export function OpenWish({ wish, wishes, team, onState, onAnswer, onTalk, onJoin }: Props) {
  const others = wishes.filter((w) => w.id !== wish.id);
  const near = alike(wish.title, others).filter((w) => w.state === wish.state);
  const [joining, setJoining] = useState(false);
  const [other, setOther] = useState("");
  const [answer, setAnswer] = useState(wish.answer);
  const [writing, setWriting] = useState(false);
  const [text, setText] = useState("");
  const from = others.find((w) => w.id === (other || near[0]?.id || others[0]?.id));
  const result = from && joined(wish, from);

  const say = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onTalk(text.trim());
    setText("");
  };

  return (
    <div className={s.open}>
      <h2>{wish.title}</h2>
      <p>
        {wish.more} <span>{wish.by}</span>
      </p>
      {wish.also.length > 0 && <p className={s.also}>Also asked as: {wish.also.join("; ")}</p>}

      {team && (
        <fieldset className={s.states}>
          <legend>What happens with it</legend>
          {states.map((x) => (
            <label key={x}>
              <input
                type="radio"
                name="state"
                checked={wish.state === x}
                onChange={() => onState(x)}
              />
              <span>{x[0].toUpperCase() + x.slice(1)}</span>
            </label>
          ))}
        </fieldset>
      )}

      <section className={s.answer} aria-label={`Answer from ${APP}`}>
        <h3>{APP} says</h3>
        {writing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onAnswer(answer.trim());
              setWriting(false);
            }}
          >
            <textarea
              aria-label="Official answer"
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
            <button type="submit">Save the answer</button>
          </form>
        ) : (
          <>
            <p>{wish.answer || "No answer yet."}</p>
            {team && (
              <button type="button" onClick={() => setWriting(true)}>
                {wish.answer ? "Change the answer" : "Write an answer"}
              </button>
            )}
          </>
        )}
      </section>

      {team && result && from && (
        <section className={s.join} aria-label="Join two wishes">
          {joining ? (
            <>
              <label>
                <span>Join with</span>
                <select value={from.id} onChange={(e) => setOther(e.target.value)}>
                  {[...near, ...others.filter((w) => !near.includes(w))].map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.title}
                    </option>
                  ))}
                </select>
              </label>
              <p>
                {wish.voters.size} and {from.voters.size} people voted. {result.both} of them voted
                for both and count once, so the joined wish has{" "}
                <b>{result.wish.voters.size} votes</b>.
              </p>
              <div>
                <button
                  type="button"
                  className={s.strong}
                  onClick={() => {
                    onJoin(from.id);
                    setJoining(false);
                    setOther("");
                  }}
                >
                  Join them
                </button>
                <button type="button" onClick={() => setJoining(false)}>
                  Keep both
                </button>
              </div>
            </>
          ) : (
            <p>
              {near[0] ? `“${near[0].title}” may mean the same.` : "Is there a second one like it?"}{" "}
              <button type="button" onClick={() => setJoining(true)}>
                {near[0] ? "Join the two" : "Join two wishes"}
              </button>
            </p>
          )}
        </section>
      )}

      <section className={s.talk} aria-label="Talk">
        <ul>
          {wish.talk.map((t) => (
            <li key={t.id}>
              <b>{t.who}</b> {t.text}
            </li>
          ))}
        </ul>
        <form onSubmit={say}>
          <input
            aria-label="Say something about this wish"
            placeholder="Say something"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="submit" disabled={!text.trim()}>
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
