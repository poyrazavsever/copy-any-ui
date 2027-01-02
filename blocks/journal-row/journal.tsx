"use client";

import { type CSSProperties, useRef, useState, useSyncExternalStore } from "react";
import s from "./journal-row.module.css";
import { ROW, type Story, stories, type Topic } from "./stories";
import { Strip } from "./strip";

type Filter = "Latest" | Topic;

const filters: Filter[] = ["Latest", "Huts", "Walks"];

const pick = (filter: Filter): Story[] =>
  stories.filter((story) => filter === "Latest" || story.topic === filter).slice(0, ROW);

/** Below this width the strips become a row to swipe. Keep it equal to the one in the CSS. */
const SWIPE = "(max-width: 899px)";

function watchSwipe(onChange: () => void) {
  const query = window.matchMedia(SWIPE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export function Journal() {
  const [filter, setFilter] = useState<Filter>("Latest");
  const [openId, setOpenId] = useState(stories[0].id);
  const row = useRef<HTMLUListElement>(null);
  const swipe = useSyncExternalStore(
    watchSwipe,
    () => window.matchMedia(SWIPE).matches,
    () => false,
  );

  const shown = pick(filter);
  // One list of widths for the whole row, so the strips always fill it exactly while they move.
  const columns = stories
    .map((story) => (!shown.includes(story) ? "0fr" : story.id === openId ? "3fr" : "1fr"))
    .join(" ");

  function choose(next: Filter) {
    const list = pick(next);
    setFilter(next);
    if (!list.some((story) => story.id === openId)) setOpenId(list[0].id);
    row.current?.scrollTo({ left: 0 });
  }

  return (
    <div className={s.frame}>
      <header className={s.head}>
        <h2 id="journal-row-title">Stories from outside</h2>
        <fieldset className={s.filters}>
          <legend className={s.hidden}>Show stories about</legend>
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === filter}
              onClick={() => choose(name)}
            >
              <span>{name}</span>
            </button>
          ))}
        </fieldset>
      </header>

      <div className={s.stage}>
        <ul
          ref={row}
          className={s.row}
          style={{ "--columns": columns } as CSSProperties}
          aria-label={`${filter}, ${shown.length} stories`}
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the row scrolls sideways on small screens
          tabIndex={swipe ? 0 : undefined}
        >
          {stories.map((story) => (
            <Strip
              key={story.id}
              story={story}
              shown={shown.includes(story)}
              open={story.id === openId}
              swipe={swipe}
              onOpen={() => setOpenId(story.id)}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}
