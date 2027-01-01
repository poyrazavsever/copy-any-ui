import { Check } from "lucide-react";
import s from "./dash-proofs.module.css";
import type { Choice } from "./use-choice";

/** Choose and unsure, for one picture. */
export function Actions({
  id,
  choice,
  locked,
  onChoose,
  onDoubt,
}: {
  id: string;
  choice: Choice;
  locked: boolean;
  onChoose: () => void;
  onDoubt: () => void;
}) {
  const chosen = choice.isChosen(id);
  return (
    <div className={s.actions}>
      <button
        type="button"
        className={s.choose}
        aria-pressed={chosen}
        disabled={locked}
        onClick={onChoose}
      >
        {chosen && <Check size={19} strokeWidth={2.6} aria-hidden="true" />}
        {chosen ? "Chosen" : "Choose"}
      </button>
      <button type="button" aria-pressed={choice.isUnsure(id)} disabled={locked} onClick={onDoubt}>
        Unsure
      </button>
    </div>
  );
}
