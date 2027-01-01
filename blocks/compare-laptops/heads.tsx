import { ChevronDown, Plus, X } from "lucide-react";
import s from "./compare-laptops.module.css";
import { LAPTOPS, pounds } from "./data";
import type { CompareState } from "./use-compare";

/** Name, price, choices and the basket for each machine. */
export function Heads({ c, first }: { c: CompareState; first?: string }) {
  const cheapest = Math.min(...c.laptops.map(c.price));
  return (
    <div className={s.heads}>
      {c.laptops.map((l, i) => {
        const line = c.line(l);
        const inside = c.basket.some((b) => b.key === line.key);
        const more = c.price(l) - cheapest;
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: a place on the table, not a machine
          <div key={i} className={s.head}>
            <div className={s.name}>
              <label data-first={l.id === first || undefined}>
                <span className={s.srOnly}>Laptop {i + 1}</span>
                <select value={l.id} onChange={(e) => c.swap(i, e.target.value)}>
                  {LAPTOPS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" size={20} />
              </label>
              {c.laptops.length > 2 ? (
                <button
                  type="button"
                  className={s.icon}
                  aria-label={`Take the ${l.name} away`}
                  onClick={() => c.drop(i)}
                >
                  <X aria-hidden="true" size={20} />
                </button>
              ) : null}
            </div>
            <div className={s.pay}>
              <p className={s.price}>
                {pounds(c.price(l))}
                <small>{more ? `${pounds(more)} more` : "Costs least"}</small>
              </p>
              <button
                type="button"
                className={s.buy}
                data-in={inside || undefined}
                onClick={() => (inside ? c.remove(line.key) : c.buy(l))}
              >
                {inside ? "In basket" : "To basket"}
              </button>
            </div>
            <div className={s.options}>
              {(["memory", "storage"] as const).map((part) => (
                <label key={part}>
                  <span className={s.srOnly}>
                    {l.name} {part}
                  </span>
                  <select
                    value={c.choice(l)[part]}
                    disabled={l[part].length < 2}
                    onChange={(e) => c.choose(l, { [part]: Number(e.target.value) })}
                  >
                    {l[part].map((o, n) => (
                      <option key={o.name} value={n}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                  {l[part].length > 1 ? <ChevronDown aria-hidden="true" size={16} /> : null}
                </label>
              ))}
            </div>
          </div>
        );
      })}
      {c.laptops.length < 3 ? (
        <button type="button" className={s.add} onClick={c.add}>
          <Plus aria-hidden="true" size={20} />
          <span>A third one</span>
        </button>
      ) : null}
    </div>
  );
}
