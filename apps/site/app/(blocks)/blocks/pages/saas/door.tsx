"use client";

import { useState } from "react";
import s from "./saas.module.css";

/** Closing form. Sending it opens the clubhouse door. */
export function Door() {
  const [club, setClub] = useState("");
  const [open, setOpen] = useState(false);
  const sign = club.trim() || "Your club";

  return (
    <section className={s.start} id="start" aria-labelledby="start-title">
      <div>
        <h2 id="start-title">{open ? "Come on in" : "Open up on Monday"}</h2>
        {open ? (
          <div role="status">
            <p>
              {sign} has a desk. The first door code is in your inbox, and the next thirty days are
              free whatever your size.
            </p>
            <button type="button" className={s.link} onClick={() => setOpen(false)}>
              Close the door again
            </button>
          </div>
        ) : (
          <>
            <p>Thirty days free, no card needed. It takes one evening to move a club in.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setOpen(true);
              }}
            >
              <label>
                Club name
                <input
                  name="club"
                  required
                  maxLength={18}
                  value={club}
                  onChange={(e) => setClub(e.target.value)}
                  placeholder="Marsh Lane Rowing"
                />
              </label>
              <label>
                Your email
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@club.org"
                />
              </label>
              <button type="submit" className={s.button}>
                Try it free
              </button>
            </form>
          </>
        )}
      </div>
      <svg
        className={s.house}
        viewBox="0 0 620 470"
        data-open={open || undefined}
        aria-hidden="true"
      >
        <path className={s.floor} d="M20 438l70-12 440-6 66 12-30 14 20 10-160 8-340-6 24-10z" />
        <path className={s.white} d="M80 196h460v240H80z" />
        <path className={s.roof} d="M46 200 120 76h380l74 124z" />
        <path
          className={s.boards}
          d="M80 238h144M80 280h144M80 322h144M80 364h144M80 402h144M372 402h168M372 364h168M372 238h168"
        />
        <path className={s.white} d="M186 108h248v50H186z" />
        <text x="310" y="142" textAnchor="middle" textLength={sign.length > 14 ? 226 : undefined}>
          {sign}
        </text>
        <path className={s.inside} d="M238 226h120v210H238z" />
        <path
          className={s.trophy}
          d="M274 338h76M296 290h30v12c0 11-6 17-15 17s-15-6-15-17zM311 319v18M300 338h22M296 295h-9c0 9 4 13 10 13M326 295h9c0 9-4 13-10 13"
        />
        <g className={s.leaf}>
          <path data-fill="coral" d="M238 226h120v210H238z" />
          <path d="M256 246h84v66h-84zM256 330h84v84h-84z" />
          <circle className={s.white} cx="344" cy="336" r="6" />
        </g>
        <path className={s.white} d="M408 262h104v82H408z" />
        <path data-fill="sky" d="M414 268h92v70h-92z" />
        <path d="M460 264v78M410 303h100" />
        <path className={s.white} d="M376 312h20v32h-20z" />
        <circle className={s.lamp} cx="386" cy="320" r="3.5" />
        <path d="M382 330h8M382 337h8" />
        <path className={s.white} d="M224 436h148v12H224z" />
        <path
          className={s.solid}
          d="M120 404c-10-30-26-34-34-44 20 0 32 12 38 26 0-24 2-42 12-58 6 20 4 40 0 60 8-14 18-22 34-22-14 10-22 22-26 38z"
        />
        <path className={s.white} d="M104 402h50l-6 34h-38z" />
        <path className={s.white} d="M548 180 566 440M538 176l22-2 4 44-22 2z" />
      </svg>
    </section>
  );
}
