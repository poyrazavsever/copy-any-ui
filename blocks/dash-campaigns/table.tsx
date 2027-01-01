import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";
import s from "./dash-campaigns.module.css";
import { count, each, euro, type Row, type totalOf } from "./data";

type By = "name" | "spent" | "seen" | "clicked" | "ordered" | "each";
const columns: { by: By; name: string; short?: string }[] = [
  { by: "name", name: "Advert" },
  { by: "spent", name: "Spent" },
  { by: "seen", name: "Seen" },
  { by: "clicked", name: "Clicked" },
  { by: "ordered", name: "Ordered" },
  { by: "each", name: "Cost of an order", short: "An order" },
];

const worth = (r: Row, by: Exclude<By, "name">) =>
  by === "each" ? (r.ordered ? r.spent / r.ordered : Number.POSITIVE_INFINITY) : r[by];

export function Table({
  rows,
  total,
  chosen,
  onChoose,
}: {
  rows: Row[];
  total: ReturnType<typeof totalOf>;
  chosen: string;
  onChoose: (id: string) => void;
}) {
  const [sort, setSort] = useState<{ by: By; up: boolean }>({ by: "spent", up: false });
  const sorted = [...rows].sort((a, b) => {
    if (sort.by === "name") return a.name.localeCompare(b.name) * (sort.up ? 1 : -1);
    const [x, y] = [worth(a, sort.by), worth(b, sort.by)];
    return x === y ? 0 : (x - y) * (sort.up ? 1 : -1);
  });
  const Arrow = sort.up ? ArrowUp : ArrowDown;

  return (
    <section className={s.table} aria-label="The five adverts in numbers">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.by}
                scope="col"
                aria-sort={sort.by !== c.by ? "none" : sort.up ? "ascending" : "descending"}
              >
                <button
                  type="button"
                  onClick={() =>
                    setSort((o) => ({
                      by: c.by,
                      up: o.by === c.by ? !o.up : c.by === "name" || c.by === "each",
                    }))
                  }
                >
                  {sort.by === c.by && <Arrow size={15} aria-hidden="true" />}
                  <span data-long={Boolean(c.short)}>{c.name}</span>
                  {c.short && <span aria-hidden="true">{c.short}</span>}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr key={r.id} data-chosen={r.id === chosen} data-paused={r.paused}>
              <th scope="row">
                <button type="button" onClick={() => onChoose(r.id)}>
                  {r.name}
                </button>
              </th>
              <td>{r.paused ? "paused" : euro(r.spent)}</td>
              <td>{count(r.seen)}</td>
              <td>{count(r.clicked)}</td>
              <td>{r.ordered}</td>
              <td>{each(r.spent, r.ordered)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Together</th>
            <td>{euro(total.spent)}</td>
            <td>{count(total.seen)}</td>
            <td>{count(total.clicked)}</td>
            <td>{total.ordered}</td>
            <td>{each(total.spent, total.ordered)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  );
}
