import s from "./configurator.module.css";

export const PATCHES = ["none", "sun", "peak", "wave", "fern"] as const;
export type PatchId = (typeof PATCHES)[number];

/** A small embroidered badge. Shapes are filled with thread, the edge is overlocked. */
export function Patch({ id, sewn = false }: { id: PatchId; sewn?: boolean }) {
  if (id === "none")
    return (
      <svg viewBox="0 0 200 200" className={s.patchArt} aria-hidden="true">
        <circle cx="100" cy="100" r="92" className={s.patchNone} />
        <path d="M66 134 134 66" className={s.patchNone} />
      </svg>
    );
  const key = `${id}${sewn ? "-cap" : ""}`;
  return (
    <svg viewBox="0 0 200 200" className={s.patchArt} data-patch={id} aria-hidden="true">
      <defs>
        <pattern id={`th-${key}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1.2H5M0 3.7H5" className={s.threadLight} />
          <path d="M0 2.5H5M0 5H5" className={s.threadDark} />
        </pattern>
        <clipPath id={`cl-${key}`}>
          <circle cx="100" cy="100" r="88" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="92" className={s.patchField} />
      <g clipPath={`url(#cl-${key})`}>
        {id === "sun" && (
          <g className={s.patchMark}>
            <circle cx="100" cy="100" r="30" />
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
              <path key={a} d="M94 58 100 26 106 58Z" transform={`rotate(${a} 100 100)`} />
            ))}
          </g>
        )}
        {id === "peak" && (
          <>
            <circle cx="136" cy="62" r="15" className={s.patchMark} />
            <path d="M-4 168 78 58 122 118 146 92 208 168V210H-4Z" className={s.patchMark} />
            <path d="M78 58 55 89 70 98 80 88 90 100 101 90Z" className={s.patchField} />
          </>
        )}
        {id === "wave" && (
          <g className={s.patchLine}>
            {[62, 88, 114, 140].map((y) => (
              <path key={y} d={`M0 ${y}q25-26 50 0t50 0 50 0 50 0`} />
            ))}
          </g>
        )}
        {id === "fern" && (
          <g className={s.patchMark}>
            <path d="M97 172 100 34 103 172Z" />
            {[58, 80, 102, 124, 146].map((y, i) => (
              <path
                key={y}
                d={`M100 ${y + 14}Q${70 - i * 5} ${y + 10} ${66 - i * 6} ${y - 12} ${92} ${y - 10} 100 ${y + 14}Q${130 + i * 5} ${y + 10} ${134 + i * 6} ${y - 12} ${108} ${y - 10} 100 ${y + 14}Z`}
              />
            ))}
          </g>
        )}
      </g>
      <circle cx="100" cy="100" r="92" fill={`url(#th-${key})`} />
      <circle cx="100" cy="100" r="92" className={s.patchEdge} />
      <circle cx="100" cy="100" r="92" className={s.patchEdgeThread} />
    </svg>
  );
}
