"use client";

import { Scissors } from "lucide-react";
import { useContext, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext } from "./parts";

/*
 * Paper's settings, set as the subscription coupon at the back of a printed magazine: a dashed
 * "cut here" edge, fields that are ruled lines, tick boxes in type, and the price in figures.
 */

const TERMS = [
  { id: "year", label: "One year", note: "12 issues", price: "$48" },
  { id: "two", label: "Two years", note: "24 issues, save $12", price: "$84" },
  { id: "gift", label: "A gift", note: "12 issues to a friend", price: "$48" },
];

const EXTRAS = [
  { id: "print", label: "Print edition by post", on: true },
  { id: "digest", label: "The Sunday digest by email", on: true },
  { id: "archive", label: "The archive, back to 1998", on: false },
];

function Line({
  id,
  label,
  defaultValue,
  className,
}: {
  id: string;
  label: string;
  defaultValue: string;
  className?: string;
}) {
  return (
    <div className={cn("grid gap-0.5", className)}>
      <input
        id={id}
        defaultValue={defaultValue}
        className="border-0 border-b border-dotted border-foreground/50 bg-transparent px-0.5 pb-1 text-[17px] outline-none focus:border-solid focus:border-primary"
      />
      <label htmlFor={id} className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        {label}
      </label>
    </div>
  );
}

function Box({ on }: { on: boolean }) {
  return (
    <span
      aria-hidden
      className="grid size-[18px] shrink-0 place-items-center border border-foreground text-sm leading-none text-primary"
    >
      {on ? "✕" : ""}
    </span>
  );
}

export function PaperSettings() {
  const notify = useContext(NotifyContext);
  const [term, setTerm] = useState("year");
  const [extras, setExtras] = useState(() => Object.fromEntries(EXTRAS.map((e) => [e.id, e.on])));
  const price = TERMS.find((t) => t.id === term)?.price ?? "$48";

  return (
    <div className="mx-auto max-w-2xl">
      <div className="drape-enter text-center" style={at(0)}>
        <p className="text-[11px] tracking-[0.2em] text-primary uppercase">Subscriptions</p>
        <h3 className="mt-1 font-heading text-3xl font-semibold italic">Keep the Review coming</h3>
      </div>

      <div className="drape-enter relative mt-6" style={at(1)}>
        <Scissors
          className="absolute -top-2.5 left-6 size-4 -rotate-90 bg-background px-0.5 text-muted-foreground"
          aria-hidden
        />
        <div className="border-2 border-dashed border-foreground/40 p-5 @xl:p-7">
          <div className="grid gap-6 @2xl:grid-cols-[1fr_11rem]">
            <fieldset>
              <legend className="mb-2 text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                Please tick one
              </legend>
              <div className="grid">
                {TERMS.map((t) => (
                  <label
                    key={t.id}
                    className="flex cursor-pointer items-baseline gap-3 border-b border-foreground/15 py-2 last:border-0"
                  >
                    <input
                      type="radio"
                      name="paper-term"
                      value={t.id}
                      checked={term === t.id}
                      onChange={() => setTerm(t.id)}
                      className="peer sr-only"
                    />
                    <span className="self-center peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                      <Box on={term === t.id} />
                    </span>
                    <span className="text-[17px]">
                      {t.label}{" "}
                      <span className="text-sm text-muted-foreground italic">— {t.note}</span>
                    </span>
                    <span className="ml-auto font-heading text-lg tabular-nums">{t.price}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col items-center justify-center border-foreground/15 text-center @2xl:border-l @2xl:pl-6">
              <p className="text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                You pay
              </p>
              <p
                key={price}
                className="drape-swap font-heading text-5xl font-semibold tabular-nums"
              >
                {price}
              </p>
              <p className="mt-1 text-xs text-muted-foreground italic">Postage included</p>
            </div>
          </div>

          <div className="mt-7 grid gap-5 @xl:grid-cols-2">
            <Line id="paper-name" label="Full name" defaultValue="Ada Lovelace" />
            <Line id="paper-email" label="Email" defaultValue="ada@acme.com" />
            <Line
              id="paper-street"
              label="Street and number"
              defaultValue="12 St James's Square"
              className="@xl:col-span-2"
            />
            <Line id="paper-city" label="Town" defaultValue="London" />
            <Line id="paper-post" label="Postcode" defaultValue="SW1Y 4JH" />
          </div>

          <div className="mt-7 grid gap-1.5">
            {EXTRAS.map((e) => (
              <label key={e.id} className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={extras[e.id]}
                  onChange={() => {
                    setExtras((s) => ({ ...s, [e.id]: !s[e.id] }));
                    notify(`${e.label}: ${extras[e.id] ? "off" : "on"}`);
                  }}
                  className="peer sr-only"
                />
                <span className="peer-focus-visible:outline-2 peer-focus-visible:outline-ring">
                  <Box on={extras[e.id]} />
                </span>
                <span className="">{e.label}</span>
              </label>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-t border-foreground/15 pt-5">
            <p className="max-w-xs text-xs text-muted-foreground italic">
              Cancel whenever you like, by letter or by email. We will refund the issues you haven't
              had.
            </p>
            <ActionButton toast="Your coupon is in the post" done="Posted">
              Post the coupon
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  );
}
