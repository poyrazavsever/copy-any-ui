export type Member = { id: string; name: string; job: string; height: number };

/** Order matters: the letter travels from left to right. Heights are in body units, see clay.ts. */
export const crew: Member[] = [
  { id: "rusk", name: "Rusk", job: "sorts", height: 1.85 },
  { id: "dune", name: "Dune", job: "remembers", height: 2.8 },
  { id: "kobb", name: "Kobb", job: "answers", height: 1.85 },
  { id: "fern", name: "Fern", job: "books", height: 2.4 },
  { id: "pip", name: "Pip", job: "checks", height: 2.5 },
];
