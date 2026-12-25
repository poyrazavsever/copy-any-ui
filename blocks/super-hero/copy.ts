export const labels = ["circus", "library", "kitchen", "garage", "school"] as const;
export type Label = (typeof labels)[number];

/** One line for every pair, whichever way round the two words stand. */
const lines: Record<string, string> = {
  "circus+library": "Loud ideas, neatly filed. Nobody here gets shushed.",
  "circus+kitchen": "We juggle hot things. So far nothing has hit the floor.",
  "circus+garage": "Your shop does a somersault, and the brakes still work.",
  "circus+school": "You learn something and never notice it was a lesson.",
  "kitchen+library": "We read everything first. Then it goes in the pan.",
  "garage+library": "We look it up, then we take it apart.",
  "library+school": "Curious, quiet, and done by the end of term.",
  "garage+kitchen": "Good taste and a full set of spanners.",
  "kitchen+school": "Come in hungry, go home with the recipe.",
  "garage+school": "We fix it with you, so next time you can.",
};

export const lineFor = (a?: Label, b?: Label) =>
  a && b
    ? lines[[a, b].sort().join("+")]
    : a || b
      ? "One half is missing. Pick a word from the sheet."
      : "Two halves are missing. Pick your own from the sheet.";
