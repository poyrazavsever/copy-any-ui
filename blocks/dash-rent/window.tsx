import type { CSSProperties } from "react";
import s from "./dash-rent.module.css";

/** One window. Its two shutters hang on the outer edges and swing out on to the wall. */
export function Window({ open, from = 0 }: { open: boolean; from?: number }) {
  return (
    <span className={s.window} data-open={open}>
      <span className={s.glass} />
      <span className={s.shutter} style={{ "--turn": from } as CSSProperties} />
      <span className={s.shutter} style={{ "--turn": from + 1 } as CSSProperties} />
    </span>
  );
}
