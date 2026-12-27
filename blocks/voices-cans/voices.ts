export type Voice = {
  id: string;
  name: string;
  initials: string;
  bought: string;
  /** Short enough for the string: 34 letters at most. */
  line: string;
  rest: string;
  tin: "sky" | "tomato";
};

export const voices: Voice[] = [
  {
    id: "mira",
    name: "Mira Okafor",
    initials: "MO",
    bought: "Hop step stool",
    line: "The step stool has survived twins.",
    rest: "Two years of jumping, painting and one bath. The feet needed new felt, and you posted it the same week.",
    tin: "tomato",
  },
  {
    id: "jonas",
    name: "Jonas Lind",
    initials: "JL",
    bought: "Burrow bed",
    line: "Lovely bed, dreadful manual.",
    rest: "Step nine shows a screw that is not in the box. One call sorted it, but by then she was asleep on the floor.",
    tin: "sky",
  },
  {
    id: "priya",
    name: "Priya Shah",
    initials: "PS",
    bought: "Low shelf",
    line: "She tidies up. I have proof.",
    rest: "She can reach every shelf, so everything goes back. Usually to the wrong one, but it goes back.",
    tin: "tomato",
  },
  {
    id: "tom",
    name: "Tom Brandt",
    initials: "TB",
    bought: "Puddle table",
    line: "The table wobbled for a week.",
    rest: "Our floor is older than the street, so it is not all your fault. I would still put levelling feet in the box.",
    tin: "sky",
  },
  {
    id: "ana",
    name: "Ana Esteves",
    initials: "AE",
    bought: "Notch chair",
    line: "He does homework sitting down.",
    rest: "That is new. The seat has moved up twice since he was four, and there are three notches to go.",
    tin: "tomato",
  },
  {
    id: "kit",
    name: "Kit Wallace",
    initials: "KW",
    bought: "Toy chest",
    line: "It came back better than new.",
    rest: "You sanded four years of crayon off the lid. Our youngest started on the next four that evening.",
    tin: "sky",
  },
];
