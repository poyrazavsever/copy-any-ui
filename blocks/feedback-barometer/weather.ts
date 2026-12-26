export type Weather = {
  name: string;
  ask: string;
  reasons: string[];
  thanks: string;
  after: string;
};

/** Left to right around the dial. */
export const weathers: Weather[] = [
  {
    name: "Stormy",
    ask: "What went wrong?",
    reasons: ["It broke again", "Nobody called me", "The price went up"],
    thanks: "Sorry about the storm",
    after: "Ruth runs the workshop and reads the stormy ones first.",
  },
  {
    name: "Rain",
    ask: "What let you down?",
    reasons: ["The long wait", "The price", "No clear answer"],
    thanks: "Sorry it rained",
    after: "We go through every answer on Friday, at the bench.",
  },
  {
    name: "Change",
    ask: "What would have made it better?",
    reasons: ["A text when it’s ready", "A quicker repair", "Later hours"],
    thanks: "Thanks, noted",
    after: "We go through every answer on Friday, at the bench.",
  },
  {
    name: "Fair",
    ask: "What went well?",
    reasons: ["Ready on time", "Good advice", "A fair price"],
    thanks: "Thanks, glad it went well",
    after: "We read these out on Friday, at the bench.",
  },
  {
    name: "Very dry",
    ask: "What made it so good?",
    reasons: ["You saved my kettle", "Done the same day", "You showed me how"],
    thanks: "Thanks, you made our day",
    after: "This one goes on the wall above the bench.",
  },
];

/** Example data: where this week's other visitors left the needle, 0 is stormy and 1 is very dry. */
export const week = [
  0.72, 0.81, 0.66, 0.94, 0.77, 0.52, 0.88, 0.7, 0.31, 0.79, 0.84, 0.61, 0.97, 0.74, 0.12, 0.69,
  0.9, 0.57, 0.76, 0.83, 0.43, 0.73, 0.86,
];

/** Half the sweep of the needle, in degrees. */
export const sweep = 84;
export const angleOf = (v: number) => (v - 0.5) * 2 * sweep;
export const indexOf = (v: number) => Math.max(0, Math.min(4, Math.round(v * 4)));
