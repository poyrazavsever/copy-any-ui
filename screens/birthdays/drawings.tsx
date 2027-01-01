import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { colors } from "./theme";

export type Drawing = "candles" | "cake" | "flower" | "present";
export const DRAWINGS: { id: Drawing; name: string; ground: string }[] = [
  { id: "candles", name: "Three candles", ground: colors.sky },
  { id: "cake", name: "A cake", ground: colors.butter },
  { id: "flower", name: "A flower", ground: colors.sky },
  { id: "present", name: "A present", ground: colors.butter },
];

const flame = "M0-26C2-15 11-11 11-1A11 10 0 0 1-11-1C-11-11-2-15 0-26Z";

/** Four drawings on a 300 by 200 field, each from a few plain shapes. */
export function Picture({ drawing }: { drawing: Drawing }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 300 200">
      {drawing === "candles" &&
        [84, 150, 216].map((x, index) => (
          <G key={x}>
            <Rect
              x={x - 17}
              y={index === 1 ? 62 : 90}
              width={34}
              height={160}
              rx={10}
              fill={index === 1 ? colors.raspberry : colors.white}
            />
            <G transform={`translate(${x} ${index === 1 ? 50 : 78})`}>
              <Path d={flame} fill={colors.flame} />
            </G>
          </G>
        ))}
      {drawing === "cake" && (
        <G>
          <Ellipse cx={150} cy={168} rx={118} ry={16} fill={colors.white} />
          <Path d="M70 84V156A80 16 0 0 0 230 156V84Z" fill={colors.jam} />
          <Path
            d="M70 84V112A13 13 0 0 0 97 112A13 13 0 0 0 123 118A13 13 0 0 0 150 120A13 13 0 0 0 177 118A13 13 0 0 0 203 112A13 13 0 0 0 230 112V84Z"
            fill={colors.milk}
          />
          <Ellipse cx={150} cy={84} rx={80} ry={18} fill={colors.milk} />
          <Rect x={143} y={42} width={14} height={44} rx={5} fill={colors.raspberry} />
          <G transform="translate(150 32)">
            <Path d={flame} fill={colors.flame} />
          </G>
        </G>
      )}
      {drawing === "flower" && (
        <G>
          <Path d="M150 96V210" stroke={colors.ink} strokeWidth={8} />
          <Path d="M150 176C176 176 196 162 202 140C176 138 154 152 150 176Z" fill={colors.ink} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => (
            <Ellipse
              key={turn}
              cx={150}
              cy={42}
              rx={19}
              ry={31}
              fill={colors.raspberry}
              transform={`rotate(${turn} 150 88)`}
            />
          ))}
          <Circle cx={150} cy={88} r={23} fill={colors.butter} />
        </G>
      )}
      {drawing === "present" && (
        <G>
          <Rect x={82} y={84} width={136} height={96} rx={6} fill={colors.raspberry} />
          <Rect x={72} y={62} width={156} height={34} rx={6} fill={colors.jam} />
          <Rect x={138} y={62} width={24} height={118} fill={colors.sky} />
          <Path
            d="M150 62C128 20 92 24 98 44C102 58 130 62 150 62C170 62 198 58 202 44C208 24 172 20 150 62Z"
            fill="none"
            stroke={colors.sky}
            strokeWidth={12}
            strokeLinejoin="round"
          />
        </G>
      )}
    </Svg>
  );
}
