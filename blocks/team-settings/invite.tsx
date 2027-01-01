"use client";

import { X } from "lucide-react";
import { type ClipboardEvent, type FormEvent, type KeyboardEvent, useRef, useState } from "react";
import { type RoleId, SEAT } from "./data";
import { RoleWord } from "./parts";
import { euro, mailProblem, roleOf } from "./rules";
import s from "./team-settings.module.css";
import type { TeamStore } from "./use-team";

const split = (text: string) =>
  text
    .split(/[\s,;<>]+/)
    .filter(Boolean)
    .map((mail) => mail.toLowerCase());

/** One field for many addresses. Wrong ones stay in the field and say why. */
export function Invite({ store }: { store: TeamStore }) {
  const [mails, setMails] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [role, setRole] = useState<RoleId>("desk");
  const [empty, setEmpty] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  const checked = mails.map((mail, index) => ({
    id: `${mail}-${mails.slice(0, index).filter((other) => other === mail).length}`,
    mail,
    problem: mailProblem(mail, store.team, mails.slice(0, index)),
  }));
  const good = checked.filter((item) => !item.problem);
  const wrong = checked.filter((item) => item.problem);
  const price = roleOf(role).paid ? good.length * (store.team.yearly ? SEAT.year : SEAT.month) : 0;

  const take = (text: string) => {
    setMails((all) => [...all, ...split(text)]);
    setTyped("");
    setEmpty(false);
  };

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    if ([",", ";", " "].includes(event.key) || (event.key === "Enter" && typed.trim())) {
      event.preventDefault();
      take(typed);
    }
    if (event.key === "Backspace" && !typed) setMails(mails.slice(0, -1));
  };

  const paste = (event: ClipboardEvent) => {
    event.preventDefault();
    take(typed + event.clipboardData.getData("text"));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const all = [...mails, ...split(typed)];
    const problems = all.map((mail, index) => mailProblem(mail, store.team, all.slice(0, index)));
    const send = all.filter((_, index) => !problems[index]);
    setTyped("");
    setMails(all.filter((_, index) => problems[index]));
    setEmpty(all.length === 0);
    if (send.length > 0) store.invite(send, role);
    else field.current?.focus();
  };

  return (
    <form className={s.invite} onSubmit={submit} noValidate>
      <div className={s.inviteLine}>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: a click beside the input puts the caret in it */}
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: keys reach the input itself */}
        <div
          className={s.inviteField}
          onClick={(event) => event.target === event.currentTarget && field.current?.focus()}
        >
          {checked.map((item, index) => (
            <span key={item.id} className={s.mail} data-wrong={Boolean(item.problem)}>
              {item.mail}
              <button
                type="button"
                aria-label={`Take ${item.mail} out`}
                onClick={() => setMails(mails.filter((_, other) => other !== index))}
              >
                <X size={15} />
              </button>
            </span>
          ))}
          <input
            ref={field}
            type="text"
            inputMode="email"
            autoComplete="off"
            aria-label="Email addresses to invite"
            aria-describedby="invite-help"
            placeholder={mails.length === 0 ? "Invite by email, one or many" : ""}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            onKeyDown={keys}
            onPaste={paste}
            onBlur={() => typed.trim() && take(typed)}
          />
        </div>
        <span className={s.inviteRole}>
          as <RoleWord value={role} label="Role for the new people" onChange={setRole} />
        </span>
        <button type="submit" className={s.primary}>
          Invite{good.length > 1 ? ` ${good.length}` : ""}
        </button>
      </div>
      <p
        id="invite-help"
        className={s.inviteHelp}
        role="status"
        data-wrong={wrong.length > 0 || empty}
      >
        {empty
          ? "Type at least one address."
          : wrong.length > 0
            ? wrong.map((item) => `${item.mail} ${item.problem}.`).join(" ")
            : good.length > 0
              ? price > 0
                ? `${good.length === 1 ? "One more seat" : `${good.length} more seats`}, ${euro(price)} more ${store.team.yearly ? "a year" : "a month"}.`
                : "Read only people are free."
              : "Press comma or Enter between two addresses, or paste a whole list."}
      </p>
    </form>
  );
}
