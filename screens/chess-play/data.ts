import { readBoard, replay } from "./game";

/** Sample data: put your own players, game and puzzles here. */
export const PLAYERS = { white: "Runa", black: "Otto" };

export const START = readBoard("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -");

/** The game that is going on, in the usual notation. */
export const GAME = replay(
  START,
  "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Nc3 Nxe4 O-O Bxc3 d5 Bf6 Re1 Ne7 Rxe4 d6 Bg5 Bxg5",
);

/** White always begins. Any move that forces mate in time counts, not only the one in the book. */
export const PUZZLES = [
  {
    board: readBoard("5r1k/6pp/7N/8/2Q5/8/5PPP/6K1 w - -"),
    moves: 2,
    hint: "The knight can mate alone once the king is walled in by his own people.",
  },
  {
    board: readBoard("6k1/5ppp/8/8/8/2B5/5PPP/3R2K1 w - -"),
    moves: 1,
    hint: "Three pawns guard the king from the front. Nobody guards the back row.",
  },
  {
    board: readBoard("5k2/Q7/N6p/5K2/8/8/8/8 w - -"),
    moves: 2,
    hint: "No check this time. Bring your own king one step closer.",
  },
];
