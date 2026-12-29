"use client";

import { Printer } from "lucide-react";
import s from "./barber-kids.module.css";
import { Sitter } from "./drawings";
import { useShop } from "./shop";

/** Printed on its side, without the browser's own margins. */
const PAGE = "@page { size: landscape; margin: 0 }";

export function Diploma() {
  const { kids, change } = useShop();
  const { name, chair, cut } = kids[0];
  const shown = name.trim();

  return (
    <section className={s.diploma} id="diploma" aria-labelledby="diploma-title">
      <style>{PAGE}</style>
      <div className={s.diplomaText}>
        <h2 id="diploma-title">Brave gets it in writing</h2>
        <p>
          Everyone who climbs out of a chair takes a diploma home. Wriggling counts as sitting
          still. If yours met a puddle on the way, print another one here.
        </p>
        <label className={s.field}>
          Name on the diploma
          <input
            value={name}
            maxLength={18}
            autoComplete="off"
            onChange={(e) => change(0, { name: e.target.value })}
          />
        </label>
        <button type="button" className={s.button} onClick={() => window.print()}>
          <Printer size={20} aria-hidden="true" /> Print the diploma
        </button>
      </div>
      <div className={s.sheet} role="img" aria-label={`Diploma for ${shown || "a brave child"}`}>
        <div className={s.sheetText} aria-hidden="true">
          <p className={s.sheetTitle}>Diploma</p>
          <p className={s.sheetName} data-long={shown.length > 10 || undefined}>
            {shown || "\u00a0"}
          </p>
          <p>
            sat in the {chair}, had the {cut}, and was very nearly still for twenty whole minutes.
          </p>
          <p className={s.sign}>
            <span>Your barber</span>
            <span>Date</span>
          </p>
        </div>
        <div className={s.sheetArt} aria-hidden="true">
          <Sitter chair={chair} cut={cut} />
        </div>
      </div>
    </section>
  );
}
