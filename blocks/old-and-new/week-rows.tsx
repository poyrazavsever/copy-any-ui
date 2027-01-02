import type { CSSProperties, ReactNode } from "react";
import s from "./old-and-new.module.css";
import { type Block, DAY_LENGTH, DAYS, duration } from "./week";

const share = (minutes: number) => `${(minutes / DAY_LENGTH) * 100}%`;

export function place(day: number, start: number, length: number) {
  return {
    "--day": day,
    "--start": share(start),
    "--from": start / DAY_LENGTH,
    "--length": share(length),
  } as CSSProperties;
}

type Props = {
  blocks: Block[];
  /** which of the two times of a block is the office time of this week */
  time: "before" | "after";
  /** the right-hand week pulled back to how it was on paper */
  apart?: boolean;
  /** won time, painted between the days and the blocks */
  children?: ReactNode;
};

/** Five days as rows, 9 am to 5 pm from left to right. */
export function WeekRows({ blocks, time, apart = false, children }: Props) {
  const shown = apart ? "before" : time;

  return (
    <div className={s.week}>
      <div className={s.bands} aria-hidden="true">
        {DAYS.map((day) => (
          <i key={day} />
        ))}
      </div>
      {children}
      <ol className={s.days}>
        {DAYS.map((name, day) => (
          <li key={name}>
            <span className={s.day}>{name}</span>
            {blocks
              .filter((block) => block.day === day)
              .map((block) => (
                <span
                  key={block.id}
                  className={s.task}
                  style={
                    {
                      "--start": share(block.start),
                      "--length": share(block[shown]),
                      "--label": share(block.start + block[shown]),
                    } as CSSProperties
                  }
                >
                  <i className={s.block} aria-hidden="true" />
                  <span className={s.label}>
                    <span className={s.name}>{block.name} </span>
                    <span className={s.time}>{duration(block[shown])}</span>
                  </span>
                </span>
              ))}
          </li>
        ))}
      </ol>
      <div className={s.axis} aria-hidden="true">
        <span>9 am</span>
        <span>1 pm</span>
        <span>5 pm</span>
      </div>
    </div>
  );
}
