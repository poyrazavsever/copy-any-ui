import type { FigureName } from "./figures";

export type Treatment = {
  id: FigureName;
  name: string;
  /** What happens in the session. */
  lead: string;
  feels: string;
  avoid: string;
  /** Session lengths with their price in whole pounds, shortest first. */
  sessions: { minutes: number; price: number }[];
};

export const PHONE = { label: "01632 960 284", href: "tel:+441632960284" };

export const TREATMENTS: Treatment[] = [
  {
    id: "back",
    name: "Back",
    lead: "Slow work along both sides of the spine, then two exercises to take home.",
    feels: "Firm and warm. You may be a little sore until the next day.",
    avoid:
      "If your legs feel numb or weak, or your bladder has changed, call a doctor straight away.",
    sessions: [
      { minutes: 30, price: 38 },
      { minutes: 45, price: 52 },
      { minutes: 60, price: 66 },
    ],
  },
  {
    id: "neck",
    name: "Neck",
    lead: "Gentle stretches for the neck and the tops of the shoulders, lying on your back.",
    feels: "Light at first, then steady. Your head is held the whole time.",
    avoid: "After a fall or a car accident, or with a sudden bad headache, see a doctor first.",
    sessions: [
      { minutes: 30, price: 38 },
      { minutes: 45, price: 52 },
    ],
  },
  {
    id: "knee",
    name: "Knee",
    lead: "We bend and straighten the joint for you, then work on the thigh above it.",
    feels: "A deep stretch over the kneecap. Say stop and we stop.",
    avoid: "If the knee is hot, badly swollen or will not take your weight, see a doctor first.",
    sessions: [
      { minutes: 30, price: 38 },
      { minutes: 45, price: 52 },
      { minutes: 60, price: 66 },
    ],
  },
  {
    id: "foot",
    name: "Foot",
    lead: "Thumbs along the arch, slow circles at the ankle, and a look at how you stand.",
    feels: "Strong under the heel, never ticklish for long.",
    avoid: "With an open wound, an infection or a newly swollen calf, see a doctor first.",
    sessions: [
      { minutes: 20, price: 28 },
      { minutes: 40, price: 46 },
    ],
  },
  {
    id: "hand",
    name: "Hand",
    lead: "Small, exact work on the palm, the thumb and the wrist. It fits in a lunch break.",
    feels: "Precise, and often tender at the base of the thumb.",
    avoid: "After a fall on the hand, or if your fingers stay numb, see a doctor first.",
    sessions: [
      { minutes: 20, price: 28 },
      { minutes: 30, price: 38 },
    ],
  },
];
