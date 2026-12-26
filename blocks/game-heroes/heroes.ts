/* The six heroes, from the outermost doll to the one in the middle. */

export type ColourId = "ultramarine" | "mint" | "rose" | "cherry" | "cream";
export type HeroId = "bram" | "pearl" | "juno" | "nell" | "tuck" | "pip";

export type Hero = {
  id: HeroId;
  name: string;
  trade: string;
  /** Might, speed, nerve and luck, from 1 to 10. Every hero has 22 in all. */
  stats: [number, number, number, number];
  move: string;
  does: string;
  colour: ColourId;
};

export const statNames = ["Might", "Speed", "Nerve", "Luck"] as const;

export const heroes: Hero[] = [
  {
    id: "bram",
    name: "Bram",
    trade: "Badger, bakes at night",
    stats: [9, 3, 6, 4],
    move: "Hot loaf",
    does: "Throws a loaf straight from the oven. Whoever catches it drops everything else.",
    colour: "ultramarine",
  },
  {
    id: "pearl",
    name: "Pearl",
    trade: "Otter, dives for lost keys",
    stats: [5, 7, 6, 4],
    move: "Deep breath",
    does: "Slips under the floor and comes up behind you, slightly wet.",
    colour: "mint",
  },
  {
    id: "juno",
    name: "Juno",
    trade: "Owl, delivers the late post",
    stats: [3, 6, 5, 8],
    move: "By return",
    does: "Sends the next thing thrown at the team back to its sender.",
    colour: "cherry",
  },
  {
    id: "nell",
    name: "Nell",
    trade: "Hare, runs the relay",
    stats: [4, 10, 3, 5],
    move: "Second wind",
    does: "Runs double for five seconds and takes one friend along.",
    colour: "rose",
  },
  {
    id: "tuck",
    name: "Tuck",
    trade: "Mole, lights the tunnels",
    stats: [8, 2, 9, 3],
    move: "Lights out",
    does: "Turns the lamp off. Only Tuck knows where the walls are.",
    colour: "cream",
  },
  {
    id: "pip",
    name: "Pip",
    trade: "Mouse, mends everything",
    stats: [1, 7, 4, 10],
    move: "Quick stitch",
    does: "Sews two rivals together by the sleeve. It holds for eight seconds.",
    colour: "mint",
  },
];

export const colours: { id: ColourId; name: string }[] = [
  { id: "ultramarine", name: "Ultramarine" },
  { id: "mint", name: "Mint" },
  { id: "rose", name: "Rose" },
  { id: "cherry", name: "Black cherry" },
  { id: "cream", name: "Cream" },
];

/** What one player has decided. Hand this to your game when everybody is ready. */
export type Player = { name: string; hero: number; colours: ColourId[]; ready: boolean };

export const newPlayer = (hero: number): Player => ({
  name: "",
  hero,
  colours: heroes.map((h) => h.colour),
  ready: false,
});
