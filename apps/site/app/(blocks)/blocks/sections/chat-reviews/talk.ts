// The portraits are AI made and shared with the quote section. Nobody in them is a real person.
export type Person = { name: string; owns: string; photo: string };

const photo = (n: number) => `/sections/big-quote/person-${n}.jpg`;

export const people = {
  owen: { name: "Owen", owns: "Ferris sofa, two years", photo: photo(1) },
  tess: { name: "Tess", owns: "Ferris corner, since spring", photo: photo(2) },
  amina: { name: "Amina", owns: "Ferris sofa, five months", photo: photo(3) },
  karim: { name: "Karim", owns: "Ferris armchair, one year", photo: photo(4) },
} satisfies Record<string, Person>;

export type PersonId = keyof typeof people;
export type Question = { ask: string; from: PersonId; answer: string };

export const opening = {
  first: { from: "owen", text: "Bought it for guests. Now I sleep on it." },
  next: {
    ask: "Does it survive kids?",
    from: "tess",
    answer: "Three kids, one dog, and it still looks new.",
  },
} satisfies { first: { from: PersonId; text: string }; next: Question };

export const questions: Question[] = [
  {
    ask: "How was delivery?",
    from: "amina",
    answer: "Two men, fourth floor, no lift. They were still smiling.",
  },
  {
    ask: "Is it too firm?",
    from: "karim",
    answer: "For a week, yes. Now nobody can get me up.",
  },
  {
    ask: "Would you buy it again?",
    from: "owen",
    answer: "I did. My mother has the green one.",
  },
];
