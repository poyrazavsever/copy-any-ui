/** People, roles, rights and prices. Replace these with what your server sends. */

export type RoleId = "owner" | "manager" | "desk" | "viewer";

export const ROLES: { id: RoleId; name: string; many: string; paid: boolean }[] = [
  { id: "owner", name: "Owner", many: "Owners", paid: true },
  { id: "manager", name: "Manager", many: "Managers", paid: true },
  { id: "desk", name: "Front desk", many: "Front desk people", paid: true },
  { id: "viewer", name: "Read only", many: "Read only people", paid: false },
];

export type RightId =
  "calendar" | "book" | "move" | "customers" | "refund" | "takings" | "prices" | "team";

/** `says` is the piece used in the sentence; `needs` must be on for the right to make sense. */
export const RIGHTS: { id: RightId; name: string; says: string; needs?: RightId }[] = [
  { id: "calendar", name: "See the calendar", says: "see the calendar" },
  { id: "book", name: "Take bookings", says: "take bookings", needs: "calendar" },
  { id: "move", name: "Move and cancel bookings", says: "move or cancel them", needs: "book" },
  { id: "customers", name: "See customer details", says: "see customer details" },
  { id: "refund", name: "Give refunds", says: "give refunds", needs: "customers" },
  { id: "takings", name: "See the takings", says: "see the takings" },
  { id: "prices", name: "Change prices and hours", says: "change prices and hours" },
  { id: "team", name: "Invite people, change roles", says: "invite people" },
];

export type Matrix = Record<RoleId, RightId[]>;

export type Person = {
  id: string;
  name: string;
  mail: string;
  role: RoleId;
  seen: string;
  twoStep: boolean;
  you?: boolean;
};

export type Invite = { mail: string; role: RoleId; sent: string };

export type SignIn = { twoStep: boolean; domains: string[]; days: number };

export type Team = {
  people: Person[];
  invites: Invite[];
  matrix: Matrix;
  signIn: SignIn;
  yearly: boolean;
};

/** Euros for one seat: a month, or a year paid at once (two months less). */
export const SEAT = { month: 9, year: 90 };

export const START: Team = {
  people: [
    {
      id: "anneke",
      name: "Anneke Vos",
      mail: "anneke@pontoon.example",
      role: "owner",
      seen: "Here now",
      twoStep: true,
      you: true,
    },
    {
      id: "yusuf",
      name: "Yusuf Demirel",
      mail: "yusuf@pontoon.example",
      role: "manager",
      seen: "Today, 9:12",
      twoStep: true,
    },
    {
      id: "chloe",
      name: "Chloé Marchand",
      mail: "chloe@pontoon.example",
      role: "desk",
      seen: "Today, 8:47",
      twoStep: false,
    },
    {
      id: "bashir",
      name: "Bashir Nadimi",
      mail: "bashir@pontoon.example",
      role: "desk",
      seen: "Today, 7:58",
      twoStep: true,
    },
    {
      id: "sunniva",
      name: "Sunniva Lie",
      mail: "sunniva@pontoon.example",
      role: "manager",
      seen: "Yesterday",
      twoStep: true,
    },
    {
      id: "goran",
      name: "Goran Petrić",
      mail: "goran@pontoon.example",
      role: "desk",
      seen: "Yesterday",
      twoStep: false,
    },
    {
      id: "adaeze",
      name: "Adaeze Nnamdi",
      mail: "adaeze@pontoon.example",
      role: "desk",
      seen: "Two days ago",
      twoStep: true,
    },
    {
      id: "hanako",
      name: "Hanako Mori",
      mail: "hanako@pontoon.example",
      role: "viewer",
      seen: "Last week",
      twoStep: true,
    },
    {
      id: "rhys",
      name: "Rhys Pritchard",
      mail: "rhys@pontoon.example",
      role: "viewer",
      seen: "Last month",
      twoStep: false,
    },
  ],
  invites: [{ mail: "lucia@pontoon.example", role: "desk", sent: "Invited on Tuesday" }],
  matrix: {
    owner: RIGHTS.map((right) => right.id),
    manager: ["calendar", "book", "move", "customers", "refund", "takings", "prices"],
    desk: ["calendar", "book", "move", "customers"],
    viewer: ["calendar"],
  },
  signIn: { twoStep: false, domains: ["pontoon.example"], days: 30 },
  yearly: false,
};
