import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Path, Rect } from "react-native-svg";
import { DAY, type Film, money, PRICE, type Show } from "./data";
import { Main } from "./parts";
import { colors, fonts, tight } from "./theme";

/** Widths of the bars and the gaps between them, in turn. Replace with a real code. */
const BARS = [3, 1, 1, 2, 2, 1, 4, 2, 1, 1, 3, 2, 1, 3, 2, 1, 1, 2, 4, 1, 2, 2, 1, 1, 3, 1, 2];
const TEETH = Array.from({ length: 20 }, (_, index) => index);

type Props = { film: Film; show: Show; seats: string[]; onClose: () => void };

export function Ticket({ film, show, seats, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const longest = Math.max(...film.title.map((line) => line.length));
  const size = Math.min((width - 92) / (longest * 0.54), height * 0.105, 84);
  const down = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    down.set(still ? 1 : withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
  }, [still, down]);
  const drop = useAnimatedStyle(() => ({ transform: [{ translateY: (down.get() - 1) * 60 }] }));

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      >
        <Animated.View style={drop}>
          <View style={[styles.paper, { backgroundColor: film.ground }]}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1}
              style={[styles.title, { color: film.word, fontSize: size, lineHeight: size * 0.98 }]}
            >
              {film.title.join("\n")}
            </Text>
            <Text style={[styles.day, { color: film.word }]}>{DAY}</Text>
          </View>
          <View style={styles.stub}>
            <View style={styles.facts}>
              <Fact word="Time" value={show.time} />
              <Fact word="Hall" value={show.hall} />
            </View>
            <Fact word={seats.length > 1 ? "Seats" : "Seat"} value={seats.join("  ")} />
            <Code height={Math.min(96, height * 0.1)} />
            <Text style={styles.paid}>Paid {money(seats.length * PRICE)}</Text>
          </View>
          <Tear />
        </Animated.View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main label="Back to films" onPress={onClose} />
      </View>
    </View>
  );
}

function Fact({ word, value }: { word: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text maxFontSizeMultiplier={1.2} style={styles.value}>
        {value}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {word}
      </Text>
    </View>
  );
}

function Code({ height }: { height: number }) {
  const all = BARS.reduce((sum, bar) => sum + bar, 0);
  return (
    <View role="img" aria-label="Code to scan at the door" style={{ height }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${all} 10`} preserveAspectRatio="none">
        {BARS.map((bar, index) => {
          const x = BARS.slice(0, index).reduce((sum, one) => sum + one, 0);
          // Every second number is a gap.
          return index % 2 === 0 ? (
            <Rect key={x} x={x} y={0} width={bar} height={10} fill={colors.ink} />
          ) : null;
        })}
      </Svg>
    </View>
  );
}

/** The lower edge, as it came off the roll. */
function Tear() {
  const teeth = TEETH.map((tooth) => `L${tooth * 10 + 5} 8L${tooth * 10 + 10} 0`).join("");
  return (
    <Svg
      width="100%"
      height={13}
      viewBox="0 0 200 8"
      preserveAspectRatio="none"
      style={{ marginTop: -1 }}
      aria-hidden
    >
      <Path d={`M0 0${teeth}Z`} fill={colors.cream} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.plum },
  content: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 24, paddingBottom: 12 },
  paper: { padding: 22, paddingBottom: 18, borderTopLeftRadius: 18, borderTopRightRadius: 18 },
  title: { ...tight, fontFamily: fonts.poster, textTransform: "uppercase" },
  day: { ...tight, marginTop: 10, fontFamily: fonts.bold, fontSize: 18, lineHeight: 25 },
  stub: {
    gap: 16,
    paddingTop: 20,
    paddingHorizontal: 22,
    paddingBottom: 14,
    backgroundColor: colors.cream,
  },
  facts: { flexDirection: "row", gap: 36 },
  fact: { flexShrink: 1 },
  value: {
    ...tight,
    fontFamily: fonts.poster,
    fontSize: 46,
    lineHeight: 48,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  word: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.inkMuted },
  paid: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
});
