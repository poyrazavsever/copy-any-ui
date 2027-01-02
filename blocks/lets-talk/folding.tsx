import type { CSSProperties } from "react";
import s from "./lets-talk.module.css";
import type { Message } from "./message";
import { Sentence } from "./sentence";

/** One quarter of the sheet, with its own crop of the sentence. */
function Quarter({ message, at }: { message: Message; at: string }) {
  return (
    <div className={`${s.face} ${s.front}`}>
      <div className={`${s.crop} ${at}`}>
        <Sentence message={message} />
      </div>
    </div>
  );
}

/** The finished sentence on one sheet: the lower half folds up, the right half folds over. */
export function Folding({ message, width, height }: { message: Message } & Sheet) {
  const size = { "--w": `${width}px`, "--h": `${height}px` } as CSSProperties;
  return (
    <div className={s.paper} style={size} aria-hidden="true">
      <div className={s.quarter}>
        <Quarter message={message} at={s.topLeft} />
        <div className={s.lower}>
          <Quarter message={message} at={s.lowLeft} />
          <div className={`${s.face} ${s.back}`} />
        </div>
      </div>
      <div className={s.right}>
        <Quarter message={message} at={s.topRight} />
        <div className={`${s.face} ${s.outside}`} />
        <div className={s.lower}>
          <Quarter message={message} at={s.lowRight} />
          <div className={`${s.face} ${s.back}`} />
        </div>
      </div>
    </div>
  );
}

export type Sheet = { width: number; height: number };
