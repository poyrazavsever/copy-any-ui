import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import s from "./dash-automation.module.css";
import { FORK, type Step, type Test, TRIGGER, textFor, words } from "./data";
import type { RuleBook } from "./use-rule";

/** A word in the sentence that opens a list of other words. */
function Word<T extends string>({
  name,
  value,
  all,
  show = (x) => x,
  onChange,
}: {
  name: string;
  value: T;
  all: readonly T[];
  show?: (x: T) => string;
  onChange: (x: T) => void;
}) {
  return (
    <select
      className={s.word}
      aria-label={name}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
    >
      {all.map((x) => (
        <option key={x} value={x}>
          {show(x)}
        </option>
      ))}
    </select>
  );
}

/** A number in the sentence. */
function Amount({
  name,
  value,
  most,
  onChange,
}: {
  name: string;
  value: number;
  most: number;
  onChange: (n: number) => void;
}) {
  return (
    <input
      className={s.word}
      aria-label={name}
      type="number"
      inputMode="numeric"
      min={1}
      max={most}
      value={value || ""}
      style={{ width: `${Math.max(2, String(value).length) + 0.9}ch` }}
      onChange={(e) =>
        onChange(Math.max(0, Math.min(most, Math.floor(Number(e.target.value) || 0))))
      }
      onBlur={() => value < 1 && onChange(1)}
    />
  );
}

const abouts: Record<Test["about"], string> = {
  amount: "the order is over",
  plants: "it has more plants than",
  new: "the customer is new",
};

function Sentence({ step, onChange }: { step: Step; onChange: (x: Step) => void }) {
  if (step.kind === "write")
    return (
      <>
        Write{" "}
        <Word
          name="What to write"
          value={step.what}
          all={words.write}
          onChange={(what) => onChange({ ...step, what, text: textFor(what) })}
        />{" "}
        to{" "}
        <Word
          name="To whom"
          value={step.to}
          all={words.to}
          onChange={(to) => onChange({ ...step, to })}
        />
      </>
    );
  if (step.kind === "wait")
    return (
      <>
        Wait{" "}
        <Amount
          name="How long"
          value={step.many}
          most={60}
          onChange={(many) => onChange({ ...step, many })}
        />{" "}
        <Word
          name="Unit"
          value={step.unit}
          all={words.unit}
          show={(u) => (step.many === 1 ? u.slice(0, -1) : u)}
          onChange={(unit) => onChange({ ...step, unit })}
        />
      </>
    );
  if (step.kind === "pack")
    return (
      <>
        Put{" "}
        <Word
          name="What to put in"
          value={step.what}
          all={words.pack}
          onChange={(what) => onChange({ ...step, what })}
        />{" "}
        in the parcel
      </>
    );
  return (
    <>
      Mark the parcel as{" "}
      <Word
        name="Mark"
        value={step.as}
        all={words.mark}
        onChange={(as) => onChange({ ...step, as })}
      />
    </>
  );
}

/** The chosen step as a sentence to fill in. */
export function Settings({ book }: { book: RuleBook }) {
  const { rule, chosen, step, setRule } = book;
  const test = rule.test;
  const setTest = (next: Partial<Test>) => setRule((r) => ({ ...r, test: { ...r.test, ...next } }));

  return (
    <section className={s.settings} aria-label="The chosen step">
      <p className={s.fill}>
        {chosen === TRIGGER && (
          <>
            When an order comes in from{" "}
            <Word
              name="Where the order comes from"
              value={rule.source}
              all={words.source}
              onChange={(source) => setRule((r) => ({ ...r, source }))}
            />
          </>
        )}
        {chosen === FORK && (
          <>
            If{" "}
            <Word
              name="What to look at"
              value={test.about}
              all={["amount", "plants", "new"]}
              show={(x) => abouts[x]}
              onChange={(about) => setTest({ about })}
            />
            {test.about === "amount" && (
              <>
                {" "}
                €
                <Amount
                  name="Amount in euros"
                  value={test.amount}
                  most={999}
                  onChange={(amount) => setTest({ amount })}
                />
              </>
            )}
            {test.about === "plants" && (
              <>
                {" "}
                <Amount
                  name="Number of plants"
                  value={test.plants}
                  most={99}
                  onChange={(plants) => setTest({ plants })}
                />
              </>
            )}
            , take the way of Yes. If not, the way of No.
          </>
        )}
        {step && <Sentence step={step} onChange={book.change} />}
      </p>
      {step?.kind === "write" && (
        <label className={s.letter}>
          <span className={s.hidden}>The words</span>
          <textarea
            rows={3}
            value={step.text}
            onChange={(e) => book.change({ ...step, text: e.target.value })}
          />
        </label>
      )}
      {step ? (
        <div className={s.hands}>
          <button
            type="button"
            disabled={!book.canMove(step.id, -1)}
            onClick={() => book.move(step.id, -1)}
          >
            <ArrowUp size={18} aria-hidden="true" />
            Up
          </button>
          <button
            type="button"
            disabled={!book.canMove(step.id, 1)}
            onClick={() => book.move(step.id, 1)}
          >
            <ArrowDown size={18} aria-hidden="true" />
            Down
          </button>
          <button type="button" onClick={() => book.remove(step.id)}>
            <Trash2 size={18} aria-hidden="true" />
            Remove
          </button>
        </div>
      ) : (
        <p className={s.stays}>
          {chosen === TRIGGER ? "Every rule starts with this step." : "The two ways part here."}
        </p>
      )}
    </section>
  );
}
