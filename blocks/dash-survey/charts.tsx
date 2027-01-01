import type { CSSProperties } from "react";
import s from "./dash-survey.module.css";
import { type Group, people, percent, type Question } from "./data";
import { guests } from "./guests";
import { useRun } from "./use-run";

type Props = {
  question: Question;
  groups: Group[];
  picked?: number;
  onPick: (answer: number) => void;
};
const vars = (v: Record<string, string | number>) => v as CSSProperties;
const dim = (picked: number | undefined, i: number) => picked !== undefined && picked !== i;

/** All counts of all groups run together; this cuts them up again. */
const useGroups = (groups: Group[]) => {
  const flat = useRun(groups.flatMap((g) => [...g.counts, g.size]));
  const wide = groups[0].counts.length + 1;
  return groups.map((g, i) => {
    const part = flat.slice(i * wide, (i + 1) * wide);
    return { name: g.name, counts: part.slice(0, -1), size: part[part.length - 1] };
  });
};

/** The answers as buttons under a picture, with a dot of their colour and the real count. */
function Answers({ question, groups, picked, onPick }: Props) {
  return (
    <ul className={s.answers}>
      {question.answers.map((a, i) => (
        <li key={a} data-answer={i}>
          <button
            type="button"
            aria-pressed={picked === i}
            data-dim={dim(picked, i)}
            onClick={() => onPick(i)}
          >
            <i aria-hidden="true" />
            {a}{" "}
            <b>
              {groups.length > 1
                ? groups.map((g) => `${percent(g.counts[i], g.size)}%`).join(" / ")
                : groups[0].counts[i]}
            </b>
          </button>
        </li>
      ))}
    </ul>
  );
}

const dots = Array.from({ length: 100 }, (_, i) => i);

/** A hundred dots: each is one guest in a hundred. */
export function Dots(props: Props) {
  const { groups, picked, onPick } = props;
  const now = useGroups(groups);
  return (
    <div className={s.back}>
      {now.map((g) => {
        const yes = g.size > 0 ? Math.round((g.counts[0] / g.size) * 100) : 0;
        return (
          <div key={g.name} className={s.hundred}>
            {groups.length > 1 && <h3>{g.name}</h3>}
            <div className={s.dots} aria-hidden="true">
              {dots.map((i) => (
                // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: the two buttons below do the same
                <i
                  key={i}
                  data-yes={i < yes}
                  data-none={g.size < 0.5}
                  data-dim={dim(picked, i < yes ? 0 : 1)}
                  onClick={() => onPick(i < yes ? 0 : 1)}
                />
              ))}
            </div>
          </div>
        );
      })}
      <Answers {...props} />
    </div>
  );
}

/** One divided bar from no to yes. The middle answer always stands on the middle line. */
export function Steps(props: Props) {
  const { groups, picked, onPick } = props;
  const now = useGroups(groups);
  const shares = now.map((g) => g.counts.map((c) => (g.size > 0 ? c / g.size : 0)));
  const reach = Math.max(
    0.5,
    ...shares.flatMap(([a, b, c, d, e]) => [a + b + c / 2, c / 2 + d + e]),
  );
  const unit = 50 / reach;
  return (
    <div className={s.steps}>
      {shares.map((share, k) => {
        let at = 50 - (share[0] + share[1] + share[2] / 2) * unit;
        return (
          <div key={now[k].name} className={s.step} aria-hidden="true">
            {groups.length > 1 && <h3>{now[k].name}</h3>}
            <div className={s.track}>
              {share.map((x, i) => {
                const left = at;
                const wide = x * unit;
                at += wide;
                return (
                  // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: the buttons below do the same
                  <span
                    key={props.question.answers[i]}
                    data-answer={i}
                    data-dim={dim(picked, i)}
                    style={{ left: `${left}%`, width: `${wide}%` }}
                    onClick={() => onPick(i)}
                  >
                    {wide > 9 && `${Math.round(x * 100)}%`}
                  </span>
                );
              })}
            </div>
          </div>
        );
      })}
      <Answers {...props} />
    </div>
  );
}

/** Most said first, counted over all guests, so a word keeps its place when a group is picked. */
const said = (word: number) => guests.filter((g) => g.words.includes(word)).length;

/** A tidy list: the more people said a word, the larger it stands. */
export function Words({ question, groups, picked, onPick }: Props) {
  const now = useGroups(groups);
  const size = now.reduce((n, g) => n + g.size, 0);
  const all = question.answers.map((_, i) => now.reduce((n, g) => n + g.counts[i], 0));
  const most = Math.max(...all, 0.001);
  const order = question.answers
    .map((word, i) => ({ word, i, n: said(i) }))
    .sort((a, b) => b.n - a.n);
  return (
    <ul className={s.words} data-none={size < 0.5}>
      {order.map(({ word, i }) => (
        <li key={word}>
          <button
            type="button"
            aria-pressed={picked === i}
            data-dim={dim(picked, i)}
            onClick={() => onPick(i)}
          >
            <span style={{ transform: `scale(${0.36 + 0.64 * (all[i] / most)})` }}>{word}</span>
            <b>
              {groups.length > 1
                ? now.map((g) => `${percent(g.counts[i], g.size)}%`).join(" / ")
                : Math.round(all[i])}
            </b>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Guests by the hour they came. */
export function Hours({ question, groups, picked, onPick }: Props) {
  const now = useGroups(groups);
  const shares = now.map((g) => g.counts.map((c) => (g.size > 0 ? c / g.size : 0)));
  const top = Math.max(0.2, ...shares.flat());
  const x = (i: number) => ((i + 0.5) / question.answers.length) * 100;
  const y = (v: number) => 100 - (v / top) * 100;
  return (
    <div className={s.hours}>
      <div className={s.plot} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <title>Guests by the hour</title>
          {shares.map((share, k) => (
            <polyline
              key={now[k].name}
              data-second={k === 1}
              points={share.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            />
          ))}
        </svg>
        {shares.map((share, k) =>
          share.map((v, i) => (
            <span
              key={`${now[k].name} ${question.answers[i]}`}
              data-second={k === 1}
              data-dim={dim(picked, i)}
              style={vars({ left: `${x(i)}%`, top: `${y(v)}%` })}
            >
              {groups.length === 1 && Math.round(now[k].counts[i])}
            </span>
          )),
        )}
      </div>
      <ul>
        {question.answers.map((a, i) => (
          <li key={a}>
            <button
              type="button"
              aria-pressed={picked === i}
              aria-label={`${a}, ${groups.map((g) => `${groups.length > 1 ? `${g.name} ` : ""}${people(g.counts[i])}`).join(", ")}`}
              onClick={() => onPick(i)}
            >
              {a.slice(0, 2)}
            </button>
          </li>
        ))}
      </ul>
      {groups.length > 1 && (
        <p className={s.key}>
          <span>Weekday</span>
          <span data-second="true">Weekend</span>
        </p>
      )}
    </div>
  );
}

/** Plain bars with the count at the end. */
export function Bars({ question, groups, picked, onPick }: Props) {
  const now = useGroups(groups);
  const share = (k: number, i: number) => (now[k].size > 0 ? now[k].counts[i] / now[k].size : 0);
  const top = Math.max(0.5, ...now.flatMap((g, k) => g.counts.map((_, i) => share(k, i))));
  return (
    <ul className={s.bars}>
      {question.answers.map((a, i) => (
        <li key={a}>
          <button
            type="button"
            aria-pressed={picked === i}
            data-dim={dim(picked, i)}
            onClick={() => onPick(i)}
          >
            <span>{a}</span>
            <span className={s.pair}>
              {now.map((g, k) => (
                <span
                  key={g.name}
                  data-second={k === 1}
                  style={vars({ "--share": Math.max(0, share(k, i) / top) })}
                >
                  <i aria-hidden="true" />
                  <b>
                    {groups.length > 1
                      ? `${Math.round(share(k, i) * 100)}%`
                      : Math.round(g.counts[i])}
                  </b>
                </span>
              ))}
            </span>
          </button>
        </li>
      ))}
      {groups.length > 1 && (
        <li className={s.key}>
          <span>Weekday</span>
          <span data-second="true">Weekend</span>
        </li>
      )}
    </ul>
  );
}
