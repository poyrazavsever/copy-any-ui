import { Check } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { fits } from "./data";
import { Note, spoken } from "./parts";
import { GuitarString, SWING } from "./string";
import { colors, fonts, tight } from "./theme";

type Props = {
  string: number;
  note: string;
  cents: number;
  plays: number;
  width: number;
  small: number;
  large: number;
  open: boolean;
  onPress: () => void;
};

/** A string with its note. The open one is large, says what to do and turns orange when it fits. */
export function Row({ string, note, cents, plays, width, small, large, open, onPress }: Props) {
  const still = useReducedMotion();
  const fit = fits(cents);
  const grown = useSharedValue(open ? 1 : 0);
  const lit = useSharedValue(open && fit ? 1 : 0);
  useEffect(() => {
    const config = { duration: still ? 0 : 320, easing: Easing.out(Easing.cubic) };
    grown.set(withTiming(open ? 1 : 0, config));
  }, [open, still, grown]);
  useEffect(() => {
    lit.set(withTiming(open && fit ? 1 : 0, { duration: still ? 0 : 260 }));
  }, [open, fit, still, lit]);

  const row = useAnimatedStyle(() => ({ height: small + (large - small) * grown.get() }));
  const field = useAnimatedStyle(() => ({ opacity: lit.get() }));
  const lies = useAnimatedStyle(() => {
    const at = grown.get();
    const middle = (small + (large - small) * at) * (0.62 + at * 0.1);
    return { transform: [{ translateY: middle - SWING / 2 }] };
  });

  const size = Math.min(large * 0.5, width * 0.34, 132);
  const words = fit ? "It fits" : cents < 0 ? "Too low" : "Too high";
  const how = fit
    ? "Leave it there"
    : `${Math.abs(cents)} cents. ${cents < 0 ? "Tighten" : "Loosen"} the peg a little`;
  const onField = open && fit;
  const color = onField ? colors.onBright : open ? colors.orange : fit ? colors.bone : colors.muted;

  return (
    <Pressable
      role="button"
      aria-label={`String ${6 - string}, ${spoken(note)}${open ? ", chosen" : ""}${open || fit ? `. ${words}` : ""}`}
      onPress={onPress}
      style={({ pressed }) => pressed && !open && { backgroundColor: colors.moss }}
    >
      <Animated.View style={[styles.row, row]}>
        <Animated.View style={[styles.field, field]} />
        {open ? (
          <View style={[styles.open, { height: large * 0.58 }]}>
            <Note note={note} size={size} color={onField ? colors.onBright : colors.bone} />
            <View aria-live="polite" style={styles.words}>
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.big, { color: onField ? colors.onBright : colors.orange }]}
              >
                {words}
              </Text>
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.how, onField && { color: colors.onBright }]}
              >
                {how}
              </Text>
            </View>
          </View>
        ) : (
          <View style={[styles.closed, { height: small * 0.56 }]}>
            <Note
              note={note}
              size={Math.min(20, small * 0.36)}
              color={fit ? colors.bone : colors.muted}
            />
            {fit && <Check size={18} strokeWidth={2.6} color={colors.bone} />}
          </View>
        )}
        <Animated.View style={[styles.string, lies]}>
          <GuitarString
            string={string}
            width={width}
            cents={open ? cents : 0}
            plays={plays}
            color={color}
            gap={onField ? colors.windingLit : colors.winding}
            aim={open && !fit ? colors.muted : undefined}
          />
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { overflow: "hidden" },
  field: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.orange,
  },
  open: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 20,
  },
  words: { width: "46%" },
  big: { ...tight, fontFamily: fonts.strong, fontSize: 25, lineHeight: 31 },
  how: {
    ...tight,
    paddingTop: 3,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: colors.bone,
  },
  closed: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  string: { position: "absolute", left: 0, top: 0, pointerEvents: "none" },
});
