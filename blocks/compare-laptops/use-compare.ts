import { useState } from "react";
import { LAPTOPS, type Laptop, type Matter } from "./data";

export type Choice = { memory: number; storage: number };
export type Line = { key: string; name: string; detail: string; price: number };

/** Everything the page remembers. */
export function useCompare() {
  const [ids, setIds] = useState(["fathom", "anvil"]);
  const [wishes, setWishes] = useState<Matter[]>(["light"]);
  const [choices, setChoices] = useState<Record<string, Choice>>({});
  const [over, setOver] = useState(false);
  const [all, setAll] = useState(false);
  const [basket, setBasket] = useState<Line[]>([]);

  const laptops = ids.map((id) => LAPTOPS.find((l) => l.id === id) as Laptop);
  const choice = (l: Laptop) => choices[l.id] ?? { memory: 0, storage: 0 };
  const price = (l: Laptop) => {
    const c = choice(l);
    return l.price + l.memory[c.memory].extra + l.storage[c.storage].extra;
  };
  const line = (l: Laptop): Line => {
    const detail = `${l.memory[choice(l).memory].name}, ${l.storage[choice(l).storage].name}`;
    return { key: `${l.id} ${detail}`, name: l.name, detail, price: price(l) };
  };

  return {
    laptops,
    wishes,
    over,
    all,
    basket,
    total: basket.reduce((sum, b) => sum + b.price, 0),
    choice,
    price,
    line,
    setOver,
    setAll,
    /** Choosing a machine that is already on the table changes the two places. */
    swap: (at: number, id: string) =>
      setIds(ids.map((x, i) => (i === at ? id : x === id ? ids[at] : x))),
    add: () => setIds([...ids, (LAPTOPS.find((l) => !ids.includes(l.id)) as Laptop).id]),
    drop: (at: number) => setIds(ids.filter((_, i) => i !== at)),
    wish: (m: Matter) =>
      setWishes(wishes.includes(m) ? wishes.filter((w) => w !== m) : [...wishes, m]),
    choose: (l: Laptop, part: Partial<Choice>) =>
      setChoices({ ...choices, [l.id]: { ...choice(l), ...part } }),
    buy: (l: Laptop) => setBasket([...basket.filter((b) => b.key !== line(l).key), line(l)]),
    remove: (key: string) => setBasket(basket.filter((b) => b.key !== key)),
  };
}

export type CompareState = ReturnType<typeof useCompare>;
