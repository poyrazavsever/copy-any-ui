import s from "./pide-oven.module.css";

/** Lilita One has no ş, so it is set as an s with the cedilla the font does have. */
export function Turkish({ children }: { children: string }) {
  if (!children.includes("ş")) return children;
  const [before, after] = children.split("ş");
  return (
    <>
      <span className={s.hidden}>{children}</span>
      <span aria-hidden="true">
        {before}
        <span className={s.cedilla}>s</span>
        {after}
      </span>
    </>
  );
}
