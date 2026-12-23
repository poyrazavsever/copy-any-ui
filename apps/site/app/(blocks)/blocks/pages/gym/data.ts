export const CLASSES = [
  {
    id: "basics",
    name: "Barbell basics",
    text: "Six people, one coach. You learn the squat, the press and the deadlift with an empty bar first.",
    time: "Mon, Wed, Fri at 07:00 and 18:30",
    photo: "plates",
    alt: "A stack of rubber weight plates",
  },
  {
    id: "kettlebell",
    name: "Kettlebell hour",
    text: "One bell, five movements, no mirror. Bring water, you will want it by minute twenty.",
    time: "Tue, Thu at 12:15 and 19:00",
    photo: "kettlebell",
    alt: "A worn kettlebell on a rubber floor",
  },
  {
    id: "rings",
    name: "Rings and pull",
    text: "For anyone chasing a first pull-up. Slow holds, bands, and plenty of rest between sets.",
    time: "Tue, Sat at 09:30",
    photo: "ring",
    alt: "A wooden gymnastic ring hanging from a strap",
  },
  {
    id: "floor",
    name: "Open floor",
    text: "The room is yours, with a coach on hand. Come with a plan or ask for one at the desk.",
    time: "Every day, 14:00 to 17:00",
    photo: "dumbbells",
    alt: "Two long racks of dumbbells",
  },
] as const;

export type ClassId = (typeof CLASSES)[number]["id"];

/** Monthly price in pounds for one to five sessions a week. */
export const PRICES = [34, 52, 66, 78, 86];
export const CLASS_PRICE = 8;
export const BAR_KG = 20;

export const ARTICLES = [
  {
    id: "empty-bar",
    title: "Why your first month happens with an empty bar",
    kind: "Technique, 4 min",
    photo: "morning",
    alt: "A kettlebell in hard morning light",
    body: [
      "The empty bar weighs 20 kg. That is enough to feel where it wants to drift, and light enough that nothing bad happens when it does.",
      "We ask new members for twelve sessions with it. You repeat the same three lifts until the path of the bar is boring. Then we hand you the smallest plates in the building.",
      "People who start this way are usually lifting more by spring than those who loaded up in week one, mostly because they never had to stop.",
    ],
  },
  {
    id: "small-plates",
    title: "The smallest plates in the room do most of the work",
    kind: "Programming, 3 min",
    photo: "kettlebells",
    alt: "Rows of kettlebells on a speckled floor",
    body: [
      "A jump from 40 to 45 kg is more than ten percent. Your legs may forgive that. Your shoulders will not.",
      "We keep pairs of 0.5 kg and 1.25 kg plates by every rack. Add one pair a week and write it down. By the end of the season the number looks like someone else wrote it.",
    ],
  },
  {
    id: "rest",
    title: "Rest three minutes. Yes, all three",
    kind: "Recovery, 2 min",
    photo: "chain",
    alt: "Heavy chain hung over a tyre",
    body: [
      "Between heavy sets the muscle is ready long before the nerves are. Ninety seconds feels fine and costs you a rep on the next set.",
      "There are clocks above both racks. Sit on the bench, drink something, talk to whoever is next to you. That is also training.",
    ],
  },
] as const;
