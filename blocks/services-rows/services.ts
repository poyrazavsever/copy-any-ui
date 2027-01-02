export type ArtName = "wireframe" | "type" | "code" | "test" | "launch";

export interface Service {
  id: ArtName;
  name: string;
  text: string;
  /** Three things the client holds in their hands at the end. */
  gets: [string, string, string];
  /** Shortest and longest time, in weeks. */
  weeks: [number, number];
  /** Starting price in pounds. */
  from: number;
}

/** Where the "Ask about" links go. */
export const contact = "hello@fernhollow.example";

export const services: Service[] = [
  {
    id: "wireframe",
    name: "Product planning",
    text: "We talk to the people who will use it and decide what to build first. Every screen is sketched before anyone writes code.",
    gets: ["Notes from six interviews", "Wireframes of every screen", "A build plan with costs"],
    weeks: [2, 3],
    from: 4800,
  },
  {
    id: "type",
    name: "Brand and type",
    text: "A name that fits, a logo that works at sixteen pixels, and letters people can read on a cheap phone in the sun.",
    gets: ["Logo and its source files", "Typefaces and colours", "A short guide with examples"],
    weeks: [4, 5],
    from: 9500,
  },
  {
    id: "code",
    name: "Design and code",
    text: "The same two people design and build your product. You click through a working version every Friday.",
    gets: ["A finished web app", "Components your team can reuse", "Code in your own account"],
    weeks: [8, 12],
    from: 28000,
  },
  {
    id: "test",
    name: "User testing",
    text: "Eight people try your product while we watch and stay quiet. You see where they stop, and what to repair first.",
    gets: [
      "Eight recorded sessions",
      "Problems sorted by weight",
      "New sketches for the worst three",
    ],
    weeks: [2, 2],
    from: 3600,
  },
  {
    id: "launch",
    name: "Launch support",
    text: "We are there on the day and for the month after it. Small faults are repaired while your team learns the ropes.",
    gets: ["A checklist for the day", "Four weeks of repairs", "A handover with your team"],
    weeks: [4, 4],
    from: 2900,
  },
];

export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export const weeksText = ([min, max]: [number, number]) =>
  min === max ? `${min} weeks` : `${min} to ${max} weeks`;

/** Everything one after another. The sentence above the rows is made from this. */
export const together = services.reduce(
  (sum, v) => ({
    weeks: [sum.weeks[0] + v.weeks[0], sum.weeks[1] + v.weeks[1]] as [number, number],
    from: sum.from + v.from,
  }),
  { weeks: [0, 0] as [number, number], from: 0 },
);
