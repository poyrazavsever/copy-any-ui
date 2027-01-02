import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { type Count, clock } from "./data";
import { colors, fonts, tight } from "./theme";

/** The count as a line of time. Each movement stands where it was felt. */
export function Line({ count, spent }: { count: Count; spent: number }) {
  // Half an hour at first, longer when the count is longer.
  const span = Math.max(30, Math.ceil((spent + 1) / 30) * 30);
  const place = (minute: number) => `${(minute / span) * 100}%` as const;
  return (
    <View aria-hidden style={styles.all}>
      <View style={styles.track}>
        <View style={styles.base} />
        <View style={[styles.done, { width: place(spent) }]} />
        {count.moves.map((minute, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: two movements can share a minute
          <Mark key={index} left={place(minute)} />
        ))}
      </View>
      <View style={styles.ends}>
        <Text maxFontSizeMultiplier={1.3} style={styles.time}>
          {clock(count.began)}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.time}>
          {spent} min
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.time}>
          {clock(count.began + span)}
        </Text>
      </View>
    </View>
  );
}

function Mark({ left }: { left: `${number}%` }) {
  const still = useReducedMotion();
  const at = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    at.set(still ? 1 : withSpring(1, { stiffness: 320, damping: 16 }));
  }, [still, at]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scaleY: at.get() }] }));
  return <Animated.View style={[styles.mark, { left }, grow]} />;
}

const styles = StyleSheet.create({
  all: { marginTop: 14 },
  track: { height: 44 },
  base: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
    backgroundColor: colors.line,
  },
  done: { position: "absolute", left: 0, bottom: 0, height: 2, backgroundColor: colors.plum },
  mark: {
    position: "absolute",
    bottom: 0,
    width: 8,
    height: 40,
    marginLeft: -4,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: colors.green,
    transformOrigin: "bottom",
  },
  ends: { flexDirection: "row", justifyContent: "space-between", marginTop: 8 },
  time: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 19, color: colors.muted },
});
