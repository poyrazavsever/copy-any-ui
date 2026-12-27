export type ToolName = "ruler" | "brush" | "key" | "pen" | "lens";

/** One blade for each thing the product does, top of the knife first. */
export const FEATURES: { id: string; tab: string; tool: ToolName; title: string; text: string }[] =
  [
    {
      id: "rent",
      tab: "Rent",
      tool: "ruler",
      title: "See who has paid",
      text: "Sill reads your bank feed each morning and ticks off every flat. If someone is three days late, it drafts a polite note and waits for your nod.",
    },
    {
      id: "repairs",
      tab: "Repairs",
      tool: "brush",
      title: "A leak gets a date",
      text: "Your tenant sends a photo, you pick one of your own trades, and all three of you look at the same day and time.",
    },
    {
      id: "keys",
      tab: "Keys",
      tool: "key",
      title: "Know who holds which key",
      text: "Front door, cellar, letterbox. Every set has a name next to it and a day it should come back.",
    },
    {
      id: "papers",
      tab: "Papers",
      tool: "pen",
      title: "Sign it on the stairs",
      text: "Leases, inventories and meter readings arrive half filled in with what Sill already knows. Two signatures and they are filed.",
    },
    {
      id: "tax-year",
      tab: "Tax year",
      tool: "lens",
      title: "Nothing left to hunt for",
      text: "Each receipt sits with the right flat and the right year. When it ends, your accountant gets one tidy file.",
    },
  ];
