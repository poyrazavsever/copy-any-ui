"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import type { RoleId } from "./data";
import { Invite } from "./invite";
import { RoleWord, Tick } from "./parts";
import { euro, initials, seats } from "./rules";
import s from "./team-settings.module.css";
import type { TeamStore } from "./use-team";

/** An address may break before the @, nowhere else. */
function Mail({ text }: { text: string }) {
  const [name, domain] = text.split("@");
  return (
    <>
      {name}
      <wbr />@{domain}
    </>
  );
}

type PeopleProps = { store: TeamStore; shown: string; onShow: (id: string) => void };

export function People({ store, shown, onShow }: PeopleProps) {
  const { team } = store;
  const [find, setFind] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const cost = seats(team);
  const wanted = find.trim().toLowerCase();
  const fits = (...texts: string[]) => texts.some((text) => text.toLowerCase().includes(wanted));
  const people = team.people.filter((person) => fits(person.name, person.mail));
  const invites = team.invites.filter((invite) => fits(invite.mail));
  const chosen = picked.filter((id) => team.people.some((person) => person.id === id));
  const all = people.length > 0 && people.every((person) => chosen.includes(person.id));

  return (
    <>
      <header className={s.pageHead}>
        <h1>People</h1>
        <p aria-live="polite">
          {cost.paid} paid seats, <b>{euro(cost.total)}</b> {team.yearly ? "a year" : "a month"}
        </p>
      </header>

      <Invite store={store} />

      <div className={s.tools}>
        <Tick
          checked={all}
          some={chosen.length > 0 && !all}
          label="Choose everybody in the list"
          onChange={() => setPicked(all ? [] : people.map((person) => person.id))}
        />
        {chosen.length > 0 ? (
          <div className={s.bulk}>
            <b>{chosen.length} chosen</b>
            <label>
              <span className={s.srOnly}>New role for the chosen people</span>
              <select
                value=""
                onChange={(event) => {
                  if (store.setRole(chosen, event.target.value as RoleId)) setPicked([]);
                }}
              >
                <option value="" disabled>
                  Change role
                </option>
                <option value="owner">Owner</option>
                <option value="manager">Manager</option>
                <option value="desk">Front desk</option>
                <option value="viewer">Read only</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                if (store.remove(chosen)) setPicked([]);
              }}
            >
              Remove
            </button>
            <button type="button" onClick={() => setPicked([])}>
              Cancel
            </button>
          </div>
        ) : (
          <label className={s.find}>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              placeholder="Find a person"
              aria-label="Find a person"
              value={find}
              onChange={(event) => setFind(event.target.value)}
            />
          </label>
        )}
      </div>

      <section className={s.rows} aria-label="People in the team">
        <ul>
          {invites.map((invite) => (
            <li key={invite.mail} data-pending="true">
              <span />
              <span className={s.face} aria-hidden="true">
                {invite.mail[0].toUpperCase()}
              </span>
              <span className={s.who}>
                <b>
                  <Mail text={invite.mail} />
                </b>
                <small>{invite.sent}</small>
              </span>
              <span className={s.pendingActions}>
                <button type="button" onClick={() => store.inviteAgain(invite.mail)}>
                  Send again
                </button>
                <button type="button" onClick={() => store.withdraw(invite.mail)}>
                  Withdraw
                </button>
              </span>
              <RoleWord
                value={invite.role}
                label={`Role for ${invite.mail}`}
                onChange={(role) => store.inviteRole(invite.mail, role)}
              />
            </li>
          ))}
          {people.map((person) => (
            <li key={person.id} data-shown={person.id === shown}>
              <Tick
                checked={chosen.includes(person.id)}
                label={`Choose ${person.name}`}
                onChange={() =>
                  setPicked(
                    chosen.includes(person.id)
                      ? chosen.filter((id) => id !== person.id)
                      : [...chosen, person.id],
                  )
                }
              />
              <span className={s.face} aria-hidden="true">
                {initials(person.name)}
              </span>
              <button
                type="button"
                className={s.who}
                aria-pressed={person.id === shown}
                onClick={() => onShow(person.id)}
              >
                <b>
                  {person.name}
                  {person.you && " (you)"}
                </b>
                <small>
                  <Mail text={person.mail} />
                </small>
              </button>
              <span className={s.seen}>{person.seen}</span>
              <RoleWord
                value={person.role}
                label={`Role of ${person.name}`}
                onChange={(role) => {
                  onShow(person.id);
                  store.setRole([person.id], role);
                }}
              />
            </li>
          ))}
        </ul>
        {people.length + invites.length === 0 && (
          <p className={s.nobody}>
            {wanted ? (
              <>
                Nobody here is called “{find.trim()}”.{" "}
                <button type="button" onClick={() => setFind("")}>
                  Show everybody
                </button>
              </>
            ) : (
              "Nobody here yet. Invite the first person above."
            )}
          </p>
        )}
      </section>
    </>
  );
}
