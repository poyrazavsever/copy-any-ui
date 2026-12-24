import type { CSSProperties } from "react";
import { draw } from "./line";
import s from "./onboarding-path.module.css";
import { type Answers, clock, ground, inset, lands, plan, spell } from "./walk";

export function Result({
  answers,
  arriving,
  onBack,
  onAgain,
}: {
  answers: Answers;
  arriving: boolean;
  onBack: () => void;
  onAgain: () => void;
}) {
  const { land, hours, name } = answers;
  const walk = plan(answers);
  const path = draw(
    Array.from({ length: 241 }, (_, i) => ({
      x: (i / 240) * 1000,
      y: 1000 - ground(land, hours, i / 240) * 1000,
    })),
  );
  return (
    <div className={s.result} data-arriving={arriving || undefined}>
      <div className={s.title}>
        <h1 tabIndex={-1}>{name.trim() || lands[land].name}</h1>
        <p>{walk.line}</p>
      </div>

      <div className={s.walk}>
        <svg data-ground viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <path className={s.earth} d={`${path}L1000 1000L0 1000Z`} />
          <path className={s.trail} d={path} />
        </svg>
        <ol>
          {walk.marks.map((mark, i) => (
            <li
              key={mark.name}
              style={
                {
                  "--x": inset(mark.at),
                  "--y": ground(land, hours, inset(mark.at)),
                  "--i": i,
                } as CSSProperties
              }
            >
              <span>{mark.name}</span>
              <time>{clock(mark.time)}</time>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.facts}>
        <dl>
          <div>
            <dt>Distance</dt>
            <dd>{walk.km} km</dd>
          </div>
          <div>
            <dt>Climb</dt>
            <dd>{walk.climb} m</dd>
          </div>
          <div>
            <dt>On your feet</dt>
            <dd>{spell(walk.walking)}</dd>
          </div>
          <div data-wide>
            <dt>Pack</dt>
            <dd>{walk.pack}</dd>
          </div>
        </dl>
        <div className={s.buttons}>
          <button type="button" className={s.back} onClick={onBack} aria-label="Back">
            <svg viewBox="0 0 80 16" aria-hidden="true">
              <path d="M79 8H2M9 1 2 8l7 7" />
            </svg>
          </button>
          <button type="button" className={s.next} onClick={onAgain}>
            Plan another
          </button>
        </div>
      </div>
    </div>
  );
}
