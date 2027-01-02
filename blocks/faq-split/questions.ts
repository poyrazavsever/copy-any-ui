export type Question = {
  id: string;
  ask: string;
  /** The answer in one line, set large. */
  short: string;
  more: string[];
  /** Point these at your own pages. */
  link: { label: string; href: string };
};

export const questions: Question[] = [
  {
    id: "outside",
    ask: "Is it covered locked up outside?",
    short: "Yes, if the frame is locked to something fixed.",
    more: [
      "Use a lock from our list, around the frame and a stand, a railing or a wall anchor. A lock through the wheel alone does not count.",
      "From midnight to five in the morning the bike needs to be indoors. A locked shed is fine.",
    ],
    link: { label: "See the locks we accept", href: "#locks" },
  },
  {
    id: "theft",
    ask: "What do I do after a theft?",
    short: "Tell the police first, then tell us.",
    more: [
      "Report it within 24 hours and ask for the crime number. Send us that number, a photo of the bike and the receipt for your lock.",
      "Once we have everything, we aim to answer within five working days.",
    ],
    link: { label: "Start a theft claim", href: "#theft-claim" },
  },
  {
    id: "excess",
    ask: "How much of a claim do I pay?",
    short: "The first £75, whatever the claim.",
    more: [
      "If a repair we accept costs £310, you pay £75 and we pay £235.",
      "Two bikes damaged in the same accident count as one claim, so you pay the £75 once.",
    ],
    link: { label: "Read three worked examples", href: "#examples" },
  },
  {
    id: "crash",
    ask: "Do you pay for crash damage?",
    short: "Yes for sudden damage, no for wear.",
    more: [
      "A crash, a fall or a knock in a car park is what the cover is for. Tyres, chains and brake pads that wear out with riding are not.",
      "Take photos before anything is repaired, and keep the broken parts until we have answered.",
    ],
    link: { label: "Find a repair shop near you", href: "#repair-shops" },
  },
  {
    id: "abroad",
    ask: "Can I take my bike abroad?",
    short: "Up to 60 days a year, anywhere in Europe.",
    more: [
      "The rules are the same as at home, from Spain to Sweden, and so is the £75.",
      "On a plane the bike is covered while it travels in a hard case or a bike box. Going for longer? Ring us before you leave.",
    ],
    link: { label: "Get a letter for your trip", href: "#travel-letter" },
  },
  {
    id: "electric",
    ask: "Are electric bikes covered?",
    short: "Yes, if the motor stops helping at 15.5 mph.",
    more: [
      "The battery is covered together with the bike, as long as it is locked in place or stored indoors.",
      "In Great Britain, a bike that assists beyond that speed is usually treated as a moped. It needs motor insurance, which we do not sell.",
    ],
    link: { label: "Check your electric bike", href: "#electric-check" },
  },
  {
    id: "value",
    ask: "What is an older bike worth?",
    short: "New for old, for the first three years.",
    more: [
      "If your bike is stolen in that time, we go by the price of the same model new, up to the sum you insured.",
      "After three years we go by what a similar used bike costs on the day. Keep the receipt, it makes this part quick.",
    ],
    link: { label: "Work out the sum to insure", href: "#sum-insured" },
  },
  {
    id: "leave",
    ask: "Can I leave before the year is up?",
    short: "Yes, on any day, and there is no fee.",
    more: [
      "In the first 14 days you get everything back, if you have not made a claim.",
      "After that we return the full months you have not used. On a £96 year, leaving after five months gives you £56 back. Once a claim is paid, nothing is returned.",
    ],
    link: { label: "End your cover online", href: "#end-cover" },
  },
];

export const person = {
  name: "Bram Uldall",
  hours: ["Monday to Friday, 8.00 to 18.00", "Saturday, 9.00 to 13.00"],
  phone: "01632 960439",
  href: "tel:+441632960439",
};
