export type ColumnId = "todo" | "making" | "checking" | "done";
export type PersonId = "ida" | "teo" | "ruth" | "bram" | "noor";
export type Tag = "Kiln" | "Photos" | "Shop" | "Press";
export type Picture = "bowls" | "glaze" | "box";

export type Card = {
  id: string;
  title: string;
  tag: Tag;
  who: PersonId;
  due: string;
  steps: [done: number, all: number];
  note?: string;
  picture?: Picture;
};

export type Order = Record<ColumnId, string[]>;

export const columns: { id: ColumnId; name: string }[] = [
  { id: "todo", name: "To do" },
  { id: "making", name: "Making" },
  { id: "checking", name: "Checking" },
  { id: "done", name: "Done" },
];

export const people: { id: PersonId; name: string; initials: string }[] = [
  { id: "ida", name: "Ida", initials: "IV" },
  { id: "teo", name: "Teo", initials: "TB" },
  { id: "ruth", name: "Ruth", initials: "RO" },
  { id: "bram", name: "Bram", initials: "BK" },
  { id: "noor", name: "Noor", initials: "NA" },
];

export const firstCards: Card[] = [
  {
    id: "care",
    title: "Write the care card",
    tag: "Shop",
    who: "ida",
    due: "7 Nov",
    steps: [0, 3],
    note: "Dishwasher yes, microwave yes, oven no.",
  },
  {
    id: "courier",
    title: "Send samples to the press",
    tag: "Press",
    who: "noor",
    due: "6 Nov",
    steps: [1, 4],
  },
  {
    id: "gifts",
    title: "Price the gift sets",
    tag: "Shop",
    who: "ruth",
    due: "10 Nov",
    steps: [0, 2],
  },
  {
    id: "bowls",
    title: "Photograph the six bowls",
    tag: "Photos",
    who: "teo",
    due: "6 Nov",
    steps: [4, 6],
    picture: "bowls",
  },
  {
    id: "firing",
    title: "Second firing, dinner plates",
    tag: "Kiln",
    who: "bram",
    due: "8 Nov",
    steps: [1, 3],
    note: "The big kiln is free from Thursday.",
  },
  {
    id: "glaze",
    title: "Match the blue glaze",
    tag: "Kiln",
    who: "ruth",
    due: "5 Nov",
    steps: [3, 4],
    note: "Batch four came out too green.",
    picture: "glaze",
  },
  {
    id: "letter",
    title: "Letter to the shops",
    tag: "Press",
    who: "noor",
    due: "7 Nov",
    steps: [2, 3],
  },
  {
    id: "box",
    title: "Boxes and tissue paper",
    tag: "Shop",
    who: "ida",
    due: "3 Nov",
    steps: [3, 3],
    picture: "box",
  },
  {
    id: "name",
    title: "Name the collection",
    tag: "Press",
    who: "bram",
    due: "28 Oct",
    steps: [2, 2],
  },
];

export const firstOrder: Order = {
  todo: ["care", "courier", "gifts"],
  making: ["bowls", "firing"],
  checking: ["glaze", "letter"],
  done: ["box", "name"],
};
