import { ChevronDown } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import s from "./lets-talk.module.css";
import type { Field, Message } from "./message";
import { PLACES, WISHES } from "./office";

type Props = {
  message: Message;
  /** Left out: the sentence is only printed, for the paper that folds. */
  onChange?: (field: Field, value: string) => void;
  wrong?: Field[];
};

const HINT: Record<Field, string> = {
  name: "your name",
  place: "",
  size: "120",
  town: "town or village",
  wish: "",
  email: "your email",
};

const LABEL: Record<Field, string> = {
  name: "Your name",
  place: "What kind of place it is",
  size: "Its size in square metres",
  town: "Town or village",
  wish: "What you would like",
  email: "Your email",
};

const INPUT = {
  name: { type: "text", autoComplete: "name", inputMode: "text", maxLength: 60 },
  size: { type: "text", autoComplete: "off", inputMode: "decimal", maxLength: 9 },
  town: { type: "text", autoComplete: "address-level2", inputMode: "text", maxLength: 60 },
  email: { type: "email", autoComplete: "email", inputMode: "email", maxLength: 90 },
} as const;

function Words({ children }: { children: string }) {
  return children.split(" ").map((word, index) => (
    // biome-ignore lint/suspicious/noArrayIndexKey: the words never change
    <Fragment key={`${word}-${index}`}>
      <span className={s.word} data-token="">
        {word}
      </span>{" "}
    </Fragment>
  ));
}

export function Sentence({ message, onChange, wrong = [] }: Props) {
  const gap = (field: Field, after: ReactNode, options?: string[]) => {
    const bad = wrong.includes(field);
    const shared = {
      id: `lets-talk-${field}`,
      name: field,
      value: message[field],
      className: s.control,
      "aria-label": LABEL[field],
      "aria-invalid": bad || undefined,
      "aria-describedby": bad ? `lets-talk-${field}-wrong` : undefined,
    };
    return (
      <>
        <span className={s.hold} data-token="">
          <span className={s.gap} data-bad={bad || undefined} data-pick={options ? "" : undefined}>
            <span className={s.sheet} data-sheet="" />
            <span className={onChange ? s.measure : s.printed} aria-hidden="true">
              {message[field] || HINT[field]}
            </span>
            {onChange && options && (
              <>
                <select {...shared} onChange={(event) => onChange(field, event.target.value)}>
                  {options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <ChevronDown className={s.chevron} aria-hidden="true" strokeWidth={2.4} />
              </>
            )}
            {onChange && field in INPUT && (
              <input
                {...shared}
                {...INPUT[field as keyof typeof INPUT]}
                placeholder={HINT[field]}
                spellCheck={false}
                aria-required="true"
                onChange={(event) => onChange(field, event.target.value)}
              />
            )}
          </span>
          {after}
        </span>{" "}
      </>
    );
  };

  return (
    <div className={s.sentence}>
      <Words>Hello, I am</Words>
      {gap("name", ".")}
      <Words>I have</Words>
      {gap("place", null, PLACES)}
      <Words>of</Words>
      {gap("size", <span className={s.unit}>m²</span>)}
      <Words>in</Words>
      {gap("town", ",")}
      <Words>and would like</Words>
      {gap(
        "wish",
        ".",
        WISHES.map((item) => item.wish),
      )}
      <Words>Please write to me at</Words>
      {gap("email", ".")}
    </div>
  );
}
