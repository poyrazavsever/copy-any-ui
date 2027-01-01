import { Check, Minus, Plus } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import s from "./dash-sales.module.css";
import { type Order, type Product, pounds, products, SMALL } from "./data";
import { Thing, type ThingName } from "./things";

const sorts = [
  { id: "takings", label: "Takings" },
  { id: "sold", label: "Sold" },
  { id: "stock", label: "Stock" },
] as const;
type Sort = (typeof sorts)[number]["id"];

const countOf = (list: Order[], item: string) =>
  list.reduce((a, o) => a + (o.lines.find((l) => l.item === item)?.count ?? 0), 0);

export function Products({
  sales,
  chosen,
  onChoose,
}: {
  /** Every order of the chosen day and channel. */
  sales: Order[];
  chosen: ThingName | null;
  onChoose: (id: ThingName | null) => void;
}) {
  const [sort, setSort] = useState<Sort>("takings");
  const [coming, setComing] = useState<Record<string, number>>({});
  const [asking, setAsking] = useState<ThingName | null>(null);

  const rows = products
    .map((p) => {
      const sold = countOf(sales, p.id);
      return { ...p, sold, takings: sold * p.price };
    })
    .sort((a, b) => (sort === "stock" ? a.stock - b.stock : b[sort] - a[sort]));
  const small = countOf(sales, SMALL.id);

  return (
    <section className={s.products} aria-label="Products">
      <header>
        <h2>Products</h2>
        <fieldset className={s.sorts}>
          <legend className={s.hidden}>Sort by</legend>
          {sorts.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={sort === x.id}
              onClick={() => setSort(x.id)}
            >
              {x.label}
            </button>
          ))}
        </fieldset>
      </header>
      <ul>
        {rows.map((p) => (
          <li key={p.id} data-chosen={chosen === p.id}>
            <button
              type="button"
              className={s.product}
              aria-pressed={chosen === p.id}
              onClick={() => onChoose(chosen === p.id ? null : p.id)}
            >
              <Thing name={p.id} />
              <span className={s.name}>
                <b>{p.name}</b>
                <span>
                  {p.sold} sold at {pounds(p.price)}
                </span>
              </span>
              <b className={s.money}>{pounds(p.takings)}</b>
            </button>
            <Stock
              product={p}
              coming={coming[p.id] ?? 0}
              open={asking === p.id}
              onOpen={(open) => setAsking(open ? p.id : null)}
              onOrder={(many) => {
                setComing({ ...coming, [p.id]: many });
                setAsking(null);
              }}
            />
          </li>
        ))}
      </ul>
      <p className={s.small}>
        <span>
          Cards, matches and candles, {small} sold at {pounds(SMALL.price)}
        </span>
        <b>{pounds(small * SMALL.price)}</b>
      </p>
    </section>
  );
}

function Stock({
  product,
  coming,
  open,
  onOpen,
  onOrder,
}: {
  product: Product;
  coming: number;
  open: boolean;
  onOpen: (open: boolean) => void;
  onOrder: (many: number) => void;
}) {
  const { name, stock, low, pack, arrives } = product;
  const [many, setMany] = useState(pack * 2);
  const form = useRef<HTMLFormElement>(null);

  // The form takes the place of its button, so the focus moves in, and back to the row afterwards.
  useEffect(() => {
    if (open) form.current?.querySelector<HTMLButtonElement>("[type=submit]")?.focus();
  }, [open]);
  const leave = () => form.current?.closest("li")?.querySelector("button")?.focus();

  const send = (e: FormEvent) => {
    e.preventDefault();
    leave();
    onOrder(many);
  };

  if (open)
    return (
      <form ref={form} className={s.reorder} onSubmit={send}>
        <span className={s.stepper}>
          <button
            type="button"
            aria-label={`${pack} fewer`}
            disabled={many <= pack}
            onClick={() => setMany(many - pack)}
          >
            <Minus aria-hidden />
          </button>
          <output aria-label="How many">{many}</output>
          <button
            type="button"
            aria-label={`${pack} more`}
            disabled={many >= pack * 10}
            onClick={() => setMany(many + pack)}
          >
            <Plus aria-hidden />
          </button>
        </span>
        <button type="submit" className={s.send}>
          Order {many}
        </button>
        <button
          type="button"
          className={s.quiet}
          onClick={() => {
            leave();
            onOpen(false);
          }}
        >
          Cancel
        </button>
      </form>
    );

  return (
    <div className={s.stock} data-low={stock <= low && !coming}>
      <span>{stock} left</span>
      {coming > 0 ? (
        <>
          <span className={s.coming} role="status">
            <Check aria-hidden />
            {coming} coming {arrives}
          </span>
          <button type="button" className={s.quiet} onClick={() => onOrder(0)}>
            Undo
          </button>
        </>
      ) : (
        stock <= low && (
          <button
            type="button"
            className={s.again}
            aria-label={`Reorder ${name}`}
            onClick={() => onOpen(true)}
          >
            Reorder
          </button>
        )
      )}
    </div>
  );
}
