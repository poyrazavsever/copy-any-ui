import { ArrowRight } from "lucide-react";
import s from "./faq-split.module.css";
import { Found } from "./found";
import { person, type Question } from "./questions";

export type Vote = "yes" | "no";

type Props = {
  question: Question;
  words: string;
  vote?: Vote;
  onVote: (vote: Vote) => void;
};

export function Answer({ question, words, vote, onVote }: Props) {
  return (
    <div className={s.answer} id={`answer-${question.id}`}>
      <div className={s.answerIn}>
        <p className={s.short}>
          <Found text={question.short} words={words} />
        </p>
        <div className={s.more}>
          {question.more.map((text) => (
            <p key={text}>
              <Found text={text} words={words} />
            </p>
          ))}
        </div>
        <div className={s.after}>
          <a className={s.link} href={question.link.href}>
            {question.link.label}
            <ArrowRight aria-hidden="true" size={20} />
          </a>
          <fieldset className={s.vote}>
            <legend className={s.hidden}>Did this answer help?</legend>
            <span role="status">
              {vote === "yes" && "Good to know, thanks."}
              {vote === "no" && `Sorry. ${person.name.split(" ")[0]} can help by phone.`}
              {!vote && "Did this help?"}
            </span>
            <button type="button" aria-pressed={vote === "yes"} onClick={() => onVote("yes")}>
              Yes
            </button>
            <button type="button" aria-pressed={vote === "no"} onClick={() => onVote("no")}>
              No
            </button>
          </fieldset>
        </div>
      </div>
    </div>
  );
}
