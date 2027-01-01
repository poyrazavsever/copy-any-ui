import { ArrowLeft, ArrowRight, X } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import type { Story } from "./data";
import { Scene, SKY } from "./scene";
import { colors, fonts, tight } from "./theme";

/** How dark the last page is. Only the small light in the picture stays. */
const DARKEST = 0.86;

type Props = {
  story: Story;
  at: number;
  onTurn: (at: number) => void;
  onEnd: () => void;
  onClose: () => void;
};

/** A few sentences at a time over a landscape that grows darker with every page. */
export function Read({ story, at, onTurn, onEnd, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const last = story.pages.length - 1;
  const goal = (at / last) * DARKEST;
  const dark = useSharedValue(goal);

  useEffect(() => {
    dark.set(still ? goal : withTiming(goal, { duration: 1400, easing: Easing.out(Easing.quad) }));
  }, [goal, still, dark]);

  const next = () => (at < last ? onTurn(at + 1) : onEnd());
  const before = () => at > 0 && onTurn(at - 1);
  const turn = usePanGesture({
    activeOffsetX: [-24, 24],
    failOffsetY: [-24, 24],
    onDeactivate: (event) => {
      if (event.translationX < -40) scheduleOnRN(next);
      if (event.translationX > 40) scheduleOnRN(before);
    },
  });
  const shade = useAnimatedStyle(() => ({ opacity: dark.get() }));
  const size = Math.min(width * 0.071, height * 0.0365, 31);

  return (
    <GestureDetector gesture={turn}>
      <View style={[styles.page, { backgroundColor: SKY[story.id] }]}>
        <View style={styles.land}>
          <Scene place={story.id} only="land" />
        </View>
        <Animated.View style={[styles.shade, shade]} />
        <View style={styles.land}>
          <Scene place={story.id} only="light" />
        </View>

        <Pressable
          role="button"
          aria-label="Close the story"
          onPress={onClose}
          style={[styles.close, { marginTop: insets.top + 4 }]}
        >
          <X size={26} strokeWidth={2} color={colors.cream} />
        </Pressable>
        <ScrollView style={styles.fill} contentContainerStyle={styles.words}>
          <Words key={at} text={story.pages[at] ?? ""} size={size} />
        </ScrollView>

        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
          <Pressable
            role="button"
            aria-label="Page before"
            aria-disabled={at === 0}
            disabled={at === 0}
            onPress={before}
            style={({ pressed }) => [styles.turn, (at === 0 || pressed) && { opacity: 0.45 }]}
          >
            <ArrowLeft size={26} strokeWidth={2} color={colors.cream} />
          </Pressable>
          <Text maxFontSizeMultiplier={1.2} style={styles.count}>
            {at + 1} of {story.pages.length}
          </Text>
          <Pressable
            role="button"
            aria-label={at < last ? "Next page" : "Say goodnight"}
            onPress={next}
            style={({ pressed }) => [styles.turn, styles.next, pressed && { opacity: 0.7 }]}
          >
            <ArrowRight size={30} strokeWidth={2.2} color={colors.ground} />
          </Pressable>
        </View>
      </View>
    </GestureDetector>
  );
}

/** New words come up slowly, the way one starts to read. */
function Words({ text, size }: { text: string; size: number }) {
  const still = useReducedMotion();
  const seen = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    seen.set(still ? 1 : withTiming(1, { duration: 620, easing: Easing.out(Easing.quad) }));
  }, [still, seen]);
  const come = useAnimatedStyle(() => ({
    opacity: seen.get(),
    transform: [{ translateY: (1 - seen.get()) * 10 }],
  }));
  return (
    <Animated.View style={come}>
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.4}
        style={[styles.story, { fontSize: size, lineHeight: size * 1.42 }]}
      >
        {text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  fill: { flex: 1 },
  land: { position: "absolute", left: 0, right: 0, bottom: 0, height: "56%" },
  shade: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.night,
  },
  close: { width: 48, height: 48, marginLeft: 12, alignItems: "center", justifyContent: "center" },
  words: { paddingHorizontal: 24, paddingTop: 10, paddingBottom: 16 },
  story: { ...tight, fontFamily: fonts.story, letterSpacing: -0.2, color: colors.cream },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  turn: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    borderWidth: 1.5,
    borderColor: colors.quiet,
  },
  next: { width: 72, height: 72, borderRadius: 36, borderWidth: 0, backgroundColor: colors.cream },
  count: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
});
