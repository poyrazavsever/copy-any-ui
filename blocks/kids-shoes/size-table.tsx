"use client";

import { useEffect, useRef } from "react";
import s from "./kids-shoes.module.css";
import { ROOM, SIZES, type Size } from "./sizes";
import { useShop } from "./state";

const ROWS: { label: string; cell: (x: Size) => string | number }[] = [
  { label: "EU", cell: (x) => x.eu },
  { label: "UK", cell: (x) => x.uk },
  { label: "Foot up to, mm", cell: (x) => x.foot },
  { label: "Inside shoe, mm", cell: (x) => x.inner },
];

export function SizeTable() {
  const { size } = useShop();
  const box = useRef<HTMLDivElement>(null);

  // On narrow screens the table scrolls by itself to the measured size.
  useEffect(() => {
    const el = box.current;
    const cell = el?.querySelector<HTMLElement>(`[data-eu="${size.eu}"]`);
    if (!el || !cell || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = cell.offsetLeft - el.clientWidth / 2;
  }, [size.eu]);

  return (
    <section className={s.table} aria-labelledby="table-title">
      <div className={s.howto}>
        <h2 id="table-title">Paper, wall, pencil</h2>
        <p>
          The board above is not life size, so measure on the floor. Stand your child on a sheet of
          paper with the heel against a wall. Mark the longest toe, which is not always the big one,
          and measure from the edge to the mark. Do both feet and use the longer.
        </p>
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region must be reachable by keyboard */}
      <section className={s.scroller} ref={box} tabIndex={0} aria-label="Size table">
        <table>
          <tbody>
            {ROWS.map((row, i) => (
              <tr key={row.label}>
                <th scope="row">{row.label}</th>
                {SIZES.map((x) => (
                  <td
                    key={x.eu}
                    data-eu={i === 0 ? x.eu : undefined}
                    className={x.eu === size.eu ? s.mine : undefined}
                  >
                    {row.cell(x)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className={s.small}>
        One table for every shoe we sell. The foot is always {ROOM} mm shorter than the shoe. UK
        sizes are rounded to the nearest half and start again at 1 after 13.
      </p>
    </section>
  );
}
