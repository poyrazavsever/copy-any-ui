import { ArrowLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path } from "react-native-svg";
import { count, type Day, TODAY } from "./data";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

/** One bend of a path, in pixels. */
const BEND = 84;

/** Seven paths as long as the days were. The longest is lit first; tap another to read it. */
export function Week({ days, onBack }: { days: Day[]; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const most = Math.max(...days.map((day) => day.steps));
  const longest = days.findIndex((day) => day.steps === most);
  const [at, setAt] = useState(longest);
  const [tall, setTall] = useState(0);
  const day = days[at] ?? days[0];
  const side = width < 360 ? 4 : 14;
  const column = (width - side * 2) / days.length;
  const all = days.reduce((sum, one) => sum + one.steps, 0);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.head}>
        <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
        <Text maxFontSizeMultiplier={1.3} style={styles.all}>
          {count(all)} in seven days
        </Text>
      </View>
      <View aria-live="polite" style={styles.words}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.05}
          style={[styles.title, { fontSize: Math.min(width * 0.069, 27) }]}
        >
          {at === longest ? `${day.name} went furthest` : day.name === TODAY ? "Today" : day.name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.steps}>
          {count(day.steps)} steps
        </Text>
      </View>

      <View style={styles.rest}>
        <View
          aria-hidden
          style={styles.sky}
          onLayout={(event) => setTall(event.nativeEvent.layout.height)}
        />
        <View style={[styles.ground, { height: 44 + Math.max(insets.bottom, 12) }]} />
        <View style={[styles.days, { paddingHorizontal: side }]}>
          {days.map((one, index) => (
            <Pressable
              key={one.name}
              role="button"
              aria-pressed={index === at}
              aria-label={`${one.name}, ${count(one.steps)} steps`}
              onPress={() => setAt(index)}
              style={[styles.day, { paddingBottom: Math.max(insets.bottom, 12) + 12 }]}
            >
              {tall > 0 && (
                <Trace
                  width={column}
                  height={(tall - 24) * (one.steps / most)}
                  order={index}
                  lit={index === at}
                />
              )}
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.letter, index === at && { color: colors.glow }]}
              >
                {one.name.slice(0, 2)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

type TraceProps = { width: number; height: number; order: number; lit: boolean };

/** One day: a path winding up from the ground. */
function Trace({ width, height, order, lit }: TraceProps) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    at.set(still ? 1 : withDelay(order * 50, withSpring(1, { stiffness: 80, damping: 20 })));
  }, [still, order, at]);
  const grow = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(1 - at.get(), 0) * height }],
  }));

  const mid = width / 2;
  const sway = Math.min(width * 0.2, 10);
  const bends = Math.max(Math.round(height / BEND), 1);
  const bend = height / bends;
  let d = `M${mid} ${height}`;
  let x = mid;
  for (let i = 0; i < bends; i += 1) {
    const from = height - i * bend;
    const to = mid + (i % 2 === 0 ? sway : -sway);
    d += `C${x} ${from - bend * 0.5} ${to} ${from - bend * 0.5} ${to} ${from - bend}`;
    x = to;
  }
  return (
    <View style={styles.out}>
      <Animated.View style={grow}>
        <Svg width={width} height={height + 12} viewBox={`0 -12 ${width} ${height + 12}`}>
          <Path
            d={d}
            fill="none"
            stroke={lit ? colors.tangerine : colors.hill}
            strokeWidth={lit ? 20 : 16}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20 },
  all: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  words: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 18 },
  title: { ...tight, fontFamily: fonts.bold, lineHeight: 34, color: colors.ink },
  steps: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 29, color: colors.ink },
  rest: { flex: 1 },
  sky: { flex: 1 },
  ground: { backgroundColor: colors.forest },
  days: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
  },
  day: { flex: 1, justifyContent: "flex-end", alignItems: "center" },
  /** Hides what has not come out of the ground yet. */
  out: { overflow: "hidden" },
  letter: {
    ...tight,
    height: 32,
    paddingTop: 6,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 24,
    color: colors.path,
  },
});
