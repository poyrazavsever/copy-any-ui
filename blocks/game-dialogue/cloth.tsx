import s from "./game-dialogue.module.css";
import { PAD, type PartId, partUrl, sizeOf } from "./parts";
import { compose, makePuppets, nightSet, VIEW } from "./set";

const first = compose(makePuppets(), nightSet, 0);
const used = [...new Set(first.items.map((i) => i.id))] as PartId[];

/** The first picture of the scene, drawn on the server. Without WebGL it also does the acting. */
export function Cloth({ ref }: { ref: React.Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      className={s.drawing}
      viewBox={`${VIEW.x - VIEW.w / 2} 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      <defs>
        {used.map((id) => {
          const { w, h } = sizeOf(id);
          return (
            <image
              key={id}
              id={`gd-${id}`}
              href={partUrl(id)}
              x={-PAD}
              y={-PAD}
              width={w}
              height={h}
            />
          );
        })}
        <radialGradient id="gd-light" cx={VIEW.x} cy="330" r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--sec-light)" />
          <stop offset="0.62" stopColor="var(--sec-cloth)" />
          <stop offset="1" stopColor="var(--sec-cloth-edge)" />
        </radialGradient>
        <radialGradient id="gd-dawn" cx={VIEW.x} cy="330" r="1100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--sec-light)" />
          <stop offset="1" stopColor="var(--sec-dawn)" />
        </radialGradient>
        <radialGradient id="gd-lamp">
          <stop offset="0" stopColor="var(--sec-light)" />
          <stop offset="1" stopColor="var(--sec-light)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="-3000" y="-3000" width="7400" height="7000" fill="url(#gd-light)" />
      <rect
        x="-3000"
        y="-3000"
        width="7400"
        height="7000"
        fill="url(#gd-dawn)"
        opacity="0"
        data-dawn=""
      />
      <circle
        r="190"
        fill="url(#gd-lamp)"
        data-glow=""
        transform={`translate(${first.lamp.map((v) => v.toFixed(1)).join(" ")})`}
      />
      {first.items.map(({ key, id, m, z, alpha }) => (
        <use
          key={key}
          href={`#gd-${id}`}
          data-piece={key}
          transform={`matrix(${m.map((v) => v.toFixed(3)).join(" ")})`}
          style={{ opacity: Math.round(alpha * (1 - z * 0.7) * 1000) / 1000 }}
        />
      ))}
      {first.rods.map((r, i) => (
        <line
          // biome-ignore lint/suspicious/noArrayIndexKey: four rods, always the same
          key={i}
          className={s.rod}
          data-rod=""
          x1={r.from[0].toFixed(1)}
          y1={r.from[1].toFixed(1)}
          x2={r.to[0].toFixed(1)}
          y2={r.to[1].toFixed(1)}
        />
      ))}
    </svg>
  );
}
