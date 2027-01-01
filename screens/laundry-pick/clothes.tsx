import { Path } from "react-native-svg";
import type { PieceId } from "./data";

/** One piece of clothing in a field of 64 by 64. The stroke of the same colour softens its corners. */
const SHAPES: Record<PieceId, string> = {
  shirt: "M22 8C25 16 39 16 42 8L51 12L61 27L51 34L48 30V57H16V30L13 34L3 27L13 12Z",
  sheet: "M8 14H56V54H8Z",
  trousers: "M15 6H49L54 59H37L32 27L27 59H10Z",
};

export function Cloth({ id, color }: { id: PieceId; color: string }) {
  return <Path d={SHAPES[id]} fill={color} stroke={color} strokeWidth={5} strokeLinejoin="round" />;
}
