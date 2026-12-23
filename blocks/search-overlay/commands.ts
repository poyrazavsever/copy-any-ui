import {
  CalendarDays,
  CircleHelp,
  FilePlus2,
  FlaskConical,
  type LucideIcon,
  Printer,
  Receipt,
  Sprout,
  Thermometer,
  Truck,
  UserPlus,
} from "lucide-react";

export type Command = {
  id: string;
  title: string;
  note: string;
  keys: string;
  icon: LucideIcon;
  common?: boolean;
};

/** `keys` are pressed one after the other while the palette is closed. */
export const commands: Command[] = [
  {
    id: "delivery",
    title: "New delivery",
    note: "Log apples coming through the gate",
    keys: "ND",
    icon: FilePlus2,
  },
  {
    id: "batch",
    title: "Start a new batch",
    note: "Pick the tank and the blend",
    keys: "NB",
    icon: FlaskConical,
  },
  {
    id: "grower",
    title: "Add a new grower",
    note: "Orchard, contact and price per tonne",
    keys: "NG",
    icon: Sprout,
  },
  {
    id: "schedule",
    title: "Press schedule",
    note: "Who presses what this week",
    keys: "GS",
    icon: CalendarDays,
    common: true,
  },
  {
    id: "labels",
    title: "Print labels",
    note: "Bottles, crates and kegs",
    keys: "PL",
    icon: Printer,
    common: true,
  },
  {
    id: "invite",
    title: "Invite a colleague",
    note: "Give someone new their own login",
    keys: "IC",
    icon: UserPlus,
    common: true,
  },
  {
    id: "help",
    title: "Get help",
    note: "Ring the office, open until six",
    keys: "GH",
    icon: CircleHelp,
    common: true,
  },
  {
    id: "tanks",
    title: "Tank temperatures",
    note: "Live readings from the cellar",
    keys: "GT",
    icon: Thermometer,
    common: true,
  },
  {
    id: "invoices",
    title: "Grower invoices",
    note: "Paid, due and disputed",
    keys: "GI",
    icon: Receipt,
  },
  {
    id: "trucks",
    title: "Book a truck",
    note: "Collection from any orchard",
    keys: "BT",
    icon: Truck,
  },
];

const score = ({ title, note }: Command, query: string) => {
  const name = title.toLowerCase();
  if (name.startsWith(query)) return 0;
  if (name.includes(` ${query}`)) return 1;
  if (name.includes(query)) return 2;
  return note.toLowerCase().includes(query) ? 3 : -1;
};

/** Matches first, best on top, then common actions to fill the list. */
export function search(text: string) {
  const query = text.trim().toLowerCase();
  if (!query) {
    const recent = commands.filter(({ id }) => id === "delivery" || id === "trucks");
    return { heading: "Recent", found: recent, common: commands.filter((c) => c.common) };
  }
  const found = commands
    .map((command) => ({ command, rank: score(command, query) }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 5)
    .map(({ command }) => command);
  const common = commands
    .filter((c) => c.common && !found.includes(c))
    .slice(0, found.length ? 3 : 4);
  return {
    heading: found.length ? "Search results" : `Nothing called “${text.trim()}”`,
    found,
    common,
  };
}
