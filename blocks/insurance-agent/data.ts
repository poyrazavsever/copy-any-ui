export type ThingId =
  "visitor" | "bike" | "washer" | "pipe" | "laptop" | "window" | "dog" | "candle" | "plant";

export type Thing = {
  id: ThingId;
  label: string;
  /** Finishes the headline "What if ..." */
  question: string;
  cover: string;
  says: string;
  keep: string[];
  /** Touch area in the 1600 x 500 drawing: x, y, width, height */
  box: [number, number, number, number];
  /** Where the line starts, in the same drawing */
  dot: [number, number];
};

export const THINGS: Thing[] = [
  {
    id: "visitor",
    label: "Visitor on the stairs",
    question: "a visitor slips on the stairs?",
    cover: "Usually personal liability",
    says: "It often comes inside a contents policy and may answer if you were at fault. On shared stairs it is usually the building owner's insurer. Check your policy.",
    keep: ["Photos of the step", "Name, date and time", "Any letter, before you answer it"],
    box: [66, 190, 200, 300],
    dot: [84, 440],
  },
  {
    id: "bike",
    label: "Bike in the hall",
    question: "the bike in the hall is gone?",
    cover: "Usually contents insurance",
    says: "Many policies want an expensive bike named, and a proper lock if it stands in a shared hall. Check your policy for its limit for one item.",
    keep: ["The receipt", "Frame number and a photo", "The police crime reference"],
    box: [284, 230, 262, 180],
    dot: [416, 388],
  },
  {
    id: "washer",
    label: "Washing machine",
    question: "the washing machine leaks?",
    cover: "Usually contents insurance",
    says: "That is for your own things. Wet floors and ceilings are usually for buildings insurance, which your landlord holds if you rent. The worn hose itself is rarely covered.",
    keep: ["Photos before you mop", "The repairer's note on the cause", "A list of what got wet"],
    box: [566, 270, 150, 140],
    dot: [592, 392],
  },
  {
    id: "pipe",
    label: "Water pipe",
    question: "a pipe bursts in the wall?",
    cover: "Usually buildings insurance",
    says: "It usually pays for the damage, and often for opening the wall to find the leak. If you rent, tell your landlord the same day. Check your policy for the excess on water.",
    keep: ["The plumber's report", "Photos of the wet wall", "Receipts for urgent repairs"],
    box: [570, 66, 222, 196],
    dot: [776, 210],
  },
  {
    id: "laptop",
    label: "Laptop",
    question: "the laptop drinks the coffee?",
    cover: "Usually contents, with an extra",
    says: "Spills usually need accidental damage cover, which is often an extra. If the laptop belongs to work, ask your employer first. Check your policy.",
    keep: ["The receipt", "The serial number", "The repair shop's quote"],
    box: [822, 236, 146, 174],
    dot: [896, 352],
  },
  {
    id: "window",
    label: "Window",
    question: "a ball finds the window?",
    cover: "Usually buildings insurance",
    says: "Glass in windows usually belongs to the building, so tenants ring the landlord first. If you know who kicked the ball, their liability cover may answer.",
    keep: ["Photos, with the ball", "The glazier's bill", "The name of the player"],
    box: [972, 100, 164, 176],
    dot: [972, 292],
  },
  {
    id: "dog",
    label: "Dog",
    question: "the dog eats a sock?",
    cover: "Usually pet insurance",
    says: "It may pay the vet, less your excess, if the problem is new. If the dog hurts somebody, that is a liability question. Check your policy for both.",
    keep: ["The vet's notes and bill", "The microchip number", "Vaccination dates"],
    box: [990, 288, 150, 122],
    dot: [1058, 392],
  },
  {
    id: "candle",
    label: "Candle",
    question: "the candle meets the curtain?",
    cover: "Usually contents insurance",
    says: "Get out and ring 999 first. Contents usually answers for the curtain, buildings insurance for the walls. A scorch without a fire may need accidental damage cover.",
    keep: ["Photos of every room", "Burnt things, until told otherwise", "Any fire service report"],
    box: [1142, 200, 130, 210],
    dot: [1258, 372],
  },
  {
    id: "plant",
    label: "Balcony plant",
    question: "the balcony plant takes off?",
    cover: "Usually personal liability",
    says: "It often comes inside a contents policy and may answer for the dent if you were careless. In a storm, the car's own insurance is often the one to ask.",
    keep: ["Photos of pot and car", "The car owner's details", "What the weather did that day"],
    box: [1306, 196, 106, 214],
    dot: [1404, 448],
  },
];

export const TOPICS = ["My home", "My car", "My shop", "A claim", "Something else"] as const;
export type Topic = (typeof TOPICS)[number];

export const MOMENTS: {
  id: string;
  title: string;
  topic: Topic;
  look: [string, string][];
  skip: [string, string][];
}[] = [
  {
    id: "together",
    title: "We moved in together",
    topic: "My home",
    look: [
      ["One contents policy, both names", "A partner who is not named may not be covered."],
      ["What it would cost to buy it all again", "Go room by room. Most people guess too low."],
      ["Bikes, rings, cameras", "Anything above the limit for one item usually has to be listed."],
    ],
    skip: [
      ["A second contents policy", "Two policies rarely pay twice for one sofa."],
      ["Buildings insurance, if you rent", "That is usually your landlord's to buy."],
    ],
  },
  {
    id: "car",
    title: "I bought my first car",
    topic: "My car",
    look: [
      ["Third party cover, at the very least", "The law asks for it before you drive on the road."],
      ["The price of comprehensive", "It covers more and is sometimes the cheaper quote."],
      ["The true main driver", "Naming a parent who rarely drives it can void the policy."],
    ],
    skip: [
      ["Breakdown cover you already have", "Look at your bank account and the car's warranty."],
      ["A better courtesy car", "If the bus would do for a week, let it."],
    ],
  },
  {
    id: "shop",
    title: "I am opening a shop",
    topic: "My shop",
    look: [
      ["Employers' liability", "Required by law for nearly everyone who employs staff."],
      ["Public liability", "For the customer who meets your wet floor."],
      ["Stock, fittings and lost trade", "Ask how long it pays while you are shut."],
    ],
    skip: [
      ["Shopfront glass, sometimes", "Read the lease. It may be the landlord's job."],
      ["Goods in transit", "Not needed if nothing leaves the shop in your van."],
    ],
  },
];

export const CLAIMS: { id: string; label: string; steps: [string, string][]; papers: string[] }[] =
  [
    {
      id: "water",
      label: "Water got in",
      steps: [
        ["Turn the water off", "Use the stopcock. Keep away from wet sockets and lights."],
        ["Warn the people below", "Early is kinder, and cheaper."],
        ["Take photos before you tidy", "The ceiling, the floor, the thing that leaked."],
        ["Ring before you order repairs", "Stopping the damage is usually fine. Keep the receipt."],
      ],
      papers: [
        "Policy number",
        "Photos of the damage",
        "Plumber's note on the cause",
        "List of damaged things, with age and price",
        "Receipts for urgent repairs",
      ],
    },
    {
      id: "theft",
      label: "Something was stolen",
      steps: [
        ["Ring the police", "101, or 999 if someone may still be there."],
        ["Ask for the crime reference", "Insurers usually want it before anything else."],
        ["Block cards and phones", "Your bank and your network do this day and night."],
        ["Tell the insurer soon", "Many policies set a time limit. Check yours."],
      ],
      papers: [
        "Policy number",
        "Crime reference number",
        "List of what is missing",
        "Receipts, or photos of you with it",
        "Photos of the broken lock or door",
      ],
    },
    {
      id: "hurt",
      label: "Someone got hurt",
      steps: [
        ["Get help first", "Ring 999 in an emergency. Paperwork can wait."],
        ["Write down what happened", "Today, while you remember. Add photos."],
        ["Be kind, but promise nothing", "Let the insurer decide on blame and payment."],
        ["Pass letters on unanswered", "Send them to us or your insurer straight away."],
      ],
      papers: [
        "Policy number",
        "Your own notes, dated",
        "Photos of the place",
        "Names of anyone who saw it",
        "Every letter or email you receive",
      ],
    },
    {
      id: "car",
      label: "I bumped the car",
      steps: [
        ["Stop, and check everyone", "Ring 999 if anyone is hurt or the road is blocked."],
        ["Swap details", "Names, addresses, registrations and insurers."],
        ["Photograph both cars", "And the road, the signs and the weather."],
        ["Tell your insurer anyway", "Most policies ask for it, even if you do not claim."],
      ],
      papers: [
        "Policy number",
        "The other driver's details",
        "Photos of both cars",
        "Sketch of who was where",
        "Dashcam file, if there is one",
      ],
    },
  ];

/** Yearly price in pounds before Insurance Premium Tax, and our share in percent. */
export const PAID = [
  { name: "Contents, two rooms", price: 120, share: 20 },
  { name: "First car", price: 600, share: 6 },
  { name: "Small shop", price: 850, share: 18 },
];

export const DAYS = [
  { id: "Monday", short: "Mon", from: 9, to: 17 },
  { id: "Tuesday", short: "Tue", from: 9, to: 17 },
  { id: "Wednesday", short: "Wed", from: 9, to: 17 },
  { id: "Thursday", short: "Thu", from: 9, to: 19 },
  { id: "Friday", short: "Fri", from: 9, to: 17 },
  { id: "Saturday", short: "Sat", from: 10, to: 13 },
];
export const TAKEN = ["Monday 9", "Monday 10", "Tuesday 13", "Wednesday 11", "Friday 16"];
