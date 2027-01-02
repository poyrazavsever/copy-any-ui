import { Bike, Footprints } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { FERRY } from "./data";
import { colors, fonts, tight } from "./theme";

const LANES = [1, 2, 3, 4];
type Props = { width: number; height: number; lane: number; way: "car" | "bike" | "foot" };

/** The quay from above: the open ferry on top, the walkway and four lanes below it. */
export function Quay({ width, height, lane, way }: Props) {
  const still = useReducedMotion();
  const edge = height * 0.4;
  const walk = width * 0.16;
  const hull = width * 0.12;
  const wide = (width - walk) / LANES.length;
  const left = lane === 0 ? 0 : walk + (lane - 1) * wide;
  const mine = lane === 0 ? walk : wide;
  // Never so long that it covers the number painted on its lane.
  const long = Math.min(height - edge - 76, wide * 1.25);
  const rolled = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    rolled.set(
      still
        ? 1
        : withDelay(200, withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) })),
    );
  }, [still, rolled]);

  const roll = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - rolled.get()) * (height - edge) }],
  }));

  const where = lane === 0 ? "the walkway on the left" : `lane ${lane}`;
  return (
    <View
      role="img"
      aria-label={`The quay, you wait in ${where}`}
      style={[styles.quay, { height }]}
    >
      <Svg aria-hidden width={width} height={height}>
        <Rect width={width} height={edge} fill={colors.sea} />
        <Rect y={edge} width={width} height={height - edge} fill={colors.quay} />
        <Rect x={left} y={edge} width={mine} height={height - edge} fill={colors.ink} />
        {LANES.map((one) => (
          <Rect
            key={one}
            x={walk + (one - 1) * wide - 1.5}
            y={edge}
            width={3}
            height={height}
            fill={colors.white}
          />
        ))}
        <Path
          d={`M${hull} -6V${edge - 34}q0 18 18 18H${width - hull - 18}q18 0 18 -18V-6Z`}
          fill={colors.white}
          stroke={colors.ink}
          strokeWidth={5}
        />
        <Rect x={hull} width={width - hull * 2} height={12} fill={colors.ink} />
        <Rect x={width * 0.3} y={edge - 42} width={width * 0.4} height={28} fill={colors.ink} />
        <Path
          d={`M${width * 0.32} ${edge - 22}H${width * 0.68}L${width * 0.72} ${edge + 8}H${width * 0.28}Z`}
          fill={colors.sand}
        />
      </Svg>
      <Text
        aria-hidden
        maxFontSizeMultiplier={1}
        style={[styles.ship, { top: (edge - 28) / 2 - 10 }]}
      >
        {FERRY.name}
      </Text>
      {lane > 0 && (
        <View style={[styles.walk, { width: walk }]}>
          <Footprints size={24} strokeWidth={2.4} color={colors.paint} />
        </View>
      )}
      {LANES.map((one) => (
        <Text
          key={one}
          aria-hidden
          maxFontSizeMultiplier={1}
          style={[
            styles.number,
            { left: walk + (one - 1) * wide, width: wide },
            one === lane && { color: colors.white },
          ]}
        >
          {one}
        </Text>
      ))}
      <Animated.View style={[styles.mine, { left, width: mine, top: edge + 20 }, roll]}>
        {way === "car" ? (
          <Car length={long} />
        ) : (
          <View style={styles.dot}>
            {way === "bike" ? (
              <Bike size={26} strokeWidth={2.4} color={colors.white} />
            ) : (
              <Footprints size={24} strokeWidth={2.4} color={colors.white} />
            )}
          </View>
        )}
      </Animated.View>
    </View>
  );
}

/** Your car from above, looking at the ferry. */
function Car({ length }: { length: number }) {
  return (
    <Svg aria-hidden width={length * 0.5} height={length} viewBox="0 0 50 100">
      <Path d="M14 2H36Q46 3 46 15V88Q46 98 36 98H14Q4 98 4 88V15Q4 3 14 2Z" fill={colors.buoy} />
      <Path d="M9 36Q25 26 41 36L37 48H13Z" fill={colors.ink} />
      <Path d="M13 80H37L40 89Q25 93 10 89Z" fill={colors.ink} />
      <Rect x={9} y={4.5} width={9} height={4.5} rx={2.2} fill={colors.white} />
      <Rect x={32} y={4.5} width={9} height={4.5} rx={2.2} fill={colors.white} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  quay: { overflow: "hidden" },
  ship: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    fontFamily: fonts.strong,
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
    color: colors.ink,
  },
  number: {
    ...tight,
    position: "absolute",
    bottom: 10,
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 42,
    textAlign: "center",
    color: colors.paint,
  },
  walk: { position: "absolute", left: 0, bottom: 19, alignItems: "center" },
  mine: { position: "absolute", alignItems: "center" },
  dot: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.buoy,
  },
});
