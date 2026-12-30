import { StyleSheet } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "./theme";

const { cream, teal, orange, apricot, brown } = colors;

export type SleeveName = "sunrise" | "road" | "rings" | "wave";

/** Bands of 40, side by side: the only brush all four sleeves are painted with. */
const BANDS = [0, 1, 2, 3];

const ROAD = [teal, brown, orange, cream];
const WAVE = [brown, cream, teal, apricot];
const RINGS: [number, string][] = [
  [210, teal],
  [165, cream],
  [120, orange],
  [75, apricot],
  [30, brown],
];
const SUN: [number, string][] = [
  [270, brown],
  [215, orange],
  [160, apricot],
  [105, cream],
];

/** A record sleeve made of stripes and circles. Give it any box; it is cropped, never squeezed. */
export function Sleeve({ name }: { name: SleeveName }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 400"
      preserveAspectRatio="xMidYMid slice"
      style={StyleSheet.absoluteFill}
    >
      {name === "sunrise" && (
        <>
          <Rect width={400} height={400} fill={teal} />
          {SUN.map(([r, fill]) => (
            <Circle key={r} cx={200} cy={400} r={r} fill={fill} />
          ))}
        </>
      )}
      {name === "road" && (
        <>
          <Rect width={400} height={400} fill={apricot} />
          {BANDS.map((i) => (
            <Path
              key={i}
              // In from the left, round one bend, and off the bottom.
              d={`M-20 ${110 + i * 40}H130A${190 - i * 40} ${190 - i * 40} 0 0 1 ${320 - i * 40} 300V420`}
              stroke={ROAD[i]}
              strokeWidth={41}
              fill="none"
            />
          ))}
        </>
      )}
      {name === "rings" && (
        <>
          <Rect width={400} height={400} fill={brown} />
          {RINGS.map(([r, fill]) => (
            <Circle key={r} cx={250} cy={190} r={r} fill={fill} />
          ))}
        </>
      )}
      {name === "wave" && (
        <>
          <Rect width={400} height={400} fill={orange} />
          {BANDS.map((i) => (
            <Path
              key={i}
              // Down, half round to the right, and down again.
              d={`M${40 + i * 40} -20V200A${160 - i * 40 + 10} ${160 - i * 40 + 10} 0 0 0 ${380 - i * 40} 200V-20`}
              stroke={WAVE[i]}
              strokeWidth={41}
              fill="none"
            />
          ))}
        </>
      )}
    </Svg>
  );
}
