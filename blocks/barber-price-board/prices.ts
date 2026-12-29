/** The whole price list. Change a number here and the board, the total and the booking follow. */

export type Mode = "cut" | "beard" | "child";

export type Service = {
  id: string;
  name: string;
  note: string;
  minutes: number;
  price: number;
  /** One head takes one haircut: picking a second one replaces the first. */
  haircut?: true;
};

export const MODES: { id: Mode; label: string }[] = [
  { id: "cut", label: "Cut only" },
  { id: "beard", label: "With beard" },
  { id: "child", label: "Children" },
];

const row = (id: string, name: string, note: string, price: number, minutes: number): Service => ({
  id,
  name,
  note,
  price,
  minutes,
});
const cut = (...a: Parameters<typeof row>): Service => ({ ...row(...a), haircut: true });

export const BOARD: Record<Mode, Service[]> = {
  cut: [
    cut("scissor", "Scissor cut", "Scissors and comb, neck finished", 19, 25),
    cut("clipper", "Clipper cut", "One guard all over", 14, 15),
    cut("fade", "Skin fade", "Down to nothing, blended up", 23, 35),
    cut("restyle", "Long to short", "Bring a picture, we talk first", 27, 45),
    cut("head", "Head shave", "Foam, razor, cold towel", 20, 30),
    row("wash", "Wash", "At the basin, before the cut", 4, 5),
    row("grey", "Grey blending", "Softens the grey, hides nothing", 12, 15),
    row("shave", "Towel shave", "Two hot towels, open razor", 21, 30),
    row("neck", "Neck shave", "Warm foam and a razor line", 6, 10),
    row("brows", "Eyebrows", "Trimmed, not shaped", 4, 5),
    row("ears", "Ears and nose", "Quick and painless", 3, 5),
  ],
  beard: [
    cut("scissor", "Scissor cut", "And the beard trimmed to match", 28, 35),
    cut("clipper", "Clipper cut", "One guard, beard included", 23, 25),
    cut("fade", "Skin fade", "Faded into the beard", 32, 45),
    cut("restyle", "Long to short", "A new shape for both", 36, 55),
    cut("head", "Head shave", "Bare on top, tidy below", 29, 40),
    row("wash", "Wash", "Hair and beard", 6, 10),
    row("grey", "Grey blending", "Hair and beard", 18, 25),
    cut("beard", "Beard only", "Trimmed, lined and oiled", 12, 15),
    row("neck", "Neck shave", "Warm foam and a razor line", 6, 10),
    row("brows", "Eyebrows", "Trimmed, not shaped", 4, 5),
    row("ears", "Ears and nose", "Quick and painless", 3, 5),
  ],
  child: [
    cut("scissor", "Scissor cut", "Up to 12 years", 13, 20),
    cut("clipper", "Clipper cut", "One guard all over", 10, 15),
    cut("fade", "Skin fade", "A soft one, for school", 16, 30),
    cut("restyle", "Long to short", "Only if they want it too", 18, 35),
    cut("first", "First haircut", "On a lap, a curl to take home", 9, 20),
    row("wash", "Wash", "Head back, eyes shut", 3, 5),
    cut("fringe", "Fringe trim", "Just so they can see", 5, 10),
    row("line", "Side line", "One clipped line", 4, 5),
    row("neck", "Neck tidy", "Clippers only, no razor", 3, 5),
    row("plaits", "Plaits", "Two, done tight", 8, 15),
    row("gel", "Gel and comb", "For parties and photographs", 2, 5),
  ],
};

export const LONGEST_BOARD = 11;

export const pounds = (n: number) => `£${n}`;

export const sum = (list: Service[]) => ({
  price: list.reduce((n, x) => n + x.price, 0),
  minutes: list.reduce((n, x) => n + x.minutes, 0),
});

/** Adds or removes one line. Returns the haircut that had to make room, if any. */
export function pick(mode: Mode, picked: string[], id: string) {
  if (picked.includes(id)) return { picked: picked.filter((x) => x !== id), replaced: undefined };
  const board = BOARD[mode];
  const isCut = board.find((x) => x.id === id)?.haircut;
  const replaced = isCut ? board.find((x) => x.haircut && picked.includes(x.id)) : undefined;
  return { picked: [...picked.filter((x) => x !== replaced?.id), id], replaced };
}
