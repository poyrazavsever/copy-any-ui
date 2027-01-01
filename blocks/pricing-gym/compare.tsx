"use client";

import { useChoice } from "./choice";
import { passes } from "./passes";
import s from "./pricing-gym.module.css";

const rows: [string, string, string, string][] = [
  [
    "Who can use it?",
    "You and anyone you bring. Two people on one day take two visits.",
    "Only you. Your photo is on the pass.",
    "Only you, and a friend on the first Sunday of every month.",
  ],
  [
    "Are classes in it?",
    "A class takes one visit, the same as the gym floor.",
    "Yes. A class and the gym on one day count as one visit.",
    "Yes, and you can book three weeks ahead instead of one.",
  ],
  [
    "How long does it last?",
    "Twelve months from the day you buy it.",
    "Until you stop it. It renews on the same date each month.",
    "One year. We write to you 30 days before it ends and it does not renew by itself.",
  ],
  [
    "What if I come less?",
    "Then you simply use the book more slowly.",
    "The price stays the same. Visits do not move to the next month.",
    "The price stays the same. You can freeze it if you are away.",
  ],
];

export function Compare() {
  const { best } = useChoice();
  return (
    <section className={s.compare} id="compare" aria-labelledby="compare-title">
      <h2 id="compare-title">What you get, in words</h2>
      <table>
        <thead>
          <tr>
            <td />
            {passes.map((p) => (
              <th key={p.id} scope="col" data-best={p.id === best}>
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([question, ...answers]) => (
            <tr key={question}>
              <th scope="row">{question}</th>
              {passes.map((p, i) => (
                <td key={p.id} data-name={p.name} data-best={p.id === best}>
                  {answers[i]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
