import { X } from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import s from "./dash-team-chat.module.css";
import { type Channel, firstName } from "./data";

export type Lift = { sentence: string; from: DOMRect };

/** The strip of sentences everybody agreed on, newest first. */
export function Decided({
  channel,
  lift,
  onLanded,
  onShow,
  onRemove,
}: {
  channel: Channel;
  /** A sentence that is on its way here. */
  lift: Lift | null;
  onLanded: () => void;
  onShow: (message: string) => void;
  onRemove: (sentence: string) => void;
}) {
  const strip = useRef<HTMLUListElement>(null);
  const flying = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const target = strip.current?.firstElementChild as HTMLElement | null;
    const paper = flying.current;
    if (!lift || !target || !paper) return;
    strip.current?.scrollTo({ left: 0 });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onLanded();
      return;
    }
    const to = target.getBoundingClientRect();
    const dx = lift.from.left - to.left - 16;
    const dy = lift.from.top - to.top - 12;
    Object.assign(paper.style, {
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
    });
    target.style.opacity = "0";
    const others = [...(strip.current?.children ?? [])].slice(1).map((el) =>
      el.animate([{ transform: `translateX(-${to.width + 12}px)` }, { transform: "none" }], {
        duration: 420,
        easing: "cubic-bezier(.2,.8,.2,1)",
      }),
    );
    const flight = paper.animate(
      [
        {
          transform: `translate(${dx}px, ${dy}px) scale(.97)`,
          opacity: 0,
          easing: "ease-out",
        },
        {
          transform: `translate(${dx}px, ${dy - 14}px) scale(1.04) rotate(-1.2deg)`,
          opacity: 1,
          offset: 0.24,
          easing: "cubic-bezier(.5,0,.15,1)",
        },
        { transform: "translate(0, -5px) scale(1.02)", offset: 0.86 },
        { transform: "none", opacity: 1 },
      ],
      { duration: 860, fill: "both" },
    );
    flight.onfinish = () => {
      target.style.opacity = "";
      onLanded();
    };
    return () => {
      target.style.opacity = "";
      flight.cancel();
      for (const o of others) o.cancel();
    };
  }, [lift, onLanded]);

  return (
    <section aria-label="Decided" className={s.decided}>
      <h2>Decided</h2>
      {channel.decided.length ? (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling row must be reachable by keyboard
        <ul ref={strip} tabIndex={0}>
          {channel.decided.map((d) => {
            const by = channel.messages.find((m) => m.id === d.message);
            return (
              <li key={d.sentence}>
                <button className={s.slip} onClick={() => onShow(d.message)} type="button">
                  {d.sentence}
                  {by && <span>{firstName(by.who)}</span>}
                </button>
                <button
                  aria-label={`Take down: ${d.sentence}`}
                  className={s.off}
                  onClick={() => onRemove(d.sentence)}
                  type="button"
                >
                  <X aria-hidden="true" size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>Nothing yet. Pin the sentence that settles it.</p>
      )}
      {lift && (
        <div aria-hidden="true" className={s.flying} ref={flying}>
          {lift.sentence}
        </div>
      )}
    </section>
  );
}
