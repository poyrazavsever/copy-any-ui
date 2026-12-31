import { ArrowLeft } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Place } from "./all";
import { euros, nextDate, remindDate, type Sub } from "./data";
import { Mark } from "./mark";
import { BigButton, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  sub: Sub;
  /** The band this page grows out of. */
  from?: Place;
  onChange: (part: Partial<Sub>) => void;
  onBack: () => void;
};

export function One({ sub, from, onChange, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const top = insets.top + Math.max(200, height * 0.33);
  const size = Math.min(width * 0.13, 56);
  const mark = Math.min(width * 0.5, (top - insets.top) * 0.78);

  // 0 is the band in the list, 1 the head of this page.
  const open = useSharedValue(from && !still ? 0 : 1);
  useEffect(() => {
    open.set(withTiming(1, { duration: 460, easing: Easing.out(Easing.poly(4)) }));
  }, [open]);
  const grow = useAnimatedStyle(() => ({
    top: interpolate(open.get(), [0, 1], [from?.top ?? 0, 0]),
    height: interpolate(open.get(), [0, 1], [from?.height ?? top, top]),
  }));
  const appear = useAnimatedStyle(() => ({
    opacity: interpolate(open.get(), [0.45, 1], [0, 1], "clamp"),
  }));

  return (
    <View style={styles.page}>
      <Animated.View style={[styles.block, { backgroundColor: sub.color }, grow]}>
        <View style={styles.mark}>
          <Mark name={sub.mark} size={mark} color={colors.night} ground={sub.color} />
        </View>
      </Animated.View>
      <View style={{ height: top }}>
        <View style={{ paddingTop: insets.top + 8, paddingLeft: 20 }}>
          <IconButton icon={ArrowLeft} label="Back" dark onPress={onBack} />
        </View>
      </View>

      <Animated.View style={[styles.rest, appear]}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: size, lineHeight: size * 1.05 }]}
          >
            {sub.name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.price}>
            {euros(sub.price)} a month, {euros(sub.price * 12)} a year
          </Text>

          <View aria-live="polite" style={styles.fact}>
            <Text maxFontSizeMultiplier={1.3} style={styles.word}>
              {sub.cancelled ? "Yours until" : "Next payment"}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.value}>
              {nextDate(sub)}
            </Text>
          </View>
          {!sub.cancelled && (
            <Pressable
              role="switch"
              aria-checked={sub.remind}
              aria-label={`Remind me on ${remindDate(sub)}`}
              onPress={() => onChange({ remind: !sub.remind })}
              style={({ pressed }) => [styles.fact, pressed && { opacity: 0.7 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.word}>
                Remind me on {remindDate(sub)}
              </Text>
              <View style={[styles.track, sub.remind && { backgroundColor: sub.color }]}>
                <View style={[styles.knob, sub.remind && styles.knobOn]} />
              </View>
            </Pressable>
          )}
          <View style={styles.leave}>
            <Text maxFontSizeMultiplier={1.3} style={styles.value}>
              {sub.cancelled ? "Nothing more is charged" : "How to cancel"}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.note}>
              {sub.cancelled ? "It no longer counts in your month." : sub.leave}
            </Text>
          </View>
        </ScrollView>
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <BigButton
            word={sub.cancelled ? "I still have it" : "I have cancelled it"}
            quiet={sub.cancelled}
            onPress={() => onChange({ cancelled: !sub.cancelled })}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.night },
  block: { position: "absolute", right: 0, left: 0, overflow: "hidden" },
  mark: { position: "absolute", right: 20, bottom: 22 },
  rest: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 16 },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -2, color: colors.bone },
  price: {
    ...tight,
    marginTop: 6,
    marginBottom: 16,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 25,
    color: colors.muted,
  },
  fact: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottomWidth: 1,
    borderColor: colors.line,
  },
  word: { ...tight, flexShrink: 1, fontFamily: fonts.body, fontSize: 18, color: colors.bone },
  value: { ...tight, flexShrink: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.bone },
  track: { width: 56, height: 30, padding: 4, backgroundColor: colors.line },
  knob: { width: 22, height: 22, backgroundColor: colors.bone },
  knobOn: { alignSelf: "flex-end", backgroundColor: colors.night },
  leave: { gap: 4, paddingTop: 18 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  foot: { paddingTop: 8, paddingHorizontal: 20 },
});
