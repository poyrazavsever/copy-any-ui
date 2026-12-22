import { type CSSProperties, Fragment } from "react";

/**
 * A statement whose words come in one after another as the reader scrolls, as if the page
 * were reading along. `effect="fade"` brightens faint words; `effect="blur"` brings each
 * word up out of a blur. With `pin`, the statement holds still in the middle of the screen
 * while the words come in, so a fast scroll can't skip past it.
 *
 * CSS scroll-driven animations only: where they aren't supported, or motion is reduced,
 * the text is simply shown in full (and nothing is pinned). The words stay plain text in
 * the HTML, so the sentence is indexed and read out as written.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
.drape-highlight-text { view-timeline-name: --drape-highlight; }
.drape-highlight-text > span { display: inline-block; }
.drape-highlight-pin { view-timeline-name: --drape-highlight; }
.drape-highlight-pin .drape-highlight-text { view-timeline-name: none; }
@keyframes drape-highlight-fade {
  from { opacity: var(--highlight-from, 0.2); }
  to { opacity: 1; }
}
@keyframes drape-highlight-blur {
  from { opacity: 0; filter: blur(var(--highlight-blur, 10px)); transform: translateY(0.3em); }
  to { opacity: 1; filter: blur(0); transform: none; }
}
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .drape-highlight-pin { height: var(--pin-height, 260vh); }
    .drape-highlight-pin__stage {
      position: sticky; top: 0; min-height: 100vh; min-height: 100dvh;
      display: flex; flex-direction: column; justify-content: center;
    }
    .drape-highlight-text > span {
      animation: var(--highlight-effect, drape-highlight-fade) auto linear both;
      animation-timeline: --drape-highlight;
      animation-range:
        cover calc(20% + var(--p) * 25%)
        cover calc(23% + var(--p) * 25%);
    }
    /* Pinned: the words share out the time the statement is held on screen. */
    .drape-highlight-pin .drape-highlight-text > span {
      animation-range:
        contain calc(5% + var(--p) * 75%)
        contain calc(15% + var(--p) * 75%);
    }
  }
}
}
`;

interface HighlightTextProps {
  text: string;
  className?: string;
  /** "fade" brightens faint words; "blur" brings them up out of a blur. */
  effect?: "fade" | "blur";
  /**
   * Hold the statement in the middle of the screen while it plays. `true` uses 260vh of
   * scroll; pass a height such as "200vh" for shorter or "320vh" for slower.
   */
  pin?: boolean | string;
}

export function HighlightText({ text, className = "", effect = "fade", pin }: HighlightTextProps) {
  const words = text.split(/\s+/).filter(Boolean);
  const style = (
    effect === "blur" ? { "--highlight-effect": "drape-highlight-blur" } : {}
  ) as CSSProperties;
  const paragraph = (
    <p className={`drape-highlight-text ${className}`} style={style}>
      <style href="drapeui-highlight-text" precedence="drapeui">
        {css}
      </style>
      {words.map((word, i) => (
        // Words never reorder; the index is the identity. The space sits outside the
        // span: an inline-block would swallow it.
        // biome-ignore lint/suspicious/noArrayIndexKey: static text
        <Fragment key={i}>
          <span style={{ "--p": i / words.length } as CSSProperties}>{word}</span>
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </p>
  );
  if (!pin) return paragraph;
  return (
    <div
      data-pin
      className="drape-highlight-pin"
      style={typeof pin === "string" ? ({ "--pin-height": pin } as CSSProperties) : undefined}
    >
      <div className="drape-highlight-pin__stage">{paragraph}</div>
    </div>
  );
}
