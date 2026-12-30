import { useMemo } from "react";
import Svg, { Path } from "react-native-svg";

/** One dot stands for about six euros. */
export const PER_DOT = 600;
export const dotsFor = (cents: number) => Math.ceil(cents / PER_DOT);

type Props = { days: number[]; width: number; rows: number; color: string };

/** A month of days, each a stack of dots. A day without spending keeps one tiny dot. */
export function DotMonth({ days, width, rows, color }: Props) {
  const cell = width / days.length;
  // One path for all dots draws far quicker than a shape for each.
  const path = useMemo(() => {
    const dot = (column: number, row: number, r: number) => {
      const x = (column + 0.5) * cell - r;
      const y = (rows - row - 0.5) * cell;
      return `M${x.toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
    };
    const big = Number((cell * 0.43).toFixed(2));
    return days
      .map((cents, column) => {
        const count = dotsFor(cents);
        if (count === 0) return dot(column, 0, 1.5);
        return Array.from({ length: count }, (_, row) => dot(column, row, big)).join("");
      })
      .join("");
  }, [days, rows, cell]);

  return (
    <Svg width={width} height={rows * cell}>
      <Path d={path} fill={color} />
    </Svg>
  );
}
