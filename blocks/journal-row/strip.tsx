import { ArrowRight } from "lucide-react";
import { type CSSProperties, useRef } from "react";
import s from "./journal-row.module.css";
import type { Story } from "./stories";

type Props = {
  story: Story;
  shown: boolean;
  open: boolean;
  swipe: boolean;
  onOpen: () => void;
};

export function Strip({ story, shown, open, swipe, onOpen }: Props) {
  // A finger has no hover: on a wide touch screen the first tap opens a strip, the second follows it.
  const firstTap = useRef(false);

  return (
    <li
      id={story.id}
      className={s.strip}
      data-open={open}
      data-shown={shown}
      inert={!shown}
      style={{ "--focus": story.focus } as CSSProperties}
      onPointerEnter={(event) => event.pointerType === "mouse" && onOpen()}
      onPointerDown={(event) => {
        firstTap.current = event.pointerType !== "mouse" && !open && !swipe;
      }}
    >
      <div className={s.photo}>
        {/* biome-ignore lint/performance/noImgElement: plain img keeps the block portable */}
        <img src={story.photo} alt={story.alt} width={story.size[0]} height={story.size[1]} />
      </div>
      <div className={s.text}>
        <div className={s.label}>
          <h3>
            <a
              href={`#${story.id}`}
              onFocus={onOpen}
              onClick={(event) => {
                if (firstTap.current) event.preventDefault();
                firstTap.current = false;
                onOpen();
              }}
            >
              {story.title}
            </a>
          </h3>
          <time dateTime={story.date}>{story.dateLabel}</time>
        </div>
        <div className={s.opening}>
          <p>{story.opening}</p>
          <p className={s.more}>
            <span>{story.minutes} min read</span>
            <ArrowRight size={20} strokeWidth={2.25} aria-hidden="true" />
          </p>
        </div>
      </div>
    </li>
  );
}
