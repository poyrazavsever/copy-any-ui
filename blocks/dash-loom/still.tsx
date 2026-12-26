import type { CSSProperties } from "react";
import s from "./dash-loom.module.css";
import { type Cloth, projects } from "./data";

/** The same cloth as flat bands. It stands there first, and stays if there is no WebGL. */
export function Still({ cloth, week, lifted }: { cloth: Cloth; week: number; lifted: number }) {
  return (
    <div className={s.still} aria-hidden="true">
      {cloth[week].map((list, person) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: people never change places
        <div key={person}>
          {list.map((cell, day) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: neither do the days
            <span key={day}>
              {cell.map((bit, i) => (
                <i
                  // biome-ignore lint/suspicious/noArrayIndexKey: one project can come twice a day
                  key={i}
                  data-dim={lifted >= 0 && lifted !== bit.project}
                  style={
                    {
                      "--picks": bit.picks,
                      "--yarn": `var(${projects[bit.project].yarn})`,
                    } as CSSProperties
                  }
                />
              ))}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
