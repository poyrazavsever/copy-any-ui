import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { euros, type Receipt, TRIP } from "./data";
import { colors, fonts, tight } from "./theme";

/** The shortest slip: two lines of text and enough for a finger. */
export const SHORT = 46;
const TEETH = Array.from({ length: 12 }, (_, i) => `L${i * 10 + 5} 6L${i * 10 + 10} 0`).join("");

type SlipProps = { receipt: Receipt; length: number; fresh: boolean; onPress: () => void };

/** One receipt, as long as it was dear. A fresh one rolls out like paper from a till. */
export function Slip({ receipt, length, fresh, onPress }: SlipProps) {
  const still = useReducedMotion();
  const out = useSharedValue(fresh && !still ? 0 : 1);
  useEffect(() => {
    if (fresh && !still)
      out.set(withDelay(260, withTiming(1, { duration: 620, easing: Easing.inOut(Easing.quad) })));
  }, [fresh, still, out]);
  const roll = useAnimatedStyle(() => ({ height: (length + 6) * out.get() }));
  // Four days side by side leave little room on the narrowest phones.
  const narrow = useWindowDimensions().width < 350;
  const ground = receipt.missing ? colors.yellow : colors.white;

  return (
    <Animated.View style={[styles.window, roll]}>
      <Pressable
        role="button"
        aria-label={`${receipt.label}, ${TRIP.days[receipt.day]?.name}, ${euros(receipt.cents)}${receipt.missing ? ", no receipt yet" : ""}`}
        onPress={onPress}
        style={({ pressed }) => [{ height: length + 6 }, pressed && { opacity: 0.75 }]}
      >
        <View
          style={[
            styles.paper,
            narrow && { paddingHorizontal: 5 },
            { height: length, backgroundColor: ground },
          ]}
        >
          <Text maxFontSizeMultiplier={1} style={styles.label}>
            {receipt.label}
          </Text>
          <Text maxFontSizeMultiplier={1} style={[styles.cents, narrow && { fontSize: 13 }]}>
            {euros(receipt.cents)}
          </Text>
        </View>
        <Svg aria-hidden width="100%" height={6} viewBox="0 0 120 6" preserveAspectRatio="none">
          <Path d={`M0 0${TEETH}Z`} fill={ground} />
        </Svg>
      </Pressable>
    </Animated.View>
  );
}

type DayProps = { receipts: Receipt[]; stretch: number; fresh: number; onOpen: Props["onOpen"] };
type Props = { onOpen: (receipt: Receipt) => void };

/** The slips of one day on one thread. It swings when something new is hung on it. */
export function DayThread({ receipts, stretch, fresh, onOpen }: DayProps) {
  const still = useReducedMotion();
  const swing = useSharedValue(0);
  const isNew = receipts.some((one) => one.id === fresh);
  useEffect(() => {
    if (!isNew || still) return;
    swing.set(
      withDelay(
        240,
        withSequence(
          withTiming(3.2, { duration: 420, easing: Easing.out(Easing.quad) }),
          withSpring(0, { stiffness: 46, damping: 3.2, mass: 1 }),
        ),
      ),
    );
  }, [isNew, still, swing]);
  const hang = useAnimatedStyle(() => ({ transform: [{ rotate: `${swing.get()}deg` }] }));

  return (
    <Animated.View style={[styles.day, hang]}>
      <View style={styles.thread} />
      {receipts.map((one) => (
        <Slip
          key={one.id}
          receipt={one}
          length={Math.round(SHORT + (one.cents / 100) * stretch)}
          fresh={one.id === fresh}
          onPress={() => onOpen(one)}
        />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  day: { flex: 1, transformOrigin: "50% 0%" },
  // Runs behind the slips, so it only shows above and between them.
  thread: {
    position: "absolute",
    top: 0,
    bottom: 12,
    left: "50%",
    width: 2,
    marginLeft: -1,
    backgroundColor: colors.thread,
  },
  window: { overflow: "hidden", marginTop: 12 },
  paper: { justifyContent: "space-between", paddingHorizontal: 8, paddingVertical: 6 },
  label: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 16,
    color: colors.ink,
  },
  cents: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 14,
    lineHeight: 18,
    letterSpacing: -0.2,
    color: colors.ink,
  },
});
