import s from "./cta-dominoes.module.css";
import { type Scene, tall, wide } from "./row";
import { face, floor, type Pt, pieces, shadows } from "./view";

const path = (pts: Pt[]) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;

/** The row before the first push, so there is a picture before any script runs. */
function Still({ scene, className }: { scene: Scene; className: string }) {
  const up = new Float64Array(scene.pieces.length);
  const at = face(scene, scene.pieces[0], 0);
  const [a, b] = [at(0.56, -0.5), at(0.56, 0.5)];
  return (
    <svg
      className={className}
      viewBox={`0 0 ${scene.box.join(" ")}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
    >
      {floor(scene).map((f) => (
        <path key={path(f.pts)} fill={f.fill} d={path(f.pts)} />
      ))}
      <path fill="var(--dom-shadow)" d={shadows(scene, up, -1).map(path).join("")} />
      {pieces(scene, up, -1).map((list) => (
        <g key={path(list[0].pts)}>
          {list.map((f) => (
            <path
              key={path(f.pts)}
              fill={f.fill}
              stroke={f.soft ? undefined : f.fill}
              d={path(f.pts)}
            />
          ))}
        </g>
      ))}
      <text
        className={s.word}
        x={(a[0] + b[0]) / 2}
        y={(a[1] + b[1]) / 2}
        fontSize={scene.px * 0.4}
        textAnchor="middle"
        dominantBaseline="central"
      >
        Push
      </text>
    </svg>
  );
}

export const Stills = () => (
  <>
    <Still scene={wide} className={s.wide} />
    <Still scene={tall} className={s.tall} />
  </>
);
