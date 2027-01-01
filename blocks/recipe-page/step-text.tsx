import { parts, type Step } from "./recipe";
import s from "./recipe-page.module.css";
import { Roll } from "./roll";

/** A step in words, with the amounts for this many people set bold. */
export function StepText({ step, people }: { step: Step; people: number }) {
  return (
    <>
      {parts(step.text, people).map((part) =>
        part.amount ? (
          <strong key={part.key} className={s.textAmount}>
            <Roll text={part.text} />
          </strong>
        ) : (
          <span key={part.key}>{part.text}</span>
        ),
      )}
      {step.crowd && people >= step.crowd.from && <span> {step.crowd.text}</span>}
    </>
  );
}
