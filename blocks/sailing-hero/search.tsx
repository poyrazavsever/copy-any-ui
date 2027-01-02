"use client";

import { ArrowRight, ChevronDown, Minus, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { BoatDialog } from "./boat-dialog";
import { findBoats, nearestFreeWeek, people, pounds, type Search, weeks } from "./fleet";
import styles from "./sailing-hero.module.css";

/** Week, people and skipper. The boats left and the lowest price follow at once. */
export function SearchBar() {
  const [search, setSearch] = useState<Search>({ week: 6, people: 4, skipper: true });
  const dialog = useRef<HTMLDialogElement>(null);
  const change = (part: Partial<Search>) => setSearch((old) => ({ ...old, ...part }));

  const offers = findBoats(search);
  const free = offers.length ? undefined : nearestFreeWeek(search);

  return (
    <>
      <form
        className={styles.search}
        aria-label="Find your week on a boat"
        onSubmit={(e) => {
          e.preventDefault();
          if (offers.length) dialog.current?.showModal();
          else if (free) change({ week: free.id });
        }}
      >
        <div className={styles.field}>
          <label htmlFor="sail-week">Week in 2027</label>
          <span className={styles.select}>
            <select
              id="sail-week"
              value={search.week}
              onChange={(e) => change({ week: Number(e.target.value) })}
            >
              {weeks.map((week) => (
                <option key={week.id} value={week.id}>
                  {week.label}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" size={20} strokeWidth={1.75} />
          </span>
        </div>

        <fieldset className={styles.field}>
          <legend>People</legend>
          <span className={styles.stepper}>
            <button
              type="button"
              aria-label="One fewer"
              disabled={search.people <= people.min}
              onClick={() => change({ people: search.people - 1 })}
            >
              <Minus aria-hidden="true" size={18} />
            </button>
            <output aria-live="polite">{search.people}</output>
            <button
              type="button"
              aria-label="One more"
              disabled={search.people >= people.max}
              onClick={() => change({ people: search.people + 1 })}
            >
              <Plus aria-hidden="true" size={18} />
            </button>
          </span>
        </fieldset>

        <fieldset className={styles.field}>
          <legend>Skipper</legend>
          <span className={styles.choice}>
            {[
              { label: "With", value: true },
              { label: "Without", value: false },
            ].map((option) => (
              <label key={option.label}>
                <input
                  type="radio"
                  name="skipper"
                  checked={search.skipper === option.value}
                  onChange={() => change({ skipper: option.value })}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </span>
        </fieldset>

        <p className={styles.result} aria-live="polite">
          {offers.length ? (
            <>
              <span>
                {offers.length} {offers.length === 1 ? "boat" : "boats"} left
              </span>
              <strong>from {pounds(offers[0].total)}</strong>
            </>
          ) : (
            <>
              <span>No boat left that week</span>
              <strong>{free ? free.label : "Please call us"}</strong>
            </>
          )}
        </p>

        <button type="submit" className={styles.go}>
          {offers.length ? "See the boats" : "Take this week"}
          <ArrowRight aria-hidden="true" size={20} strokeWidth={2} />
        </button>
      </form>

      <BoatDialog ref={dialog} search={search} offers={offers} />
    </>
  );
}
