import type { CSSProperties, RefObject } from "react";
import { Drawing } from "./drawing";
import s from "./letter-signup.module.css";
import type { Letter } from "./letters";

function Page({ letter }: { letter: Letter }) {
  return (
    <div className={s.page}>
      <Drawing of={letter.drawing} className={s.drawing} />
      <h3>{letter.title}</h3>
      {letter.text.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <p className={s.signed}>Nadira</p>
    </div>
  );
}

/** One third of the sheet: its crop of the page in front, blank paper behind. */
function Third({ letter, at }: { letter: Letter; at: 0 | 1 | 2 }) {
  return (
    <>
      <div className={s.front} style={{ "--at": at } as CSSProperties}>
        <Page letter={letter} />
      </div>
      <div className={s.back} />
    </>
  );
}

type Props = { stage: RefObject<HTMLDivElement | null>; letter: Letter; name: string };

/** The envelope and its letter. use-story.ts moves them through custom properties on the stage. */
export function Envelope({ stage, letter, name }: Props) {
  const label = `For ${name}`;
  return (
    <div ref={stage} className={s.stage} data-flap="up" data-letter="flat">
      <div className={s.lift}>
        <div className={s.envelope}>
          <svg
            className={s.inside}
            viewBox="0 0 640 360"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <rect width="640" height="360" rx="7" className={s.lining} />
          </svg>

          <div className={s.flap} aria-hidden="true">
            <svg
              className={s.flapOut}
              aria-hidden="true"
              viewBox="0 0 640 200"
              preserveAspectRatio="none"
            >
              <path d="M7 0H633Q644 2 634 9L346 192Q320 207 294 192L6 9Q-4 2 7 0Z" />
            </svg>
            <svg
              className={s.flapIn}
              aria-hidden="true"
              viewBox="0 0 640 200"
              preserveAspectRatio="none"
            >
              <path d="M7 0H633Q644 2 634 9L346 192Q320 207 294 192L6 9Q-4 2 7 0Z" />
              <path className={s.lining} d="M30 -4H610V0L340 177Q320 188 300 177L30 0Z" />
            </svg>
            {name && (
              <span
                className={s.name}
                style={{ "--letters": Math.max(8, label.length) } as CSSProperties}
              >
                {label}
              </span>
            )}
          </div>

          <div className={s.space}>
            <div className={s.sheet}>
              <div className={s.third}>
                <div className={s.back} />
                <Blank />
              </div>
              <div className={`${s.third} ${s.middle}`} aria-hidden="true">
                <Third letter={letter} at={1} />
                <div className={`${s.third} ${s.top}`}>
                  <Third letter={letter} at={0} />
                </div>
              </div>
              <article className={s.flat} id="letter-signup-letter" aria-label={letter.title}>
                <Page letter={letter} />
              </article>
            </div>
          </div>

          <svg
            className={s.pocket}
            viewBox="0 0 640 360"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className={s.left} d="M0 6Q2 -2 10 3L320 62V230L8 358Q0 358 0 350Z" />
            <path className={s.right} d="M640 6Q638 -2 630 3L320 62V230L632 358Q640 358 640 350Z" />
            <path
              className={s.bottom}
              d="M6 347L292 110Q320 88 348 110L634 347Q645 360 631 360H9Q-5 360 6 347Z"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Blank() {
  return <div className={`${s.front} ${s.blank}`} />;
}
