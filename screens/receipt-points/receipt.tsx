import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { pointsFor, type Receipt } from "./data";
import { Paper } from "./paper";
import { Back, MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { receipt: Receipt; onAdd: () => void; onBack: () => void };

/** The receipt climbs out of the slot line by line, and every line adds its points. */
export function ReceiptPage({ receipt, onAdd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const short = height < 640;
  const earned = receipt.lines.map((line) => pointsFor(line.cents));
  const all = earned.reduce((sum, value) => sum + value, 0);

  const [paper, setPaper] = useState(0);
  const [count, setCount] = useState(still ? all : 0);
  // How far the paper is out, counted in lines: the name of the shop, each thing, the total.
  const last = receipt.lines.length + 2;
  const out = useSharedValue(still ? last : 0);

  useEffect(() => {
    if (!paper || still) return;
    const feed = (to: number) =>
      withDelay(70, withTiming(to, { duration: 130, easing: Easing.out(Easing.quad) }));
    out.set(withSequence(...Array.from({ length: last }, (_, index) => feed(index + 1))));
  }, [paper, still, last, out]);

  const lines = Array.from({ length: last + 1 }, (_, index) => index);
  // Running total after each line: nothing for the shop's name, nothing new for the sum.
  const sums = lines.map((line) =>
    earned.slice(0, Math.max(0, line - 1)).reduce((sum, value) => sum + value, 0),
  );
  useAnimatedReaction(
    () => Math.round(interpolate(out.get(), lines, sums, "clamp")),
    (now, before) => {
      if (now !== before) scheduleOnRN(setCount, now);
    },
  );
  useAnimatedReaction(
    () => Math.floor(out.get()),
    (now, before) => {
      if (before !== null && now > before) scheduleOnRN(tick);
    },
  );
  const climb = useAnimatedStyle(() => ({
    opacity: paper ? 1 : 0,
    transform: [{ translateY: (1 - out.get() / last) * paper }],
  }));

  return (
    <ScrollView style={styles.fill} contentContainerStyle={styles.page}>
      <View style={{ paddingTop: insets.top + (short ? 0 : 4), paddingHorizontal: 20 }}>
        <Back color={colors.white} onPress={onBack} />
      </View>
      <View style={[styles.stage, { paddingHorizontal: width * 0.09 }]}>
        <Animated.View
          onLayout={(event) => setPaper(event.nativeEvent.layout.height)}
          style={climb}
        >
          <Paper receipt={receipt} tall={short ? 26 : Math.min(54, height * 0.057)} />
        </Animated.View>
      </View>
      <View
        style={[
          styles.machine,
          { paddingTop: short ? 20 : 32, paddingBottom: Math.max(insets.bottom, 16) + 4 },
        ]}
      >
        <View style={styles.slot} />
        <View aria-label={`${all} points`} style={styles.points}>
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.count, short && { fontSize: 52, lineHeight: 56 }]}
          >
            +{count}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.unit}>
            points
          </Text>
        </View>
        <MainButton label="Add to my points" onPress={onAdd} />
      </View>
    </ScrollView>
  );
}

function tick() {
  Haptics.selectionAsync().catch(() => {});
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.tomato },
  page: { flexGrow: 1 },
  stage: { flexGrow: 1, justifyContent: "flex-end", overflow: "hidden" },
  machine: { paddingHorizontal: 20, backgroundColor: colors.pink },
  slot: {
    position: "absolute",
    top: -7,
    left: 16,
    right: 16,
    height: 14,
    backgroundColor: colors.ink,
    borderRadius: 7,
  },
  points: { flexDirection: "row", alignItems: "baseline", gap: 10, marginBottom: 14 },
  count: {
    ...tight,
    fontFamily: fonts.black,
    fontSize: 76,
    lineHeight: 82,
    letterSpacing: -3.4,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  unit: { ...tight, fontFamily: fonts.bold, fontSize: 22, color: colors.ink },
});
