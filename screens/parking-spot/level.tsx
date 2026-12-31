import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { bayName, SIDE } from "./data";
import { Car } from "./parts";
import { colors, fonts, PAINT, tight } from "./theme";

type Props = {
  width: number;
  height: number;
  /** x is taken, . is free. */
  bays: string;
  mine?: number;
  /** Without it the level is only shown, as when you look for your car. */
  onBay?: (bay: number) => void;
};

/** One level from above: six bays on each side of the lane you drive in on. */
export function Level({ width, height, bays, mine, onBay }: Props) {
  const row = height / SIDE;
  const deep = width * 0.345;
  const length = Math.min(deep * 0.78, row * 1.7);
  const lane = width / 2;
  const place = (bay: number) => ({
    x: bay < SIDE ? deep * 0.48 : width - deep * 0.48,
    y: (bay % SIDE) * row + row / 2,
  });
  const lines = Array.from({ length: SIDE + 1 }, (_, i) => {
    const y = Math.min(Math.max(i * row, 2), height - 2);
    return `M0 ${y}H${deep} M${width - deep} ${y}H${width}`;
  }).join(" ");
  const arrow = `M${lane} ${height * 0.36}V${height * 0.5} M${lane - 13} ${height * 0.36 + 15}L${lane} ${height * 0.36}L${lane + 13} ${height * 0.36 + 15}`;

  return (
    <View style={[styles.level, { width, height }]}>
      <Svg aria-hidden width={width} height={height} style={StyleSheet.absoluteFill}>
        <Path d={lines} stroke={colors.white} strokeWidth={3.5} />
        <Path d={arrow} stroke={colors.white} strokeWidth={6} fill="none" opacity={0.35} />
      </Svg>
      {[...bays].map((state, bay) => {
        const name = bayName(bay);
        const { x, y } = place(bay);
        if (state === "x") {
          const paint = PAINT[(bay * 5 + 2) % PAINT.length] ?? colors.white;
          return (
            <View
              key={name}
              aria-hidden
              style={[styles.parked, turned(length, x, y, bay < SIDE ? -90 : 90)]}
            >
              <Car length={length} paint={paint} />
            </View>
          );
        }
        return (
          <Pressable
            key={name}
            role="radio"
            aria-checked={bay === mine}
            aria-label={`Bay ${name}`}
            aria-disabled={!onBay}
            disabled={!onBay}
            onPress={() => onBay?.(bay)}
            style={({ pressed }) => [
              styles.bay,
              { left: bay < SIDE ? 0 : width - deep, top: y - row / 2, width: deep, height: row },
              pressed && { backgroundColor: "rgba(255, 201, 20, 0.35)" },
            ]}
          >
            {bay !== mine && (
              <Text allowFontScaling={false} style={[styles.name, { fontSize: row * 0.62 }]}>
                {name}
              </Text>
            )}
          </Pressable>
        );
      })}
      {mine !== undefined && (
        <Driven
          {...place(mine)}
          way={mine < SIDE ? -1 : 1}
          lane={lane}
          bottom={height}
          length={length}
        />
      )}
    </View>
  );
}

/** Puts the middle of a car on a point. */
const turned = (length: number, x: number, y: number, degrees: number) => ({
  left: x - length * 0.24,
  top: y - length / 2,
  transform: [{ rotate: `${degrees}deg` }],
});

type DrivenProps = {
  x: number;
  y: number;
  way: -1 | 1;
  lane: number;
  bottom: number;
  length: number;
};

/** Your car: up the lane, a quarter of a circle, and into the bay. */
function Driven({ x, y, way, lane, bottom, length }: DrivenProps) {
  const still = useReducedMotion();
  const goal = useSharedValue({ x, y, way });
  const part = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    const next = { x, y, way };
    const drive = withTiming(1, { duration: 1150, easing: Easing.inOut(Easing.quad) });
    if (still || (part.get() === 0 && goal.get().y === y)) {
      goal.set(next);
      part.set(still ? 1 : drive);
      return;
    }
    // Backs out of the bay it was in, then drives to the new one.
    part.set(
      withTiming(0, { duration: 420, easing: Easing.in(Easing.quad) }, (finished) => {
        "worklet";
        if (!finished) return;
        goal.set(next);
        part.set(withTiming(1, { duration: 1150, easing: Easing.inOut(Easing.quad) }));
      }),
    );
  }, [x, y, way, still, goal, part]);

  const move = useAnimatedStyle(() => {
    const to = goal.get();
    const curve = length * 0.5;
    const up = bottom + length * 0.6 - (to.y + curve);
    const bend = (curve * Math.PI) / 2;
    const into = Math.abs(to.x - lane) - curve;
    const gone = part.get() * (up + bend + into);
    const angle = Math.min(Math.max((gone - up) / curve, 0), Math.PI / 2);
    const straight = Math.max(gone - up - bend, 0);
    const across = (1 - Math.cos(angle)) * curve + straight;
    const high = Math.min(gone, up) + Math.sin(angle) * curve;
    return {
      transform: [
        { translateX: lane + to.way * across - length * 0.24 },
        { translateY: bottom + length * 0.6 - high - length / 2 },
        { rotate: `${to.way * angle}rad` },
      ],
    };
  });
  return (
    <Animated.View aria-hidden pointerEvents="none" style={[styles.driven, move]}>
      <Car length={length} paint={colors.yellow} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  level: { overflow: "hidden", backgroundColor: colors.asphalt },
  parked: { position: "absolute" },
  driven: { position: "absolute", top: 0, left: 0 },
  bay: { position: "absolute", alignItems: "center", justifyContent: "center" },
  name: { ...tight, fontFamily: fonts.road, color: colors.white },
});
