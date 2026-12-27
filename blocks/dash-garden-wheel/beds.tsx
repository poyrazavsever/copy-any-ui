import type { CSSProperties } from "react";
import s from "./dash-garden-wheel.module.css";
import { CROPS, type Crop, GROUPS, groupIn, growth, isOn, type Pick, ROTATION } from "./data";
import { places } from "./plants";

type Props = {
  week: number;
  frost: number;
  year: number;
  crop: string;
  only: Pick;
  onCrop: (id: string) => void;
};

const jobWord = { sow: "sow now", plant: "plant now", pick: "pick now" };

function Plot({
  crop,
  week,
  frost,
  only,
  chosen,
  onCrop,
}: Omit<Props, "year" | "crop"> & { crop: Crop; chosen: boolean }) {
  const { size, ripe } = growth(crop, week, frost);
  const now = (["sow", "plant", "pick"] as const).filter((job) => isOn(crop, job, week, frost));
  const quiet = only !== "all" && !now.includes(only);
  const state = size === 0 ? "nothing in the bed" : ripe ? "ready" : "growing";
  return (
    <button
      type="button"
      className={s.plot}
      data-chosen={chosen}
      data-quiet={quiet}
      aria-pressed={chosen}
      aria-label={`${crop.name}, ${[state, ...now.map((job) => jobWord[job])].join(", ")}`}
      onClick={() => onCrop(crop.id)}
    >
      <svg viewBox="0 0 120 90" aria-hidden="true">
        {places(crop.id).map((p) => (
          <g key={p.key} transform={`translate(${p.x} ${p.y}) rotate(${p.turn}) scale(${p.scale})`}>
            <g
              className={s.plant}
              style={{ "--size": size, "--wait": `${p.wait * 22}ms` } as CSSProperties}
            >
              <use href={`#gw-${crop.id}`} />
              <use
                href={`#gw-${crop.id}-ripe`}
                className={s.fruit}
                data-ripe={ripe}
                transform={`rotate(${-p.turn})`}
              />
            </g>
          </g>
        ))}
      </svg>
      <span aria-hidden="true">{crop.name}</span>
    </button>
  );
}

export function Beds(props: Props) {
  const { year } = props;
  return (
    <div className={s.beds}>
      {ROTATION.map((_, bed) => {
        const group = groupIn(bed, year);
        return (
          <section key={group} className={s.bed} style={{ order: bed }} data-bed={bed}>
            <h2>{GROUPS[group].name}</h2>
            <div className={s.soil}>
              {CROPS.filter((c) => c.group === group).map((c) => (
                <Plot key={c.id} {...props} crop={c} chosen={c.id === props.crop} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
