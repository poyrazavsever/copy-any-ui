import type { Piece } from "./data";
import { isNote, sizeOf } from "./money";

export type Spot = { piece: Piece; x: number; y: number; turn: number };

/** Lays the money on the floor of the purse: notes stand at the back, coins lie in rows. */
export function layOut(purse: Piece[], middle: number, floor: number, wide: number): Spot[] {
  const sorted = [...purse].sort((a, b) => b.cents - a.cents || a.id - b.id);
  const notes = sorted.filter((one) => isNote(one.cents));
  const coins = sorted.filter((one) => !isNote(one.cents));
  const spots: Spot[] = notes.map((piece, index) => {
    const { width, height } = sizeOf(piece.cents);
    const step = index - (notes.length - 1) / 2;
    return {
      piece,
      x: middle - width / 2 + step * 34,
      y: floor - height - 62 - index * 8,
      turn: notes.length === 1 ? -5 : step * 7,
    };
  });

  let bottom = floor;
  let row: Piece[] = [];
  const close = () => {
    const long = row.reduce((sum, one) => sum + sizeOf(one.cents).width, 0);
    let x = middle - long / 2;
    for (const piece of row) {
      const { width } = sizeOf(piece.cents);
      spots.push({ piece, x, y: bottom - width, turn: ((piece.id * 37) % 40) - 20 });
      x += width;
    }
    bottom -= 52;
    row = [];
  };
  for (const coin of coins) {
    const long = [...row, coin].reduce((sum, one) => sum + sizeOf(one.cents).width, 0);
    if (long > wide && row.length > 0) close();
    row.push(coin);
  }
  close();
  return spots;
}
