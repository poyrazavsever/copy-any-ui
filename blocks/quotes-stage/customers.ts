export type ShapeName = "circle" | "arch" | "leaf" | "clover" | "drop";

export type Customer = {
  id: string;
  name: string;
  initials: string;
  job: string;
  town: string;
  shape: ShapeName;
  /** The quote in three pieces: `stressed` is what the customer said loudest and gets the line. */
  quote: { before: string; stressed: string; after: string };
};

export const customers: Customer[] = [
  {
    id: "solveig",
    name: "Solveig Amundsen",
    initials: "SA",
    job: "Piano tuner",
    town: "Selwick Bay",
    shape: "circle",
    quote: {
      before:
        "I tune by ear, so my phone stays off until four. They pick up as if they sat next to me, and",
      stressed: "I have not lost a booking to voicemail",
      after: " since spring.",
    },
  },
  {
    id: "bao",
    name: "Bao Trinh",
    initials: "BT",
    job: "Tree surgeon",
    town: "Tarnbridge",
    shape: "arch",
    quote: {
      before: "You cannot take a call forty feet up an ash tree. Now I climb down to",
      stressed: "three jobs written out properly",
      after: ", with the address, the tree and what is wrong with it.",
    },
  },
  {
    id: "rania",
    name: "Rania Sleiman",
    initials: "RS",
    job: "Dressmaker",
    town: "Corran Mills",
    shape: "leaf",
    quote: {
      before: "A bride rang in tears on a Sunday. By the time I saw the note, someone had",
      stressed: "calmed her down and booked her in",
      after: " for Monday at nine.",
    },
  },
  {
    id: "gethin",
    name: "Gethin Prosser",
    initials: "GP",
    job: "Locksmith",
    town: "Hexley",
    shape: "clover",
    quote: {
      before: "I asked them for one thing:",
      stressed: "never promise a time I cannot keep",
      after: ". In two years they never have, and my customers have started to notice.",
    },
  },
  {
    id: "yetunde",
    name: "Yetunde Bello",
    initials: "YB",
    job: "Dog groomer",
    town: "Port Averil",
    shape: "drop",
    quote: {
      before:
        "With a wet spaniel in both hands, the phone used to win. Now it rings twice, somebody answers, and",
      stressed: "the dog gets all of me",
      after: ".",
    },
  },
];
