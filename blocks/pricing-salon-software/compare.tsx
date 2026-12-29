"use client";

import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import s from "./pricing-salon-software.module.css";
import { useSalon } from "./salon";
import { type ExtraId, extras, plans, pounds } from "./sums";

type Line = { name: string; cells: (string | true)[] };
type Row = Line | { extra: ExtraId };

/* Prices of extras are never typed here: a row with `extra` reads them from sums.ts. */
const topics: { name: string; rows: Row[] }[] = [
  {
    name: "Diary",
    rows: [
      { name: "Appointments", cells: ["No limit", "No limit", "No limit"] },
      { name: "Your own booking page", cells: [true, true, true] },
      { name: "Waiting list for free gaps", cells: [true, true, true] },
      { extra: "reminders" },
      { extra: "photos" },
    ],
  },
  {
    name: "Money",
    rows: [
      { name: "Deposits for long appointments", cells: [true, true, true] },
      { name: "Export for your accountant", cells: [true, true, true] },
      { extra: "till" },
      { extra: "stock" },
    ],
  },
  {
    name: "Team",
    rows: [
      { name: "Chairs", cells: ["Up to 4", "Up to 12", "No limit"] },
      { name: "Logins", cells: ["No limit", "No limit", "No limit"] },
      { name: "Salons on one account", cells: ["1", "1", "3"] },
      { extra: "rota" },
    ],
  },
  {
    name: "Help",
    rows: [
      { name: "Email answered", cells: ["Next day", "Same day", "Same day"] },
      { name: "Phone, Tuesday to Saturday", cells: ["No", true, true] },
      { name: "Moving your client list", cells: ["Guide", "We do it", "We do it"] },
    ],
  },
];

export function Compare() {
  const { best, times, period } = useSalon();
  const [open, setOpen] = useState<string[]>(["Diary"]);
  const all = open.length === topics.length;

  const line = (row: Row): Line => {
    if (!("extra" in row)) return row;
    const extra = extras.find((e) => e.id === row.extra) ?? extras[0];
    const price = `${pounds(extra.price * times)}${extra.perChair ? " a chair" : ""}`;
    return { name: extra.name, cells: plans.map((p) => p.has.includes(extra.id) || price) };
  };

  const fold = (name: string) =>
    setOpen((was) => (was.includes(name) ? was.filter((n) => n !== name) : [...was, name]));

  return (
    <>
      <button
        type="button"
        className={s.foldAll}
        onClick={() => setOpen(all ? [] : topics.map((t) => t.name))}
      >
        {all ? "Close all topics" : "Open all topics"}
      </button>
      <table className={s.table}>
        <caption className={s.hidden}>What is in each plan, by topic</caption>
        <thead>
          <tr>
            <td>Prices a {period}</td>
            {plans.map((p) => (
              <th key={p.id} scope="col" data-best={p.id === best.id}>
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        {topics.map((topic) => {
          const shown = open.includes(topic.name);
          return (
            <tbody key={topic.name}>
              <tr className={s.topic}>
                <th colSpan={4} scope="rowgroup">
                  <button type="button" aria-expanded={shown} onClick={() => fold(topic.name)}>
                    {topic.name}
                    <span>{topic.rows.length} lines</span>
                    <ChevronDown size={22} aria-hidden="true" />
                  </button>
                </th>
              </tr>
              {shown &&
                topic.rows.map(line).map((row) => (
                  <tr key={row.name} className={s.line}>
                    <th scope="row">{row.name}</th>
                    {row.cells.map((cell, i) => (
                      <td key={plans[i].id} data-best={plans[i].id === best.id}>
                        {cell === true ? (
                          <>
                            <Check size={20} strokeWidth={2.5} aria-hidden="true" />
                            <span className={s.hidden}>Included</span>
                          </>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          );
        })}
      </table>
    </>
  );
}
