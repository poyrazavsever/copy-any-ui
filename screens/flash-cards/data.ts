export type Card = {
  front: string;
  back: string;
  note?: string;
  /** In how many days it comes back when you know it. */
  gap: number;
};
export type Tone = "orange" | "blue" | "white";
export type Deck = { id: string; name: string; tone: Tone; cards: Card[] };

/** Only the cards that are due today. */
export const DECKS: Deck[] = [
  {
    id: "hand",
    name: "Bones of the hand",
    tone: "orange",
    cards: [
      {
        front: "How many bones are in one hand, wrist included?",
        back: "27",
        note: "8 in the wrist, 5 in the palm, 14 in the fingers",
        gap: 4,
      },
      {
        front: "Which wrist bone is named after a boat?",
        back: "Scaphoid",
        note: "From the Greek word for boat",
        gap: 2,
      },
      {
        front: "Which wrist bone is named after the moon?",
        back: "Lunate",
        note: "From the side it looks like a crescent",
        gap: 3,
      },
      {
        front: "Which wrist bone is about the size of a pea?",
        back: "Pisiform",
        note: "You can feel it on the little finger side",
        gap: 2,
      },
      {
        front: "Which wrist bone has a hook?",
        back: "Hamate",
        note: "Hamus is Latin for hook",
        gap: 6,
      },
      {
        front: "Which is the largest bone in the wrist?",
        back: "Capitate",
        note: "It sits in the middle",
        gap: 4,
      },
      { front: "Which wrist bone carries the thumb?", back: "Trapezium", gap: 3 },
      { front: "What are the five long bones in the palm called?", back: "Metacarpals", gap: 6 },
      { front: "Which finger has two bones and not three?", back: "The thumb", gap: 5 },
    ],
  },
  {
    id: "kitchen",
    name: "Spanish kitchen words",
    tone: "blue",
    cards: [
      { front: "la sartén", back: "frying pan", gap: 2 },
      { front: "el cuchillo", back: "knife", gap: 5 },
      { front: "la cuchara", back: "spoon", gap: 5 },
      { front: "el tenedor", back: "fork", gap: 4 },
      { front: "la olla", back: "pot", gap: 2 },
      { front: "el horno", back: "oven", gap: 6 },
      { front: "la nevera", back: "fridge", gap: 3 },
      { front: "el fregadero", back: "sink", gap: 2 },
      { front: "la tabla de cortar", back: "cutting board", gap: 3 },
      { front: "el colador", back: "strainer", gap: 2 },
      { front: "la taza", back: "cup", gap: 6 },
      { front: "el plato", back: "plate", gap: 6 },
      { front: "el rallador", back: "grater", gap: 2 },
      { front: "la servilleta", back: "napkin", gap: 4 },
    ],
  },
  {
    id: "capitals",
    name: "Capital cities",
    tone: "white",
    cards: [
      { front: "Australia", back: "Canberra", note: "Not Sydney", gap: 3 },
      { front: "Canada", back: "Ottawa", note: "Not Toronto", gap: 3 },
      { front: "Brazil", back: "Brasília", note: "Since 1960, before that Rio de Janeiro", gap: 4 },
      { front: "Turkey", back: "Ankara", note: "Since 1923", gap: 6 },
      { front: "New Zealand", back: "Wellington", note: "At the foot of the North Island", gap: 2 },
      { front: "Morocco", back: "Rabat", note: "Not Casablanca", gap: 2 },
      { front: "Vietnam", back: "Hanoi", gap: 5 },
      { front: "Kenya", back: "Nairobi", gap: 6 },
      { front: "Mongolia", back: "Ulaanbaatar", gap: 2 },
      { front: "Peru", back: "Lima", gap: 6 },
      { front: "Finland", back: "Helsinki", gap: 5 },
      { front: "Portugal", back: "Lisbon", gap: 6 },
    ],
  },
];

/** The next six days and how many cards were already planned for each. */
export const AHEAD = [
  { day: "Fri", planned: 6 },
  { day: "Sat", planned: 11 },
  { day: "Sun", planned: 4 },
  { day: "Mon", planned: 9 },
  { day: "Tue", planned: 3 },
  { day: "Wed", planned: 7 },
];

/** Your answers so far, deck by deck: true for known. */
export type Answers = Record<string, boolean[]>;
export const HALF_WAY: Answers = { hand: [true, false] };
export const FINISHED: Answers = { hand: [true, false, true, true, true, false, true, true, true] };

export const deckOf = (id: string) => DECKS.find((deck) => deck.id === id) ?? (DECKS[0] as Deck);
export const due = (deck: Deck, answers: Answers) =>
  deck.cards.length - (answers[deck.id]?.length ?? 0);

/** Every day ahead with the cards of this round put in their place: again comes back tomorrow. */
export const plan = (deck: Deck, said: boolean[]) =>
  AHEAD.map(({ day, planned }, i) => ({
    day,
    planned,
    added: said.filter((known, at) => (known ? (deck.cards[at]?.gap ?? 1) : 1) === i + 1).length,
  }));
