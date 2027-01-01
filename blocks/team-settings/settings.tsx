"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { ROLES, type RoleId } from "./data";
import { Roles, Seats, SignInPage } from "./other-pages";
import { People } from "./people";
import { Rewriting } from "./rewriting";
import { initials, roleOf, sentence } from "./rules";
import s from "./team-settings.module.css";
import { useTeam } from "./use-team";

const PAGES = [
  { id: "people", name: "People" },
  { id: "roles", name: "Roles" },
  { id: "signin", name: "Sign-in" },
  { id: "seats", name: "Seats" },
] as const;

type Page = (typeof PAGES)[number]["id"];

export function Settings() {
  const store = useTeam();
  const { team, note } = store;
  const [page, setPage] = useState<Page>("people");
  const [shown, setShown] = useState("chloe");
  const [role, setRole] = useState<RoleId>("desk");
  const person = team.people.find((one) => one.id === shown) ?? team.people[0];
  const alone =
    person.role === "owner" && team.people.filter((one) => one.role === "owner").length === 1;

  return (
    <div className={s.app} data-page={page}>
      <nav className={s.menu} aria-label="Settings">
        <p className={s.product}>Tidebook</p>
        <ul>
          {PAGES.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-current={item.id === page ? "page" : undefined}
                onClick={() => setPage(item.id)}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
        <p className={s.place}>Pontoon Sauna</p>
      </nav>

      <main className={s.main}>
        {page === "people" && <People store={store} shown={person.id} onShow={setShown} />}
        {page === "roles" && <Roles store={store} shown={role} onShow={setRole} />}
        {page === "signin" && <SignInPage store={store} />}
        {page === "seats" && <Seats store={store} />}
      </main>

      {page === "people" && (
        <aside className={s.side} aria-label={`What ${person.name} may do`}>
          <span className={s.bigFace} aria-hidden="true">
            {initials(person.name)}
          </span>
          <Rewriting
            key={person.id}
            strong={person.name}
            text={sentence(person.name, team.matrix[person.role])}
          />
          <fieldset className={s.roleList}>
            <legend>Role</legend>
            {ROLES.map((item) => (
              <label key={item.id}>
                <input
                  type="radio"
                  name="role"
                  checked={person.role === item.id}
                  onChange={() => store.setRole([person.id], item.id)}
                />
                <span>{item.name}</span>
              </label>
            ))}
          </fieldset>
          <dl className={s.facts}>
            <div>
              <dt>Last here</dt>
              <dd>{person.seen}</dd>
            </div>
            <div>
              <dt>Two steps</dt>
              <dd>{person.twoStep ? "Set up" : "Not yet"}</dd>
            </div>
          </dl>
          <button
            type="button"
            className={s.remove}
            aria-describedby={alone ? "alone" : undefined}
            onClick={() => store.remove([person.id])}
          >
            {person.you ? "Leave the team" : "Remove from the team"}
          </button>
          {alone && (
            <p id="alone" className={s.fine}>
              The last owner has to stay.
            </p>
          )}
        </aside>
      )}

      {page === "roles" && (
        <aside className={s.side} aria-label={`What the role ${roleOf(role).name} may do`}>
          <Rewriting
            key={role}
            strong={roleOf(role).many}
            text={sentence(roleOf(role).many, team.matrix[role])}
          />
          <p className={s.fine}>
            {role === "owner"
              ? "Owners always have every right. That cannot be switched off."
              : `Now: ${
                  team.people
                    .filter((one) => one.role === role)
                    .map((one) => one.name)
                    .join(", ") || "nobody"
                }.`}
          </p>
        </aside>
      )}

      <div className={s.noteBox} role={note?.wrong ? "alert" : "status"}>
        {note && (
          <div key={note.id} className={s.note} data-wrong={note.wrong}>
            <span>{note.text}</span>
            {note.before && (
              <button type="button" onClick={store.undo}>
                Undo
              </button>
            )}
            <button type="button" aria-label="Close this message" onClick={store.clearNote}>
              <X size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
