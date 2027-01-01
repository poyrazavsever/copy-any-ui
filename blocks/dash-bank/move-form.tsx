import { type FormEvent, useEffect, useState } from "react";
import s from "./dash-bank.module.css";
import { type AccountId, accounts, type Balances, nameOf, pounds } from "./data";
import type { Move } from "./strips";

const write = (pence: number) => (pence % 100 ? (pence / 100).toFixed(2) : `${pence / 100}`);
const read = (text: string) => {
  const clean = text.replace(/[£,\s]/g, "");
  return /^\d+(\.\d{1,2})?$/.test(clean) ? Math.round(Number(clean) * 100) : 0;
};

export function MoveForm({
  balances,
  move,
  last,
  onMove,
  onSend,
  onUndo,
}: {
  balances: Balances;
  move: Move;
  last?: Move & { id: number };
  onMove: (move: Move) => void;
  onSend: () => boolean;
  onUndo: () => void;
}) {
  const [text, setText] = useState(write(move.amount));
  const [wrong, setWrong] = useState("");

  // The strips change the same amount: write it here, but never while it means what was typed.
  useEffect(() => {
    setText((now) => (read(now) === move.amount ? now : write(move.amount)));
  }, [move.amount]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const amount = read(text);
    if (!amount) setWrong("Write an amount, such as 50 or 12.50.");
    else if (amount > balances[move.from])
      setWrong(`There is ${pounds(balances[move.from])} in ${nameOf(move.from)}.`);
    else {
      setWrong("");
      onSend();
    }
  };
  const pick = (side: "from" | "to", id: AccountId) => {
    const far = side === "from" ? "to" : "from";
    onMove({ ...move, [side]: id, ...(move[far] === id && { [far]: move[side] }) });
    setWrong("");
  };
  const choice = (side: "from" | "to") => (
    <select
      aria-label={side === "from" ? "From account" : "To account"}
      value={move[side]}
      onChange={(e) => pick(side, e.target.value as AccountId)}
    >
      {accounts.map((a) => (
        <option key={a.id} value={a.id}>
          {a.name}
        </option>
      ))}
    </select>
  );

  return (
    <form className={s.move} onSubmit={send} noValidate>
      <div className={s.fields}>
        <label className={s.sum}>
          <span className={s.hidden}>Amount in pounds</span>
          <span aria-hidden="true">£</span>
          <input
            inputMode="decimal"
            autoComplete="off"
            value={text}
            aria-invalid={!!wrong}
            onChange={(e) => {
              setText(e.target.value);
              setWrong("");
              onMove({ ...move, amount: read(e.target.value) });
            }}
          />
        </label>
        <span>from</span>
        {choice("from")}
        <span>to</span>
        {choice("to")}
        <button type="submit">Move money</button>
      </div>
      <p className={s.result} role="status" data-wrong={!!wrong}>
        {wrong ||
          (last
            ? `${pounds(last.amount)} moved from ${nameOf(last.from)} to ${nameOf(last.to)}.`
            : "Or press on a strip to cut a piece off, and drag it to another account.")}
        {last && !wrong && (
          <button type="button" onClick={onUndo}>
            Undo
          </button>
        )}
      </p>
    </form>
  );
}
