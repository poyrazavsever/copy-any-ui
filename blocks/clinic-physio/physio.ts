export type PlaceId = "neck" | "shoulder" | "elbow" | "back" | "wrist" | "hip" | "knee" | "ankle";
export type TherapistId = "maren" | "tomasz" | "adaeze";

export type Place = {
  id: PlaceId;
  name: string;
  /** How it reads in the middle of a sentence. */
  my: string;
  causes: [string, string, string];
  /** Visits many people need, first visit included. */
  visits: [number, number];
  therapist: TherapistId;
  /** When physiotherapy is not the first stop. */
  urgent: string;
  wear: string;
};

export const PLACES: Place[] = [
  {
    id: "neck",
    name: "Neck",
    my: "neck",
    causes: [
      "Hours at a screen without a break",
      "A night in an awkward position",
      "Muscles that tighten under stress",
    ],
    visits: [2, 5],
    therapist: "maren",
    urgent:
      "After a crash or a hard fall, or with weak or numb arms or legs, call 999 before you call us.",
    wear: "Wear a vest top or a loose T-shirt, so we can see your neck and shoulders move.",
  },
  {
    id: "shoulder",
    name: "Shoulder",
    my: "shoulder",
    causes: [
      "Tendons irritated by reaching overhead",
      "A joint that slowly stiffened, often called frozen shoulder",
      "A fall or a sudden pull",
    ],
    visits: [4, 8],
    therapist: "tomasz",
    urgent: "Pain that comes with a tight chest, sweating or short breath: call 999 now.",
    wear: "Wear a vest top, so we can see your shoulder blade move.",
  },
  {
    id: "elbow",
    name: "Elbow",
    my: "elbow",
    causes: [
      "A lot of gripping or twisting, often called tennis elbow",
      "A new tool, racket or weekend project",
      "Leaning on it for long spells",
    ],
    visits: [3, 6],
    therapist: "tomasz",
    urgent:
      "If you fell and cannot straighten the arm, or the joint looks out of shape, go to A&E first.",
    wear: "Short sleeves are enough. Bring the tool or racket if you suspect one.",
  },
  {
    id: "wrist",
    name: "Wrist",
    my: "wrist",
    causes: [
      "Repeated typing, lifting or gripping",
      "Stiffness after a cast comes off",
      "A squeezed nerve, which can make fingers tingle",
    ],
    visits: [3, 6],
    therapist: "tomasz",
    urgent: "If it swelled up after a fall and hurts to touch, have it checked for a break first.",
    wear: "Short sleeves are enough. Please leave rings and watches at home.",
  },
  {
    id: "back",
    name: "Lower back",
    my: "lower back",
    causes: [
      "A strain from lifting or twisting",
      "Long spells of sitting",
      "Often no single cause is found, and that is common",
    ],
    visits: [3, 6],
    therapist: "maren",
    urgent:
      "Numb between the legs, new trouble with bladder or bowels, or weak legs: go to A&E now.",
    wear: "Wear a T-shirt and soft trousers you can bend in.",
  },
  {
    id: "hip",
    name: "Hip",
    my: "hip",
    causes: [
      "Sore tendons on the outside of the hip",
      "Wear in the joint, known as osteoarthritis",
      "A quick jump in walking or running",
    ],
    visits: [4, 8],
    therapist: "adaeze",
    urgent: "If you fell and cannot put weight on the leg, call 999 or go to A&E first.",
    wear: "Bring shorts and the shoes you walk in most.",
  },
  {
    id: "knee",
    name: "Knee",
    my: "knee",
    causes: [
      "Soreness around the kneecap from stairs or running",
      "A twist that strained a ligament or cartilage",
      "Wear in the joint, known as osteoarthritis",
    ],
    visits: [4, 8],
    therapist: "adaeze",
    urgent: "A hot, swollen knee with a fever needs a doctor the same day.",
    wear: "Bring shorts and the shoes you walk in most.",
  },
  {
    id: "ankle",
    name: "Ankle",
    my: "ankle",
    causes: [
      "A sprain from rolling the foot",
      "An Achilles tendon that is sore in the morning",
      "Stiffness after a cast or a boot",
    ],
    visits: [3, 6],
    therapist: "adaeze",
    urgent:
      "If you cannot take four steps on it, go to A&E. A warm, swollen calf needs a doctor today.",
    wear: "Bring shorts, and both shoes you walk in most. We read the soles.",
  },
];

export const placeOf = (id: PlaceId) => PLACES.find((p) => p.id === id) as Place;

export const THERAPISTS: Record<
  TherapistId,
  { name: string; first: string; areas: string; days: string; note: string }
> = {
  maren: {
    name: "Maren Holt",
    first: "Maren",
    areas: "Neck and lower back",
    days: "Mon, Tue, Thu",
    note: "Eleven years in hospital wards before opening the practice. Explains things with a tea towel.",
  },
  tomasz: {
    name: "Tomasz Wilde",
    first: "Tomasz",
    areas: "Shoulder, elbow and wrist",
    days: "Tue, Wed, Fri",
    note: "Looks after climbers, decorators and new parents. Speaks Polish and English.",
  },
  adaeze: {
    name: "Adaeze Quill",
    first: "Adaeze",
    areas: "Hip, knee and ankle",
    days: "Mon, Wed, Sat",
    note: "Works with runners and with people after an operation. Will ask to see your shoes.",
  },
};
export const THERAPIST_IDS = Object.keys(THERAPISTS) as TherapistId[];

export type VisitKind = "first" | "next";
export const VISITS: Record<VisitKind, { name: string; minutes: number; price: number }> = {
  first: { name: "First visit", minutes: 50, price: 62 },
  next: { name: "Follow-up visit", minutes: 30, price: 44 },
};
export const HOME_VISIT = { name: "Visit at your home", minutes: 50, price: 85 };

/** What a number of visits costs together, the first one included. */
export const costOf = (visits: number) => VISITS.first.price + (visits - 1) * VISITS.next.price;

/** The first visit, minute by minute. The minutes add up to VISITS.first.minutes. */
export const STEPS = [
  {
    minutes: 10,
    name: "You talk",
    text: "When it started, what makes it worse, what you want to get back to.",
  },
  {
    minutes: 15,
    name: "We look",
    text: "You bend, reach and walk. We test strength and movement, and stop when you say so.",
  },
  {
    minutes: 15,
    name: "We treat",
    text: "Hands-on work or guided movement, only after we agree on it together.",
  },
  {
    minutes: 10,
    name: "You leave with a plan",
    text: "Two or three exercises, on paper, and an honest guess at how many visits.",
  },
];

export const TIMES = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
];

type Day = { day: string; date: string; free: string[] };

/** January 2027. Each therapist only has the days listed in THERAPISTS. */
export const DIARY: Record<TherapistId, Day[]> = {
  maren: [
    { day: "Monday", date: "11 January", free: ["11:00", "16:00"] },
    { day: "Tuesday", date: "12 January", free: ["09:00", "13:00", "17:00"] },
    { day: "Thursday", date: "14 January", free: ["08:00", "10:00", "14:00", "15:00"] },
    { day: "Monday", date: "18 January", free: ["08:00", "09:00", "13:00", "15:00", "16:00"] },
    { day: "Tuesday", date: "19 January", free: ["10:00", "11:00", "14:00", "17:00"] },
  ],
  tomasz: [
    { day: "Tuesday", date: "12 January", free: ["15:00"] },
    { day: "Wednesday", date: "13 January", free: ["08:00", "11:00", "14:00"] },
    { day: "Friday", date: "15 January", free: ["09:00", "10:00", "13:00", "16:00"] },
    { day: "Tuesday", date: "19 January", free: ["08:00", "10:00", "14:00", "17:00"] },
    { day: "Wednesday", date: "20 January", free: ["09:00", "11:00", "13:00", "15:00", "16:00"] },
  ],
  adaeze: [
    { day: "Monday", date: "11 January", free: ["10:00", "17:00"] },
    { day: "Wednesday", date: "13 January", free: ["09:00", "13:00", "16:00"] },
    { day: "Saturday", date: "16 January", free: ["09:00", "11:00"] },
    { day: "Monday", date: "18 January", free: ["08:00", "11:00", "14:00", "15:00"] },
    { day: "Wednesday", date: "20 January", free: ["10:00", "13:00", "14:00", "17:00"] },
  ],
};
