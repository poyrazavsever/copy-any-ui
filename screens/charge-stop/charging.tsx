import { ArrowLeft } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { money, type Session, type Station, sums } from "./data";
import { Main } from "./parts";
import { colors, fonts, tight } from "./theme";

const LIMITS = [80, 90, 100];

type Props = {
  session: Session;
  station: Station;
  /** Just plugged in: the page fills from empty first. */
  rise: boolean;
  onLimit: (limit: number) => void;
  onStop: () => void;
  onBack: () => void;
};

/** The page is the battery. Amber rises from below, and the words change colour where it passes. */
export function Charging({ session, station, rise, onLimit, onStop, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const full = useSharedValue(rise && !still ? 0 : session.now / 100);
  const ready = session.now >= session.limit;

  // One hundred percent ends just below the top bar.
  const top = insets.top + 56;
  const room = height - top;
  const next = LIMITS[(LIMITS.indexOf(session.limit) + 1) % LIMITS.length] ?? 80;

  useEffect(() => {
    const to = session.now / 100;
    full.set(still ? to : withTiming(to, { duration: 1100, easing: Easing.out(Easing.cubic) }));
  }, [session.now, still, full]);

  // The amber layer slides up while its words slide down, so both sets of words lie exactly together.
  const layer = useAnimatedStyle(() => ({
    transform: [{ translateY: top + (1 - full.get()) * room }],
  }));
  const inside = useAnimatedStyle(() => ({
    transform: [{ translateY: -top - (1 - full.get()) * room }],
  }));

  const words = { session, station, ready, top: insets.top, bottom: Math.max(insets.bottom, 14) };
  return (
    <View style={styles.page}>
      <Words {...words} color={colors.onGraphite} />
      <Animated.View aria-hidden style={[styles.layer, { height }, layer]}>
        <Animated.View style={[{ height }, inside]}>
          <Words {...words} color={colors.ink} />
        </Animated.View>
      </Animated.View>

      <Pressable
        role="button"
        aria-label="Back to the map"
        onPress={onBack}
        style={({ pressed }) => [styles.back, { top: insets.top + 6 }, pressed && styles.pressed]}
      >
        <ArrowLeft size={26} color={colors.onGraphite} />
      </Pressable>
      {!ready && (
        <Pressable
          role="button"
          aria-label={`Stops at ${session.limit} percent. Change to ${next}`}
          onPress={() => onLimit(next)}
          style={({ pressed }) => [
            styles.limit,
            { top: top + (1 - session.limit / 100) * room - 44 },
            pressed && styles.pressed,
          ]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.limitWord}>
            Stops at {session.limit}%
          </Text>
        </Pressable>
      )}
      <View style={[styles.foot, { bottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main dark label={ready ? "See receipt" : "Stop charging"} onPress={onStop} />
      </View>
    </View>
  );
}

type WordsProps = {
  session: Session;
  station: Station;
  ready: boolean;
  top: number;
  bottom: number;
  color: string;
};

function Words({ session, station, ready, top, bottom, color }: WordsProps) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * (session.now > 99 ? 0.33 : 0.45), height * 0.25);
  const { kwh, total, left } = sums(session, station);
  return (
    <View style={[styles.words, { paddingTop: top + 6, paddingBottom: bottom + 84 }]}>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={[styles.station, { color }]}>
        {station.name}
      </Text>
      <View style={{ flex: 1 }} />
      <View style={styles.big}>
        <Text
          maxFontSizeMultiplier={1}
          style={[
            styles.number,
            { color, fontSize: size, lineHeight: size * 1.05, letterSpacing: size * -0.07 },
          ]}
        >
          {session.now}
        </Text>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.sign, { color, fontSize: size * 0.4, lineHeight: size * 0.62 }]}
        >
          %
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.2} style={[styles.left, { color }]}>
        {ready ? "Ready to go" : `${left} min left`}
      </Text>
      <View style={styles.facts}>
        <Text maxFontSizeMultiplier={1.2} style={[styles.fact, { color }]}>
          {kwh.toFixed(1)} kWh
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={[styles.fact, { color }]}>
          {money(total)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.graphite },
  layer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    overflow: "hidden",
    backgroundColor: colors.amber,
  },
  words: { flex: 1, paddingHorizontal: 24 },
  station: {
    ...tight,
    marginLeft: 40,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 44,
  },
  back: {
    position: "absolute",
    left: 12,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
  limit: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 44,
    alignItems: "flex-end",
    justifyContent: "flex-end",
    paddingHorizontal: 24,
    paddingBottom: 6,
    borderBottomWidth: 2,
    borderColor: colors.onGraphite,
  },
  limitWord: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.onGraphite },
  big: { flexDirection: "row", alignItems: "flex-start", marginLeft: -6 },
  number: { ...tight, fontFamily: fonts.bold, fontVariant: ["tabular-nums"] },
  sign: { ...tight, marginLeft: 10, fontFamily: fonts.bold },
  left: { ...tight, fontFamily: fonts.bold, fontSize: 26, lineHeight: 36 },
  facts: { flexDirection: "row", justifyContent: "space-between", marginTop: 14 },
  fact: { ...tight, fontFamily: fonts.medium, fontSize: 19, fontVariant: ["tabular-nums"] },
  foot: { position: "absolute", left: 24, right: 24 },
});
