import {
  type Matrix,
  type Person,
  RIGHTS,
  type RightId,
  ROLES,
  type RoleId,
  SEAT,
  type Team,
} from "./data";

/** Everything that is decided here is plain functions, so it can be tested and moved to a server. */

export const roleOf = (id: RoleId) => ROLES.find((role) => role.id === id) ?? ROLES[0];

export const initials = (name: string) =>
  name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("");

export const owners = (people: Person[]) => people.filter((person) => person.role === "owner");

const list = (items: string[], last: "and" | "or") =>
  items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} ${last} ${items.at(-1)}`;

/** The rights of a role in one sentence. */
export function sentence(who: string, rights: RightId[]) {
  const can = RIGHTS.filter((right) => rights.includes(right.id)).map((right) => right.says);
  const cannot = RIGHTS.filter((right) => !rights.includes(right.id)).map((right) =>
    // "them" needs the bookings in the same half of the sentence
    right.id === "move" && rights.includes("book") ? "move or cancel bookings" : right.says,
  );
  if (cannot.length === 0) return `${who} can do everything, from bookings to inviting people.`;
  if (can.length === 0) return `${who} cannot do anything here yet.`;
  return `${who} can ${list(can, "and")}, but cannot ${list(cannot, "or")}.`;
}

/** Switches a right and whatever depends on it. Returns what else changed. */
export function switchRight(matrix: Matrix, role: RoleId, id: RightId) {
  const now = new Set(matrix[role]);
  const also: RightId[] = [];
  if (now.has(id)) {
    const off = [id];
    while (off.length > 0) {
      const next = off.pop();
      for (const right of RIGHTS)
        if (right.needs === next && now.has(right.id)) {
          off.push(right.id);
          also.push(right.id);
        }
      if (next) now.delete(next);
    }
  } else {
    now.add(id);
    let need = RIGHTS.find((right) => right.id === id)?.needs;
    while (need && !now.has(need)) {
      now.add(need);
      also.push(need);
      need = RIGHTS.find((right) => right.id === need)?.needs;
    }
  }
  return {
    matrix: {
      ...matrix,
      [role]: RIGHTS.map((right) => right.id).filter((right) => now.has(right)),
    },
    also,
  };
}

/** Read only people are free; an open invitation holds its seat. */
export function seats(team: Team) {
  const everyone = [...team.people, ...team.invites];
  const byRole = ROLES.map((role) => ({
    role,
    count: everyone.filter((one) => one.role === role.id).length,
  }));
  const paid = byRole.filter((row) => row.role.paid).reduce((sum, row) => sum + row.count, 0);
  const each = team.yearly ? SEAT.year : SEAT.month;
  return { byRole, paid, each, total: paid * each };
}

export const euro = (value: number) => `€${value.toLocaleString("en-GB")}`;

const MAIL = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;.]{2,}$/;

/** What is wrong with an address, or nothing. */
export function mailProblem(mail: string, team: Team, others: string[]): string | null {
  const at = mail.toLowerCase();
  if (!MAIL.test(at)) return "is not a full address";
  if (team.people.some((person) => person.mail === at)) return "is in the team already";
  if (team.invites.some((invite) => invite.mail === at)) return "has an invitation already";
  if (others.includes(at)) return "is here twice";
  const { domains } = team.signIn;
  if (domains.length > 0 && !domains.includes(at.split("@")[1]))
    return `is outside ${list(domains, "and")}`;
  return null;
}

export const domainProblem = (domain: string, all: string[]) =>
  !/^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(domain)
    ? "Write it like pontoon.example, without the @."
    : all.includes(domain)
      ? "This one is on the list."
      : null;
