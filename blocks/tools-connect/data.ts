/** Everything the section says about the tools. Three things go over, two come back. */

export const PRODUCT = "Nookday";

export type ToolId = "calendar" | "till" | "mail" | "accounts" | "lock" | "newsletter";

export type Tool = {
  id: ToolId;
  name: string;
  kind: string;
  over: string[];
  back: string[];
  stays: string;
};

export const TOOLS: Tool[] = [
  {
    id: "calendar",
    name: "Weekleaf",
    kind: "Calendar",
    over: ["New bookings, name and time", "Bookings that moved", "Cancelled bookings, removed"],
    back: ["Hours you blocked yourself", "Days off and holidays"],
    stays: "Phone numbers and your own notes",
  },
  {
    id: "till",
    name: "Pennybell",
    kind: "Till",
    over: [
      "Each booking as an open bill",
      "The deposit already paid",
      "Price changes from your list",
    ],
    back: ["Bills that are paid", "Extras sold at the counter"],
    stays: "Email addresses and visit history",
  },
  {
    id: "mail",
    name: "Inkwick",
    kind: "Mail",
    over: [
      "The confirmation, with directions",
      "A reminder the day before",
      "A note when the time moves",
    ],
    back: ["Replies, beside the booking", "Addresses that bounced"],
    stays: "What each guest has paid",
  },
  {
    id: "accounts",
    name: "Tallymoor",
    kind: "Accounts",
    over: ["The day's takings, by service", "Deposits, kept apart", "Refunds, with the reason"],
    back: ["Invoice numbers", "Invoices that are settled"],
    stays: "Guest names, unless they need an invoice",
  },
  {
    id: "lock",
    name: "Latchkin",
    kind: "Door lock",
    over: [
      "A door code for each booking",
      "When the code starts and ends",
      "Old codes to switch off",
    ],
    back: ["When the door was opened", "A warning for a low battery"],
    stays: "Who the code belongs to",
  },
  {
    id: "newsletter",
    name: "Foldnote",
    kind: "Newsletter",
    over: [
      "Guests who asked for your letter",
      "The month of their last visit",
      "What they came for",
    ],
    back: ["New sign-ups", "Guests who unsubscribed"],
    stays: "Everyone who did not say yes",
  },
];

export const START: { shown: ToolId; connected: ToolId[] } = {
  shown: "calendar",
  connected: ["calendar", "till", "lock"],
};
