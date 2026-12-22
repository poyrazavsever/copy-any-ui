import { type CSSProperties, type ElementType, Fragment } from "react";

/**
 * A headline that rises into place word by word, or letter by letter.
 * Timing comes from drapeui's motion tokens, with fallbacks for apps without them.
 */
const css = `
@layer theme, base, components, utilities;
@layer components {
@keyframes drape-split-reveal {
  from {
    opacity: 0;
    transform: translateY(var(--split-distance, 0.5em));
    filter: blur(var(--split-blur, 6px));
  }
}
.drape-split-reveal .drape-split-part {
  display: inline-block;
  animation: drape-split-reveal var(--dui-duration-slow, 420ms)
    var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)) both;
  animation-delay: calc(var(--split-delay, 0ms) + var(--i) * var(--split-stagger, 45ms));
}
@media (prefers-reduced-motion: reduce) {
  .drape-split-reveal .drape-split-part {
    animation: none;
  }
}
}
`;

interface SplitRevealProps {
  text: string;
  /** Split into words (default) or letters. */
  by?: "word" | "letter";
  as?: ElementType;
  className?: string;
  /** Time between parts. Letters want less than words. */
  stagger?: string;
  /** Wait before the first part, e.g. to follow another entrance. */
  delay?: string;
}

export function SplitReveal({
  text,
  by = "word",
  as: Tag = "h1",
  className = "",
  stagger,
  delay,
}: SplitRevealProps) {
  let index = 0;
  const words = text.split(" ");
  const style = {
    ...(stagger ? { "--split-stagger": stagger } : {}),
    ...(delay ? { "--split-delay": delay } : {}),
  } as CSSProperties;

  return (
    <Tag className={`drape-split-reveal ${className}`} style={style} aria-label={text}>
      <style href="drapeui-split-reveal" precedence="drapeui">
        {css}
      </style>
      {words.map((word, w) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, position is identity
        <Fragment key={`${word}-${w}`}>
          {/* Letters of one word stay together, so the line only breaks between words. */}
          <span aria-hidden className="inline-block whitespace-nowrap">
            {by === "word" ? (
              <span className="drape-split-part" style={{ "--i": index++ } as CSSProperties}>
                {word}
              </span>
            ) : (
              Array.from(word).map((letter, l) => (
                <span
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, position is identity
                  key={`${letter}-${l}`}
                  className="drape-split-part"
                  style={{ "--i": index++ } as CSSProperties}
                >
                  {letter}
                </span>
              ))
            )}
          </span>
          {/* The space sits between the words, where the line can break. */}
          {w < words.length - 1 && " "}
        </Fragment>
      ))}
    </Tag>
  );
}
