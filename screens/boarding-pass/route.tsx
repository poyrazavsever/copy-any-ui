import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { type Flight, ROUTE } from "./data";
import { fonts, LIGHTS, type Light, lights, tight } from "./theme";

const PLANE = 46;
const GROUNDS = LIGHTS.map((light) => lights[light].ground);

/** A ground that slides from morning to day to night when the flight changes. */
export function useSky(light: Light) {
  const still = useReducedMotion();
  const hour = useSharedValue(LIGHTS.indexOf(light));
  useEffect(() => {
    const to = LIGHTS.indexOf(light);
    hour.set(still ? to : withTiming(to, { duration: 700 }));
  }, [light, still, hour]);
  return useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(hour.get(), [0, 1, 2], GROUNDS),
  }));
}

type Props = { flight: Flight; width: number; tall: number; size: number; times?: boolean };

/** Two airports and the curve between them. A newly chosen flight takes off again. */
export function Route({ flight, width, tall, size, times }: Props) {
  const still = useReducedMotion();
  const { text, quiet, line, plane } = lights[flight.light];
  const flown = useSharedValue(0.5);

  // biome-ignore lint/correctness/useExhaustiveDependencies: another flight starts the plane again
  useEffect(() => {
    if (still) return;
    flown.set(0);
    flown.set(withTiming(0.5, { duration: 1300, easing: Easing.out(Easing.cubic) }));
  }, [flight.id, still, flown]);

  // One curve with its handle twice as high as the top you see.
  const start = { x: 8, y: tall - 8 };
  const end = { x: width - 8, y: tall - 8 };
  const bend = { x: width / 2, y: -tall + 8 + PLANE };

  const fly = useAnimatedStyle(() => {
    const t = flown.get();
    const u = 1 - t;
    const x = u * u * start.x + 2 * u * t * bend.x + t * t * end.x;
    const y = u * u * start.y + 2 * u * t * bend.y + t * t * end.y;
    const dx = 2 * u * (bend.x - start.x) + 2 * t * (end.x - bend.x);
    const dy = 2 * u * (bend.y - start.y) + 2 * t * (end.y - bend.y);
    return {
      transform: [
        { translateX: x - PLANE / 2 },
        { translateY: y - PLANE / 2 },
        { rotate: `${Math.atan2(dy, dx)}rad` },
      ],
    };
  });

  return (
    <View>
      <View aria-hidden style={{ width, height: tall }}>
        <Svg width={width} height={tall} style={StyleSheet.absoluteFill}>
          <Path
            d={`M${start.x} ${start.y}Q${bend.x} ${bend.y} ${end.x} ${end.y}`}
            stroke={line}
            strokeWidth={3}
            fill="none"
          />
          <Circle cx={start.x} cy={start.y} r={7} fill={text} />
          <Circle cx={end.x} cy={end.y} r={7} fill={text} />
        </Svg>
        <Animated.View style={[styles.plane, fly]}>
          <Svg width={PLANE} height={PLANE} viewBox="0 0 48 48">
            <Path
              d="M46 24C46 21.500 42 20.500 38 20.500H29L17 4H11.500L17.500 20.500H9L5 15H1.500L4 24L1.500 33H5L9 27.500H17.500L11.500 44H17L29 27.500H38C42 27.500 46 26.500 46 24Z"
              fill={plane}
            />
          </Svg>
        </Animated.View>
      </View>
      <View style={styles.ends}>
        {[ROUTE.from, ROUTE.to].map((end, index) => (
          <View key={end.code} style={index === 1 && { alignItems: "flex-end" }}>
            <Text
              maxFontSizeMultiplier={1.05}
              style={[styles.code, { fontSize: size, lineHeight: size * 1.16, color: text }]}
            >
              {end.code}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={[styles.city, { color: quiet }]}>
              {end.city}
              {times && ` ${index === 0 ? flight.leaves : flight.lands}`}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plane: { position: "absolute", top: 0, left: 0, width: PLANE, height: PLANE },
  ends: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  code: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.5 },
  city: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23 },
});
