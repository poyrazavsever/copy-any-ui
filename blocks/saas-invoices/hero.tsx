"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  AMOUNT,
  addDays,
  DRAFTS,
  type Draft,
  invoiceNo,
  LIST,
  longDate,
  pounds,
  type Sent,
  type Status,
  shortDate,
  TODAY,
  toPence,
  totals,
} from "./data";
import { foldInto } from "./fold";
import s from "./saas-invoices.module.css";

const LONGEST_LIST = 5;

/** Tabular figures are all one width, the point is about half of it. */
function amountWidth(text: string) {
  const shown = text || "0.00";
  const points = shown.includes(".") ? 1 : 0;
  return `${((shown.length - points) * 0.62 + points * 0.34).toFixed(2)}em`;
}

function statusText(row: Sent) {
  if (row.status === "paid") return `Paid ${shortDate(row.paidOn ?? TODAY)}`;
  return row.status === "opened" ? "Opened" : "Sent";
}

function Choice({
  legend,
  name,
  options,
  unit,
  value,
  onPick,
}: {
  legend: string;
  name: string;
  options: number[];
  unit: string;
  value: number;
  onPick: (value: number) => void;
}) {
  return (
    <fieldset className={s.choice}>
      <legend className={s.hidden}>{legend}</legend>
      {options.map((o) => (
        <label key={o}>
          <input type="radio" name={name} checked={o === value} onChange={() => onPick(o)} />
          <span>
            {o}
            {unit}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function Hero() {
  const [draft, setDraft] = useState<Draft>(DRAFTS[0] as Draft);
  const [no, setNo] = useState(42);
  const [rows, setRows] = useState(LIST);
  const [problem, setProblem] = useState("");
  const [news, setNews] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      stop.current?.();
      timers.current.forEach(clearTimeout);
      timers.current = [];
    },
    [],
  );

  const sum = totals(
    draft.lines.map((l) => l.amount),
    draft.rate,
  );
  const due = addDays(TODAY, draft.terms);

  const change = (next: Partial<Draft>) => {
    setProblem("");
    setDraft((d) => ({ ...d, ...next }));
  };
  const changeLine = (id: string, next: { text?: string; amount?: string }) =>
    change({ lines: draft.lines.map((l) => (l.id === id ? { ...l, ...next } : l)) });

  const mark = (which: number, status: Status, text: string) => {
    setRows((all) =>
      all.map((r) => (r.no === which ? { ...r, status, paidOn: addDays(TODAY, 1) } : r)),
    );
    setNews(text);
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const client = draft.client.trim();
    const field = (id: string) => sheet.current?.querySelector<HTMLInputElement>(`#${id}`)?.focus();
    if (!client) {
      setProblem("Who is the invoice for?");
      field("invoice-client");
      return;
    }
    if (!sum.net) {
      setProblem("Add an amount to one of the lines.");
      field("invoice-amount-first");
      return;
    }

    // Pressing Send again while a sheet is still in the air simply lands it.
    stop.current?.();
    stop.current = null;
    const row: Sent = { no, client, due, total: sum.total, status: "sent" };
    const fold = foldInto(stage.current, layer.current, sheet.current);
    flushSync(() => {
      setRows((all) => [row, ...all].slice(0, LONGEST_LIST));
      setDraft(DRAFTS[(no - 41) % DRAFTS.length] as Draft);
      setNo(no + 1);
      setNews(`Invoice ${invoiceNo(no)} sent to ${client}.`);
    });
    if (list.current) stop.current = fold(list.current);

    timers.current.push(
      window.setTimeout(() => mark(no, "opened", `${client} opened the invoice.`), 2700),
      window.setTimeout(() => mark(no, "paid", `${client} paid ${pounds(row.total)}.`), 4700),
    );
  };

  return (
    <section className={s.hero} id="top">
      <div className={s.stage} ref={stage}>
        <form className={s.desk} onSubmit={send} noValidate>
          <h1>Invoice done before the kettle boils.</h1>

          <div className={s.sheet} ref={sheet}>
            <div className={s.sheetTop}>
              <p>
                Invoice <b>{invoiceNo(no)}</b>
              </p>
              <p>Mara Quill, signwriter</p>
            </div>

            <div className={s.client}>
              <label htmlFor="invoice-client">For</label>
              <input
                id="invoice-client"
                value={draft.client}
                onChange={(e) => change({ client: e.target.value })}
                placeholder="Client name"
                maxLength={40}
                autoComplete="off"
                spellCheck={false}
              />
            </div>

            {draft.lines.map((line) => (
              <div className={s.line} key={line.id}>
                <input
                  aria-label={`What the ${line.id} line is for`}
                  value={line.text}
                  onChange={(e) => changeLine(line.id, { text: e.target.value })}
                  placeholder="What you did"
                  maxLength={60}
                  autoComplete="off"
                />
                <label className={s.amount}>
                  <span aria-hidden="true">£</span>
                  <input
                    id={`invoice-amount-${line.id}`}
                    aria-label={`Amount of the ${line.id} line in pounds`}
                    value={line.amount}
                    style={{ width: amountWidth(line.amount) }}
                    inputMode="decimal"
                    placeholder="0.00"
                    autoComplete="off"
                    onChange={(e) =>
                      AMOUNT.test(e.target.value) && changeLine(line.id, { amount: e.target.value })
                    }
                    onBlur={() =>
                      line.amount &&
                      changeLine(line.id, {
                        amount: pounds(toPence(line.amount)).replace(/[£,]/g, ""),
                      })
                    }
                  />
                </label>
              </div>
            ))}

            <div className={s.setting}>
              <span aria-hidden="true">VAT</span>
              <Choice
                legend="VAT rate"
                name="invoice-vat"
                options={[0, 5, 20]}
                unit="%"
                value={draft.rate}
                onPick={(rate) => change({ rate })}
              />
              <span className={s.figure}>{pounds(sum.vat)}</span>
            </div>
            <div className={s.setting}>
              <span aria-hidden="true">Days to pay</span>
              <Choice
                legend="Days to pay"
                name="invoice-terms"
                options={[7, 14, 30]}
                unit=""
                value={draft.terms}
                onPick={(terms) => change({ terms })}
              />
              <span className={s.figure}>
                <span className={s.wide}>due {longDate(due)}</span>
                <span className={s.slim}>{shortDate(due)}</span>
              </span>
            </div>

            <p className={s.total}>
              <span>Total</span>
              <output>{pounds(sum.total)}</output>
            </p>
          </div>

          <div className={s.act}>
            <p className={s.problem} role="alert">
              {problem}
            </p>
            <button type="submit" className={s.send}>
              Send invoice
            </button>
          </div>
        </form>

        <div className={s.outbox}>
          <div className={s.outboxHead}>
            <h2>Sent</h2>
            <p>Try it. In this demo, a day takes five seconds.</p>
          </div>
          <ul ref={list}>
            {rows.map((r) => (
              <li className={s.row} key={r.no} data-status={r.status}>
                <span className={s.rowNo}>{invoiceNo(r.no)}</span>
                <span className={s.rowClient}>{r.client}</span>
                <span className={s.rowDue}>due {shortDate(r.due)}</span>
                <span className={s.rowTotal}>{pounds(r.total)}</span>
                <span className={s.rowStatus}>
                  <span key={r.status}>{statusText(r)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className={s.hidden} aria-live="polite">
            {news}
          </p>
        </div>
        <div className={s.layer} ref={layer} aria-hidden="true" />
      </div>
    </section>
  );
}
