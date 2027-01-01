import { useState } from "react";
import { RIGHTS, type RightId, type RoleId, type SignIn, START, type Team } from "./data";
import { owners, roleOf, switchRight } from "./rules";

export type Note = { id: number; text: string; wrong?: boolean; before?: Team };

export type TeamStore = ReturnType<typeof useTeam>;

/** The whole state of the screen. Every change keeps the one before, so it can be undone. */
export function useTeam() {
  const [team, setTeam] = useState<Team>(START);
  const [note, setNote] = useState<Note | null>(null);

  const say = (text: string, more: Partial<Note> = {}) =>
    setNote((old) => ({ id: (old?.id ?? 0) + 1, text, ...more }));

  const change = (next: Team, text: string) => {
    setTeam(next);
    say(text, { before: team });
  };

  const named = (ids: string[]) =>
    ids.length === 1
      ? (team.people.find((person) => person.id === ids[0])?.name ?? "")
      : `${ids.length} people`;

  const keepsOwner = (people: Team["people"]) => {
    if (owners(people).length > 0) return true;
    say(`${owners(team.people)[0].name} is the last owner. Make somebody else owner first.`, {
      wrong: true,
    });
    return false;
  };

  return {
    team,
    note,
    clearNote: () => setNote(null),
    undo: () => {
      if (note?.before) setTeam(note.before);
      setNote(null);
    },
    setRole: (ids: string[], role: RoleId) => {
      const people = team.people.map((person) =>
        ids.includes(person.id) ? { ...person, role } : person,
      );
      if (!keepsOwner(people)) return false;
      const verb = ids.length === 1 ? "is" : "are";
      change({ ...team, people }, `${named(ids)} ${verb} now ${roleOf(role).name.toLowerCase()}.`);
      return true;
    },
    remove: (ids: string[]) => {
      const people = team.people.filter((person) => !ids.includes(person.id));
      if (!keepsOwner(people)) return false;
      change({ ...team, people }, `${named(ids)} can no longer sign in.`);
      return true;
    },
    invite: (mails: string[], role: RoleId) =>
      change(
        {
          ...team,
          invites: [
            ...mails.map((mail) => ({ mail, role, sent: "Invited just now" })),
            ...team.invites,
          ],
        },
        mails.length === 1
          ? `Invitation sent to ${mails[0]}.`
          : `${mails.length} invitations sent.`,
      ),
    inviteRole: (mail: string, role: RoleId) =>
      change(
        {
          ...team,
          invites: team.invites.map((one) => (one.mail === mail ? { ...one, role } : one)),
        },
        `${mail} will join as ${roleOf(role).name.toLowerCase()}.`,
      ),
    inviteAgain: (mail: string) => {
      setTeam({
        ...team,
        invites: team.invites.map((one) =>
          one.mail === mail ? { ...one, sent: "Sent again just now" } : one,
        ),
      });
      say(`Sent again to ${mail}.`);
    },
    withdraw: (mail: string) =>
      change(
        { ...team, invites: team.invites.filter((one) => one.mail !== mail) },
        `The invitation for ${mail} no longer works.`,
      ),
    switchRight: (role: RoleId, id: RightId) => {
      const { matrix, also } = switchRight(team.matrix, role, id);
      const on = matrix[role].includes(id);
      const name = (right: RightId) =>
        `“${RIGHTS.find((item) => item.id === right)?.name.toLowerCase()}”`;
      change(
        { ...team, matrix },
        `${roleOf(role).name}: ${name(id)} is ${on ? "on" : "off"}${
          also.length > 0 ? `, and with it ${also.map(name).join(" and ")}` : ""
        }.`,
      );
    },
    saveSignIn: (signIn: SignIn) => change({ ...team, signIn }, "Sign-in rules saved."),
    setYearly: (yearly: boolean) =>
      change(
        { ...team, yearly },
        yearly ? "You pay once a year now." : "You pay by the month now.",
      ),
  };
}
