"use client";

import { Check } from "lucide-react";
import { useRef, useState } from "react";
import { Bay } from "./bay";
import s from "./dash-stockroom.module.css";
import { type Item, inBay, isLow, ORDER, picks, stock } from "./data";
import { Plan } from "./plan";
import { Find } from "./search";
import { inOrder, metres } from "./walk";

type Step = { items: Item[]; done: string[]; text: string; bay: string };

export function Room() {
  const [items, setItems] = useState<Item[]>(stock);
  const [done, setDone] = useState<string[]>([]);
  const [bay, setBay] = useState("D5");
  const [list, setList] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [onlyLow, setOnlyLow] = useState(false);
  const [steps, setSteps] = useState<Step[]>([]);
  const plan = useRef<HTMLDivElement>(null);

  const low = new Set(items.filter(isLow).map((i) => i.bay));
  const wanted = picks.map((p) => ({ ...p, item: items.find((i) => i.id === p.item) as Item }));
  const order = inOrder([...new Set(wanted.map((p) => p.item.bay))]);
  const sorted = [...wanted].sort((a, b) => order.indexOf(a.item.bay) - order.indexOf(b.item.bay));
  const pieces = items.reduce((sum, i) => sum + i.count, 0);

  /** On a phone the plan is far above or below the finger: bring it back. */
  const look = () => {
    if (!matchMedia("(max-width: 1000px)").matches) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    plan.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
  };
  const go = (to: string) => {
    setBay(to);
    setList(false);
    look();
  };
  const change = (next: Item[], text: string, nowDone = done) => {
    setSteps((all) => [...all, { items, done, text, bay }]);
    setItems(next);
    setDone(nowDone);
  };
  const count = (item: Item, n: number, text: string, nowDone = done) =>
    change(
      items.map((i) => (i.id === item.id ? { ...i, count: n } : i)),
      text,
      nowDone,
    );
  const undo = () => {
    const last = steps.at(-1);
    if (!last) return;
    setItems(last.items);
    setDone(last.done);
    setBay(last.bay);
    setSteps((all) => all.slice(0, -1));
  };

  return (
    <div className={s.room}>
      <div className={s.main}>
        <header className={s.top}>
          <div>
            <h1>Stockroom</h1>
            <p>{pieces.toLocaleString("en-GB")} pieces in 48 bays</p>
          </div>
          <Find items={items} onHint={setHint} onPick={(i) => go(i.bay)} />
          <button
            type="button"
            className={s.filter}
            aria-pressed={onlyLow}
            onClick={() => setOnlyLow(!onlyLow)}
          >
            Low stock <b>{low.size}</b>
          </button>
        </header>

        <div ref={plan} className={s.floor}>
          <Plan
            items={items}
            stops={list ? order : [bay]}
            numbered={list}
            chosen={bay}
            hint={hint}
            onlyLow={onlyLow}
            onPick={(b) => {
              setBay(b);
              if (!list || !order.includes(b)) setList(false);
            }}
          />
        </div>

        <section className={s.order} aria-label={`Pick list for order ${ORDER}`}>
          <div>
            <h2>Order {ORDER}</h2>
            <button
              type="button"
              aria-pressed={list}
              onClick={() => {
                setList(!list);
                if (!list) setBay(order[0]);
                look();
              }}
            >
              {list ? "Hide the round" : `Show the round, ${metres(order)} m`}
            </button>
          </div>
          <ol>
            {sorted.map(({ item, amount }, n) => {
              const got = done.includes(item.id);
              const short = inBay(items, item.bay).length > 0 && item.count < amount;
              return (
                <li key={item.id} data-got={got}>
                  <button
                    type="button"
                    aria-pressed={got}
                    disabled={!got && short}
                    aria-label={`${got ? "Put back" : "Pick"} ${amount} ${item.name} from ${item.bay}`}
                    onClick={() =>
                      got
                        ? count(
                            item,
                            item.count + amount,
                            `${item.name}: ${amount} put back`,
                            done.filter((d) => d !== item.id),
                          )
                        : count(item, item.count - amount, `${item.name}: ${amount} picked`, [
                            ...done,
                            item.id,
                          ])
                    }
                  >
                    {got ? <Check aria-hidden="true" /> : n + 1}
                  </button>
                  <p>
                    <b>
                      {amount} × {item.bay}
                    </b>
                    <span>{item.name}</span>
                  </p>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
      <Bay
        bay={bay}
        items={items}
        said={steps.at(-1)?.text ?? ""}
        onCount={count}
        onMove={(item, to) => {
          change(
            items.map((i) => (i.id === item.id ? { ...i, bay: to } : i)),
            `${item.name}: now in ${to}`,
          );
          go(to);
        }}
        onUndo={undo}
      />
    </div>
  );
}
