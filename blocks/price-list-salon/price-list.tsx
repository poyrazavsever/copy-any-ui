"use client";

import { Plus, Printer, Search, X } from "lucide-react";
import { type CSSProperties, useRef, useState } from "react";
import { Booking } from "./booking";
import { Figure } from "./figure";
import s from "./price-list-salon.module.css";
import { columns, type Length, lengths, priceOf, spell, startWith } from "./services";

const every = columns
  .flat()
  .flatMap((group) => group.services.map((service) => ({ group, service })));
const joins = ["", ", ", " or "];

export function PriceList() {
  const [length, setLength] = useState<Length>("medium");
  const [student, setStudent] = useState(false);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<readonly string[]>(startWith);
  const dialog = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);

  const at = lengths.indexOf(length);
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (group: string, name: string) =>
    words.every((word) => `${group} ${name}`.toLowerCase().includes(word));

  const shown = columns
    .map((groups) =>
      groups
        .map((group) => ({
          group,
          found: group.services.filter((x) => matches(group.title, x.name)),
        }))
        .filter((x) => x.found.length > 0),
    )
    .filter((groups) => groups.length > 0);
  const count = shown.flat().reduce((sum, x) => sum + x.found.length, 0);

  const chosen = every
    .filter(({ service }) => picked.includes(service.id))
    .map(({ group, service }) => ({
      id: service.id,
      name: service.name,
      price: priceOf(group, service, at, student),
      minutes: service.minutes[at],
    }));
  const total = chosen.reduce((sum, x) => sum + x.price, 0);
  const minutes = chosen.reduce((sum, x) => sum + x.minutes, 0);

  const toggle = (id: string) =>
    setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

  return (
    <div className={s.list} data-length={length} data-student={student || undefined}>
      <header className={s.top}>
        <h2 className={s.title} id="price-list-title">
          Prices if your hair is
        </h2>
        <fieldset className={s.lengths}>
          <legend className={s.hidden}>Hair length</legend>
          {lengths.map((word, i) => (
            <span className={s.word} key={word}>
              <span className={s.join}>{joins[i]}</span>
              <label className={s.option}>
                <input
                  checked={length === word}
                  className={s.hidden}
                  name="hair-length"
                  onChange={() => setLength(word)}
                  type="radio"
                  value={word}
                />
                <span>{word}</span>
              </label>
            </span>
          ))}
        </fieldset>

        <div className={s.tools}>
          <button
            aria-checked={student}
            className={s.student}
            onClick={() => setStudent(!student)}
            role="switch"
            type="button"
          >
            <i aria-hidden="true" />
            <span className={s.offer}>
              Student price <small>20% off with a card, Tue to Thu</small>
            </span>
          </button>
          <div className={s.search}>
            <Search aria-hidden="true" size={20} strokeWidth={1.75} />
            <input
              aria-label="Search the price list"
              autoComplete="off"
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              ref={search}
              type="text"
              value={query}
            />
            {query && (
              <button
                aria-label="Clear the search"
                onClick={() => {
                  setQuery("");
                  search.current?.focus();
                }}
                type="button"
              >
                <X aria-hidden="true" size={20} strokeWidth={1.75} />
              </button>
            )}
          </div>
          <button className={s.print} onClick={() => window.print()} type="button">
            <Printer aria-hidden="true" size={20} strokeWidth={1.75} />
            Print
          </button>
        </div>
      </header>

      <p aria-live="polite" className={s.hidden}>
        {words.length > 0 && `${count} of ${every.length} services`}
      </p>

      <div className={s.columns}>
        {shown.map((groups) => (
          <div className={s.column} key={groups[0].group.id}>
            {groups.map(({ group, found }) => (
              <section aria-labelledby={`group-${group.id}`} className={s.group} key={group.id}>
                <h3 id={`group-${group.id}`}>{group.title}</h3>
                <ul>
                  {found.map((service, i) => (
                    <li key={service.id} style={{ "--n": i } as CSSProperties}>
                      <button
                        aria-pressed={picked.includes(service.id)}
                        className={s.row}
                        onClick={() => toggle(service.id)}
                        type="button"
                      >
                        <span className={s.name}>
                          {service.name}{" "}
                          <span className={s.time}>{spell(service.minutes[at])}</span>
                        </span>
                        <span aria-hidden="true" className={s.leader} />
                        <Figure
                          places={Math.max(...service.price) > 99 ? 3 : 2}
                          sign="£"
                          value={priceOf(group, service, at, student)}
                        />
                        <Plus aria-hidden="true" className={s.plus} size={20} strokeWidth={1.75} />
                      </button>
                      <span className={s.paper}>
                        {service.price.map((price, k) => (
                          <span key={lengths[k]}>£{price}</span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
                {group.note && <p className={s.note}>{group.note}</p>}
              </section>
            ))}
          </div>
        ))}
        {count === 0 && (
          <p className={s.none}>
            Nothing on the list for “{query.trim()}”. Ring 01632 960 688 and ask, we may still do
            it.
          </p>
        )}
      </div>

      <p className={s.paperNote}>
        The three prices are for short, medium and long hair. Students with a card pay 20% less,
        Tuesday to Thursday.
      </p>
      <footer className={s.foot}>
        <p>Gorsefield Hair, 9 Fuller’s Yard, Skelby</p>
        <p>Tuesday to Saturday, 9 to 6</p>
        <p>01632 960 688</p>
      </footer>

      <section aria-label="Your visit" className={s.bar}>
        <div className={s.total}>
          <Figure places={4} sign="£" value={total} />
        </div>
        <p className={s.sum}>
          <span className={s.clock}>
            <Figure places={2} value={Math.floor(minutes / 60)} /> h{" "}
            <Figure places={2} value={minutes % 60} /> min
          </span>
          <span className={s.names}>
            {chosen.length ? chosen.map((x) => x.name).join(", ") : "Tap a service to add it"}
          </span>
        </p>
        <button
          className={s.book}
          disabled={chosen.length === 0}
          onClick={() => dialog.current?.showModal()}
          type="button"
        >
          Book{chosen.length > 1 ? ` these ${chosen.length}` : " this"}
        </button>
      </section>

      <Booking
        chosen={chosen}
        length={length}
        minutes={minutes}
        onDone={() => setPicked([])}
        onRemove={toggle}
        ref={dialog}
        student={student}
        total={total}
      />
    </div>
  );
}
