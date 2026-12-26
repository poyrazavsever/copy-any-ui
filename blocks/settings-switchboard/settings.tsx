"use client";

import { Moon, Undo2, Zap } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { events, factory, muted, night, places, type Quiet, type Wire } from "./lines";
import s from "./settings-switchboard.module.css";
import { Switchboard } from "./switchboard";
import { Danger, type Person, Profile, QuietHours, Sessions, Table } from "./views";

const menu = ["Profile", "Notifications", "Quiet hours", "Sessions", "Delete account"] as const;
type Page = (typeof menu)[number];

const about: Record<Page, string> = {
  Profile: "How your team sees you.",
  Notifications: "Plug a cord from what happens to where you want to hear it.",
  "Quiet hours": "Your loud cords come out in the evening and go back in the morning.",
  Sessions: "Where you are signed in.",
  "Delete account": "This cannot be undone.",
};

export function Settings() {
  const [page, setPage] = useState<Page>("Notifications");
  const [view, setView] = useState<"Board" | "Table">("Board");
  const [wires, setWires] = useState<Wire[]>(factory);
  const [past, setPast] = useState<Wire[][]>([]);
  const [quiet, setQuiet] = useState<Quiet>(night);
  const [test, setTest] = useState(0);
  const [say, setSay] = useState("");
  const [person, setPerson] = useState<Person>({
    name: "Noor Verbeek",
    role: "Product designer",
    zone: "Amsterdam, Berlin, Rome",
  });
  const on = useMemo(() => new Set(wires), [wires]);

  const change = useCallback(
    (cut: Wire | null, add: Wire | null) => {
      const next = wires.filter((w) => w !== cut && w !== add);
      if (add) next.push(add);
      setPast([...past.slice(-19), wires]);
      setWires(next);
      const named = (w: Wire) => {
        const [e, p] = w.split("-").map(Number);
        return `${events[e].short} ${add === w ? "now reach" : "no longer reach"} ${places[p].name.toLowerCase()}`;
      };
      setSay(add ? named(add) : cut ? named(cut) : "");
    },
    [wires, past],
  );

  const reach = () => {
    const live = wires.filter((w) => {
      const [e, p] = w.split("-").map(Number);
      return !muted(quiet, e, p);
    });
    setTest((t) => t + 1);
    setSay(
      live.length
        ? `Test sent along ${live.length} ${live.length === 1 ? "cord" : "cords"}`
        : "Nothing is plugged in, so nothing was sent",
    );
  };

  const main = page === "Notifications";
  return (
    <div className={s.frame}>
      <aside className={s.side}>
        <p className={s.app}>Perch</p>
        <nav aria-label="Settings">
          {menu.map((m) => (
            <button
              key={m}
              type="button"
              aria-current={page === m ? "page" : undefined}
              onClick={() => setPage(m)}
            >
              {m}
            </button>
          ))}
        </nav>
        <p className={s.who}>
          <span aria-hidden="true">
            {person.name
              .split(/\s+/)
              .map((w) => w[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </span>
          {person.name}
        </p>
      </aside>

      <main className={s.content}>
        <header className={s.head}>
          <div>
            <h1>{page}</h1>
            <p>{about[page]}</p>
          </div>
          {(main || page === "Quiet hours") && (
            <button
              type="button"
              role="switch"
              aria-checked={quiet.on}
              className={s.moon}
              onClick={() => {
                setQuiet({ ...quiet, on: !quiet.on });
                setSay(
                  quiet.on ? "Quiet is over. The cords are back" : `Quiet until ${quiet.until}`,
                );
              }}
            >
              <Moon aria-hidden="true" />
              Quiet now
              <i />
            </button>
          )}
        </header>

        {main && (
          <>
            {view === "Board" ? (
              <Switchboard on={on} quiet={quiet} test={test} change={change} />
            ) : (
              <Table on={on} change={change} />
            )}
            <div className={s.foot}>
              <button type="button" className={s.main} onClick={reach}>
                <Zap aria-hidden="true" />
                Send a test
              </button>
              <button
                type="button"
                className={s.plain}
                disabled={!past.length}
                onClick={() => {
                  setWires(past[past.length - 1]);
                  setPast(past.slice(0, -1));
                  setSay("Undone");
                }}
              >
                <Undo2 aria-hidden="true" />
                Undo
              </button>
              <fieldset className={s.switch}>
                <legend>Show as</legend>
                {(["Board", "Table"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                  >
                    {v}
                  </button>
                ))}
              </fieldset>
              <p role="status">{say}</p>
            </div>
          </>
        )}
        {page === "Quiet hours" && <QuietHours quiet={quiet} set={setQuiet} />}
        {page === "Profile" && (
          <Profile key={person.name + person.role + person.zone} person={person} save={setPerson} />
        )}
        {page === "Sessions" && <Sessions />}
        {page === "Delete account" && <Danger />}
      </main>
    </div>
  );
}
