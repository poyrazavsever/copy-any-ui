import type { ReactNode, Ref } from "react";
import s from "./accountant-local.module.css";

/** An open shoebox standing on its own lid. Whatever you put inside shows above the rim. */
export function Shoebox({
  children,
  className = "",
  ref,
}: {
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div className={`${s.box} ${className}`} ref={ref}>
      <span className={s.boxBack} aria-hidden="true" />
      {children}
      <div className={s.boxFront} aria-hidden="true">
        <p>
          <del>Shoes, size 41</del>
          Receipts
        </p>
      </div>
      <span className={s.boxLid} aria-hidden="true" />
    </div>
  );
}
