import { StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { colors } from "./theme";

/** The boat's box: the tip of its rod, and how far it stands above the water. */
export const BOAT = { tip: 92, above: 42, wide: 96, tall: 54 };

/** A rowing boat with one person in it. The line hangs from the tip of the rod, at the right. */
export function Boat() {
  return (
    <Svg width={BOAT.wide} height={BOAT.tall} viewBox={`0 0 ${BOAT.wide} ${BOAT.tall}`}>
      <Path d="M44 27L92 9V43" stroke={colors.ink} strokeWidth={2} fill="none" />
      <Path d="M26 36C25 24 29 18 35 18C41 18 45 24 45 36Z" fill="#C6452F" />
      <Path d="M35 24L47 27" stroke="#C6452F" strokeWidth={6} strokeLinecap="round" />
      <Circle cx={36} cy={11} r={6.5} fill="#E7B48E" />
      <Path d="M27 9.5H46C45 4 41 2 36.5 2C32 2 29.5 4.5 29 9.5Z" fill={colors.ink} />
      <Path d="M2 32H78C75 44 68 52 58 52H18C10 52 4 44 2 32Z" fill={colors.white} />
      <Path d="M2 32H78L76.5 37H3.5Z" fill={colors.reed} />
    </Svg>
  );
}

/** The far bank behind the boat and the reeds on the near one, standing in the sky. */
export function Shore({ width }: { width: number }) {
  const w = width;
  return (
    <View aria-hidden style={styles.shore}>
      <Svg width={w} height={80} viewBox={`0 0 ${w} 80`}>
        <Path
          d={`M0 50V34C${w * 0.15} 26 ${w * 0.28} 30 ${w * 0.42} 38C${w * 0.6} 46 ${w * 0.75} 30 ${w} 26V50Z`}
          fill={colors.hill}
        />
        <Path
          d="M9 80C9 52 8 34 5 12M18 80C18 56 19 44 22 24M28 80C28 62 30 50 35 36"
          stroke={colors.reedStem}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M6.2 20L5 8M21 32L22.5 20M33.5 41L36 32"
          stroke="#8A5A2E"
          strokeWidth={7}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

/** The bottom: a steep near bank, a shelf where the tench feeds, then the deep hole. */
export function Bed({ width, height }: { width: number; height: number }) {
  const x = (part: number) => part * width;
  const y = (metres: number) => (metres / 10) * height;
  return (
    <Svg aria-hidden width={width} height={height} style={styles.bed}>
      <Path
        d={`M0 ${y(1.2)}C${x(0.06)} ${y(1.6)} ${x(0.05)} ${y(4)} ${x(0.08)} ${y(5.4)}C${x(0.11)} ${y(6.7)} ${x(0.2)} ${y(6.6)} ${x(0.32)} ${y(6.7)}C${x(0.5)} ${y(6.8)} ${x(0.42)} ${y(9.4)} ${x(0.56)} ${y(9.7)}C${x(0.7)} ${y(9.9)} ${x(0.85)} ${y(9.85)} ${x(1)} ${y(9.7)}V${height}H0Z`}
        fill={colors.bed}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  shore: { position: "absolute", left: 0, top: -50, pointerEvents: "none" },
  bed: { position: "absolute", left: 0, top: 0, pointerEvents: "none" },
});
