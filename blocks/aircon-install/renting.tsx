"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./aircon-install.module.css";
import { useRoom } from "./room-context";

const ASKS = [
  "one hole of 65 mm through the outside wall, sealed around the pipes",
  "an outdoor unit of about 80 × 55 × 30 cm, on a wall bracket or on the ground",
  "a covered pipe between the two, up to 4 m long",
  "a new electrical connection, made and certified by a registered electrician",
  "a small drain for water, led to a gutter or gully",
];

export function Renting() {
  const { result } = useRoom();
  const letter = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const intro = `I would like to have one air conditioning unit (${result.unit.kw.toFixed(1)} kW) fitted in my home, at my own cost. For this I ask your written permission for:`;
  const outro =
    "When I move out, the unit can stay, or the fitter takes it away and closes, plasters and paints the hole for £180, which I will pay.";

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(""), 4000);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    const text = [
      "Dear landlord,",
      intro,
      ASKS.map((ask) => `- ${ask}`).join("\n"),
      outro,
      "Kind regards,",
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied("yes");
    } catch {
      /* No clipboard here: select the letter so it can be copied by hand. */
      if (letter.current) getSelection()?.selectAllChildren(letter.current);
      setCopied("no");
    }
  }

  return (
    <section className={s.renting} id="renting" aria-labelledby="renting-title">
      <div className={s.rentingText}>
        <h2 id="renting-title">Renting? Ask for these five things.</h2>
        <p>
          Fitting changes the building, so get a yes in writing before you book. Your landlord does
          not have to agree, and your tenancy agreement may already say something about it.
        </p>
        <p>
          In a flat, the freeholder may need to agree as well. An outdoor unit can also need
          planning permission, above all on flats, listed buildings and in conservation areas. Ask
          your council first.
        </p>
      </div>
      <div className={s.letter}>
        <div ref={letter}>
          <p>Dear landlord,</p>
          <p>{intro}</p>
          <ol>
            {ASKS.map((ask) => (
              <li key={ask}>{ask}</li>
            ))}
          </ol>
          <p>{outro}</p>
          <p>Kind regards,</p>
        </div>
        <button type="button" className={s.buttonLine} onClick={copy}>
          {copied === "yes" ? (
            <Check aria-hidden="true" size={18} />
          ) : (
            <Copy aria-hidden="true" size={18} />
          )}
          <span aria-live="polite">
            {copied === "yes"
              ? "Letter copied"
              : copied === "no"
                ? "Selected, copy it now"
                : "Copy the letter"}
          </span>
        </button>
      </div>
    </section>
  );
}
