import Svg, { Circle, G, Line, Path, Rect } from "react-native-svg";
import { colors } from "./theme";

/** The table from above, with a cup at the edge and a pencil under the paper. */
export function TableTop({ width, height }: { width: number; height: number }) {
  return (
    <Svg width={width} height={height}>
      <Rect width={width} height={height} fill={colors.table} />
      {[0.3, 0.72].map((part) => (
        <Line
          key={part}
          x1={0}
          x2={width}
          y1={height * part}
          y2={height * part}
          stroke={colors.tableDark}
          strokeWidth={2}
        />
      ))}
      <G transform={`translate(${width - 6} ${height * 0.3})`}>
        <Circle r={62} fill="#E8ECEB" />
        <Circle r={50} fill="#5B3A26" />
      </G>
      <G transform={`translate(${width * 0.1} ${height * 0.66}) rotate(68)`}>
        <Rect x={-70} y={-6} width={130} height={12} fill="#00A870" />
        <Rect x={-82} y={-6} width={12} height={12} fill="#E8ECEB" />
        <Path d="M60 -6 L82 0 L60 6 Z" fill="#E9CFA4" />
        <Path d="M75 -2 L82 0 L75 2 Z" fill={colors.tableDark} />
      </G>
    </Svg>
  );
}
