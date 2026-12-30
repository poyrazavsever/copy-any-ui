"use client";

import { Check, ChevronDown, Copy, Phone } from "lucide-react";
import { type CSSProperties, useRef, useState, useSyncExternalStore } from "react";
import s from "./find-branch.module.css";
import { CityMap, type Goal } from "./map";
import {
  districts,
  headline,
  hourRows,
  milesBetween,
  opening,
  type Service,
  type Shop,
  services,
  shops,
  weekMinute,
} from "./shops";

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#12233f",
  "--sec-muted": "#52617a",
  "--sec-accent": "#d93a20",
  "--sec-accent-fg": "#ffffff",
  "--sec-line": "#d5dce6",
  "--panel": "#12233f",
  "--panel-fg": "#ffffff",
  "--panel-muted": "#b3c0d5",
  "--panel-line": "#33456a",
  "--water": "#74d4da",
  "--park": "#dcf4f3",
  "--block": "#eef2f6",
  "--road": "#bccad9",
  "--tram": "#93a4ba",
} as CSSProperties;

/** Thursday 17:40, shown until the browser tells the real time. */
const FIRST = 3 * 1440 + 17 * 60 + 40;
const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 10_000);
  return () => clearInterval(timer);
};
const useNow = () =>
  useSyncExternalStore(
    subscribe,
    () => weekMinute(new Date()),
    () => FIRST,
  );

type Needs = { open: boolean; parking: boolean; stepFree: boolean; service: Service | "" };
const NO_NEEDS: Needs = { open: false, parking: false, stepFree: false, service: "" };
const CHECKS = [
  ["open", "Open now"],
  ["parking", "Parking"],
  ["stepFree", "Step free"],
] as const;

export function Finder({ font }: { font: string }) {
  const now = useNow();
  const [from, setFrom] = useState(districts[0].id);
  const [needs, setNeeds] = useState(NO_NEEDS);
  const [picked, setPicked] = useState<string | null>(null);
  const [goal, setGoal] = useState<Goal>({ to: "city" });
  const stage = useRef<HTMLDivElement>(null);

  const district = districts.find((d) => d.id === from) ?? districts[0];
  const matches = shops
    .filter(
      (shop) =>
        (!needs.open || opening(shop, now).open) &&
        (!needs.parking || shop.parking > 0) &&
        (!needs.stepFree || shop.stepFree) &&
        (!needs.service || shop.services.includes(needs.service)),
    )
    .sort((a, b) => milesBetween(a, district) - milesBetween(b, district));
  const selected = matches.find((shop) => shop.id === picked) ?? matches[0];
  const open = matches.filter((shop) => opening(shop, now).open).length;
  const [first, second] = headline(matches.length, open);

  const change = (next: Partial<Needs>) => {
    setNeeds({ ...needs, ...next });
    setGoal({ to: "city" });
  };
  const pick = (id: string, fromList = false) => {
    setPicked(id);
    const box = stage.current?.getBoundingClientRect();
    const away = fromList && box && (box.top > innerHeight * 0.45 || box.top < -40);
    setGoal({ to: "shop", wait: away ? 320 : 0 });
    if (away)
      stage.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
  };

  return (
    <section
      className={s.root}
      style={{ ...theme, "--font-display": font, "--font-body": font } as CSSProperties}
      aria-labelledby="find-branch-title"
    >
      <div className={s.top}>
        <h2 id="find-branch-title" className={s.title}>
          <span>{first} </span>
          <span>{second}</span>
        </h2>
        <p className={s.lead}>Oddnail sells hardware by the piece, all over Tarrelford.</p>
        <div className={s.selects}>
          <label>
            <span>Near</span>
            <select
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPicked(null);
                setGoal({ to: "city" });
              }}
            >
              {districts.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </label>
          <label>
            <span>For</span>
            <select
              value={needs.service}
              onChange={(e) => change({ service: e.target.value as Needs["service"] })}
            >
              <option value="">Anything</option>
              {Object.entries(services).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </label>
        </div>
        <fieldset className={s.checks}>
          <legend className={s.hidden}>Only show shops with</legend>
          {CHECKS.map(([id, name]) => (
            <label key={id}>
              <input
                type="checkbox"
                checked={needs[id]}
                onChange={(e) => change({ [id]: e.target.checked })}
              />
              <span className={s.box}>
                <Check size={16} strokeWidth={3.5} aria-hidden="true" />
              </span>
              {name}
            </label>
          ))}
        </fieldset>
        <p className={s.hidden} role="status">
          {`${first} ${second}`}
        </p>
      </div>

      <div className={s.side}>
        {selected ? (
          <ul className={s.list} aria-label={`Shops, nearest to ${district.name} first`}>
            <li
              className={s.mark}
              style={{ "--at": matches.indexOf(selected) } as CSSProperties}
              aria-hidden="true"
            />
            {matches.map((shop) => (
              <li key={shop.id}>
                <button
                  type="button"
                  className={s.row}
                  aria-pressed={shop === selected}
                  onClick={() => pick(shop.id, true)}
                >
                  <span className={s.name}>{shop.name}</span>
                  <span className={s.miles}>{milesBetween(shop, district).toFixed(1)} miles</span>
                  <span className={s.state} data-open={opening(shop, now).open || undefined}>
                    {opening(shop, now).text}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className={s.none}>
            <p>Leave one thing out, or start again with all six.</p>
            <button type="button" onClick={() => change(NO_NEEDS)}>
              Show all six shops
            </button>
          </div>
        )}
        <p className={s.note}>
          Distances are straight lines from the middle of {district.name}. On bank holidays, ring
          first.
        </p>
      </div>

      <div ref={stage} className={s.stage}>
        <CityMap
          now={now}
          matches={matches}
          selected={selected}
          district={district}
          goal={goal}
          onPick={pick}
          onGoal={setGoal}
        />
        {selected && <Card key={selected.id} shop={selected} now={now} />}
      </div>
    </section>
  );
}

function Card({ shop, now }: { shop: Shop; now: number }) {
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  const address = `Oddnail, ${shop.address}, Tarrelford`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };
  return (
    <article className={s.card} aria-label={`${shop.name}, details`}>
      <div className={s.who}>
        <h3>{shop.name}</h3>
        <p>
          {shop.address}
          <br />
          {opening(shop, now).text}
        </p>
        <div className={s.acts}>
          <a className={s.call} href={`tel:${shop.phone.replaceAll(" ", "")}`}>
            <Phone size={17} aria-hidden="true" />
            {shop.phone}
          </a>
          <button type="button" className={s.copy} onClick={copy}>
            {copied === "yes" ? (
              <Check size={17} aria-hidden="true" />
            ) : (
              <Copy size={17} aria-hidden="true" />
            )}
            <span aria-live="polite">
              {copied === "yes" ? "Copied" : copied === "no" ? "Not copied" : "Copy address"}
            </span>
          </button>
        </div>
      </div>
      <div>
        <h4>Hours</h4>
        <dl className={s.hours}>
          {hourRows(shop, now).map((row) => (
            <div key={row.days} data-today={row.today || undefined}>
              <dt>{row.days}</dt>
              <dd>{row.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <h4>Getting there</h4>
        <p className={s.trams}>
          <span>Tram</span>
          {shop.lines.map((line) => (
            <b key={line}>{line}</b>
          ))}
        </p>
        <p>{shop.stop}</p>
        <p>{shop.parking ? `${shop.parking} parking spaces` : "No parking"}</p>
        <p>{shop.door}</p>
      </div>
      <div>
        <h4>Done here</h4>
        <ul className={s.does}>
          {shop.services.map((id) => (
            <li key={id}>{services[id]}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}
