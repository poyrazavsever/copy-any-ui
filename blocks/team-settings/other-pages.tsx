"use client";

import { X } from "lucide-react";
import { type FormEvent, useState } from "react";
import { RIGHTS, ROLES, type RoleId, SEAT, type SignIn } from "./data";
import { Switch } from "./parts";
import { domainProblem, euro, seats } from "./rules";
import s from "./team-settings.module.css";
import type { TeamStore } from "./use-team";

/** Eight rights by four roles. */
export function Roles({
  store,
  shown,
  onShow,
}: {
  store: TeamStore;
  shown: RoleId;
  onShow: (id: RoleId) => void;
}) {
  return (
    <>
      <header className={s.pageHead}>
        <h1>Roles</h1>
        <p>A change here counts at once, for everybody with that role.</p>
      </header>
      <section className={s.matrix} aria-label="Rights of each role">
        <table>
          <thead>
            <tr>
              <td />
              {ROLES.map((role) => (
                <th key={role.id} scope="col" data-shown={role.id === shown}>
                  <button
                    type="button"
                    aria-pressed={role.id === shown}
                    onClick={() => onShow(role.id)}
                  >
                    {role.name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RIGHTS.map((right) => (
              <tr key={right.id}>
                <th scope="row">{right.name}</th>
                {ROLES.map((role) => (
                  <td key={role.id} data-shown={role.id === shown}>
                    <Switch
                      on={store.team.matrix[role.id].includes(right.id)}
                      locked={role.id === "owner"}
                      label={`${role.name}: ${right.name}`}
                      onChange={() => {
                        onShow(role.id);
                        store.switchRight(role.id, right.id);
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

const DAYS = [
  { value: 1, name: "One day" },
  { value: 7, name: "One week" },
  { value: 30, name: "One month" },
];

/** A page with a Save button: nothing counts before it is pressed. */
export function SignInPage({ store }: { store: TeamStore }) {
  const { people, signIn } = store.team;
  const [draft, setDraft] = useState<SignIn>(signIn);
  const [domain, setDomain] = useState("");
  const [error, setError] = useState("");
  const without = people.filter((person) => !person.twoStep).map((person) => person.name);
  const changed = JSON.stringify(draft) !== JSON.stringify(signIn);

  const add = () => {
    const clean = domain.trim().toLowerCase().replace(/^@/, "");
    const problem = domainProblem(clean, draft.domains);
    setError(problem ?? "");
    if (problem) return null;
    const next = { ...draft, domains: [...draft.domains, clean] };
    setDraft(next);
    setDomain("");
    return next;
  };

  const save = (event: FormEvent) => {
    event.preventDefault();
    const next = domain.trim() ? add() : draft;
    if (next) store.saveSignIn(next);
  };

  return (
    <form className={s.sheet} onSubmit={save} noValidate>
      <header className={s.pageHead}>
        <h1>Sign-in</h1>
      </header>
      <div className={s.setting}>
        <div>
          <h2>Two steps for everybody</h2>
          <p>
            After the password, a code from the phone.
            {without.length > 0 &&
              ` ${without.join(", ")} ${without.length === 1 ? "has" : "have"} not set it up and will be asked at the next sign-in.`}
          </p>
        </div>
        <Switch
          on={draft.twoStep}
          label="Two steps for everybody"
          onChange={() => setDraft({ ...draft, twoStep: !draft.twoStep })}
        />
      </div>
      <div className={s.setting}>
        <div>
          <h2>Who can be invited</h2>
          <p>
            {draft.domains.length > 0
              ? "Only addresses that end in one of these."
              : "No limit. Any address can be invited."}
          </p>
          <ul className={s.domains}>
            {draft.domains.map((item) => (
              <li key={item}>
                {item}
                <button
                  type="button"
                  aria-label={`Take ${item} off the list`}
                  onClick={() =>
                    setDraft({ ...draft, domains: draft.domains.filter((one) => one !== item) })
                  }
                >
                  <X size={16} />
                </button>
              </li>
            ))}
          </ul>
          <div className={s.addDomain}>
            <input
              type="text"
              aria-label="Add a domain"
              aria-invalid={Boolean(error)}
              aria-describedby="domain-error"
              placeholder="partner.example"
              value={domain}
              onChange={(event) => {
                setDomain(event.target.value);
                setError("");
              }}
              onKeyDown={(event) => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                add();
              }}
            />
            <button type="button" className={s.quiet} onClick={add}>
              Add
            </button>
          </div>
          <p id="domain-error" role="alert" className={s.errorText}>
            {error}
          </p>
        </div>
      </div>
      <div className={s.setting}>
        <div>
          <h2>Stay signed in for</h2>
          <p>Counted from the last time somebody used the calendar.</p>
        </div>
        <fieldset className={s.choice}>
          <legend className={s.srOnly}>Stay signed in for</legend>
          {DAYS.map((item) => (
            <label key={item.value}>
              <input
                type="radio"
                name="days"
                checked={draft.days === item.value}
                onChange={() => setDraft({ ...draft, days: item.value })}
              />
              <span>{item.name}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <div className={s.saveLine}>
        <button type="submit" className={s.primary} disabled={!changed && !domain.trim()}>
          Save
        </button>
        {changed ? (
          <button type="button" className={s.quiet} onClick={() => setDraft(signIn)}>
            Go back to the saved rules
          </button>
        ) : (
          <span>Everything is saved.</span>
        )}
      </div>
    </form>
  );
}

/** Seats follow the people; only the rhythm of paying is chosen here. */
export function Seats({ store }: { store: TeamStore }) {
  const { team } = store;
  const cost = seats(team);
  const invited = team.invites.filter((invite) => invite.role !== "viewer").length;
  return (
    <div className={s.sheet}>
      <header className={s.pageHead}>
        <h1>Seats</h1>
      </header>
      <p className={s.total}>
        <b>{euro(cost.total)}</b> {team.yearly ? "a year" : "a month"}
      </p>
      <fieldset className={s.choice}>
        <legend className={s.srOnly}>How you pay</legend>
        <label>
          <input
            type="radio"
            name="rhythm"
            checked={!team.yearly}
            onChange={() => store.setYearly(false)}
          />
          <span>By the month</span>
        </label>
        <label>
          <input
            type="radio"
            name="rhythm"
            checked={team.yearly}
            onChange={() => store.setYearly(true)}
          />
          <span>Once a year</span>
        </label>
      </fieldset>
      <p className={s.saving}>
        {team.yearly
          ? `That is ${euro(cost.paid * (SEAT.month * 12 - SEAT.year))} less than twelve months one by one.`
          : `Once a year would cost ${euro(cost.paid * SEAT.year)}, which is ${euro(cost.paid * (SEAT.month * 12 - SEAT.year))} less than twelve months.`}
      </p>
      <table className={s.bill}>
        <thead>
          <tr>
            <th scope="col">Role</th>
            <th scope="col">People</th>
            <th scope="col">Each</th>
            <th scope="col">Sum</th>
          </tr>
        </thead>
        <tbody>
          {cost.byRole.map(({ role, count }) => (
            <tr key={role.id}>
              <th scope="row">{role.name}</th>
              <td>{count}</td>
              <td>{role.paid ? euro(cost.each) : "free"}</td>
              <td>{euro(role.paid ? count * cost.each : 0)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Together</th>
            <td>{team.people.length + team.invites.length}</td>
            <td />
            <td>{euro(cost.total)}</td>
          </tr>
        </tfoot>
      </table>
      <p className={s.fine}>
        {invited > 0 &&
          `${invited === 1 ? "One open invitation is" : `${invited} open invitations are`} counted. `}
        Prices without tax. Changes count from your next invoice.
      </p>
    </div>
  );
}
