/**
 * The twenty milk teeth and their usual ages, in the order a dentist counts them:
 * top right to top left, then bottom left to bottom right (right and left are the child's own).
 * Ages are the common ranges: `comes` in months, `falls` in years.
 */
type Kind = "front" | "side" | "canine" | "molar" | "back";
export type Tooth = {
  number: number;
  letter: string;
  kind: Kind;
  upper: boolean;
  name: string;
  nickname: string;
  comes: [number, number];
  falls: [number, number];
};

const NAMES: Record<Kind, [string, string]> = {
  front: ["central incisor", "The front door"],
  side: ["lateral incisor", "The neighbor"],
  canine: ["canine", "The pointy one"],
  molar: ["first molar", "The cracker cruncher"],
  back: ["second molar", "The one at the very back"],
};

const AGES: Record<"upper" | "lower", Record<Kind, [Tooth["comes"], Tooth["falls"]]>> = {
  upper: {
    front: [
      [8, 12],
      [6, 7],
    ],
    side: [
      [9, 13],
      [7, 8],
    ],
    canine: [
      [16, 22],
      [10, 12],
    ],
    molar: [
      [13, 19],
      [9, 11],
    ],
    back: [
      [25, 33],
      [10, 12],
    ],
  },
  lower: {
    front: [
      [6, 10],
      [6, 7],
    ],
    side: [
      [10, 16],
      [7, 8],
    ],
    canine: [
      [17, 23],
      [9, 12],
    ],
    molar: [
      [14, 18],
      [9, 11],
    ],
    back: [
      [23, 31],
      [10, 12],
    ],
  },
};

const HALF: Kind[] = ["back", "molar", "canine", "side", "front"];
export const ORDER: Kind[] = [...HALF, ...[...HALF].reverse()];

export const TEETH: Tooth[] = Array.from({ length: 20 }, (_, i) => {
  const upper = i < 10;
  const kind = ORDER[i % 10];
  const right = i < 5 || i >= 15;
  const [comes, falls] = AGES[upper ? "upper" : "lower"][kind];
  return {
    number: i + 1,
    letter: "ABCDEFGHIJKLMNOPQRST"[i],
    kind,
    upper,
    name: `${upper ? "Upper" : "Lower"} ${right ? "right" : "left"} ${NAMES[kind][0]}`,
    nickname: NAMES[kind][1],
    comes,
    falls,
  };
});

export type ToothState = "hidden" | "coming" | "here" | "wobbly" | "gone";

export function stateAt({ comes, falls }: Tooth, months: number): ToothState {
  if (months < comes[0]) return "hidden";
  if (months < comes[1]) return "coming";
  if (months < falls[0] * 12) return "here";
  return months < falls[1] * 12 ? "wobbly" : "gone";
}

/** The slider walks month by month to three years, then in quarters to twelve. */
export const AGE_STEPS = 72;
export const ALL_TWENTY = 36;
export const monthsAt = (step: number) => (step <= 36 ? step : 36 + (step - 36) * 3);

export function ageLabel(months: number) {
  if (months === 0) return "Newborn";
  if (months < 24) return months === 1 ? "1 month" : `${months} months`;
  const rest = months % 12;
  return `${Math.floor(months / 12)} years${rest ? ` ${rest} mo` : ""}`;
}
