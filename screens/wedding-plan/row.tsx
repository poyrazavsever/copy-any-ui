import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { clock, type Moment, STEP } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  moment: Moment;
  start: number;
  index: number;
  last: boolean;
  open: boolean;
  /** Why it can't go earlier or later, or null when it can. */
  early: string | null;
  late: string | null;
  onOpen: () => void;
  onMove: (by: number) => void;
};

/** One moment on the line. When its time changes it gives a small nudge, one after the other. */
export function Row({ moment, start, index, last, open, early, late, onOpen, onMove }: Props) {
  const still = useReducedMotion();
  const nudge = useSharedValue(0);
  const before = useRef(start);
  useEffect(() => {
    const way = Math.sign(start - before.current);
    before.current = start;
    if (!way || still) return;
    const push = withTiming(way * 9, { duration: 110 });
    const back = withSpring(0, { stiffness: 220, damping: 14, mass: 1 });
    nudge.set(withDelay(index * 35, withSequence(push, back)));
  }, [start, index, still, nudge]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateY: nudge.get() }] }));

  return (
    <View style={styles.row}>
      <View
        aria-hidden
        style={[styles.line, index === 0 && { top: 22 }, last && { bottom: undefined, height: 22 }]}
      />
      <Animated.View style={move}>
        <Pressable
          role="button"
          aria-expanded={open}
          aria-label={`${clock(start)}, ${moment.title}, ${moment.where}`}
          onPress={onOpen}
          style={({ pressed }) => [styles.head, pressed && { opacity: 0.7 }]}
        >
          <Text maxFontSizeMultiplier={1.15} style={styles.time}>
            {clock(start)}
          </Text>
          <View style={[styles.dot, open && styles.dotOpen]} />
          <Text maxFontSizeMultiplier={1.3} style={[styles.title, open && styles.titleOpen]}>
            {moment.title}
          </Text>
        </Pressable>
        {open && (
          <View style={styles.more}>
            <Text style={styles.who}>{moment.who}</Text>
            <Text style={styles.where}>{moment.where}</Text>
            <View style={styles.buttons}>
              <Move
                word={`−${STEP} min`}
                label={`${STEP} minutes earlier`}
                off={early}
                onPress={() => onMove(-STEP)}
              />
              <Move
                word={`+${STEP} min`}
                label={`${STEP} minutes later`}
                off={late}
                onPress={() => onMove(STEP)}
              />
            </View>
            {(early ?? late) && <Text style={styles.why}>{late ?? early}</Text>}
          </View>
        )}
      </Animated.View>
    </View>
  );
}

type MoveProps = { word: string; label: string; off: string | null; onPress: () => void };

function Move({ word, label, off, onPress }: MoveProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off !== null}
      aria-label={off ? `${label}. ${off}` : label}
      disabled={off !== null}
      onPress={onPress}
      style={({ pressed }) => [styles.button, off && styles.off, pressed && { opacity: 0.8 }]}
    >
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.buttonWord, off && { color: colors.onPoppy }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const LINE = 92;
const styles = StyleSheet.create({
  row: { paddingHorizontal: 24 },
  line: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: LINE + 6,
    width: 2,
    backgroundColor: colors.seam,
  },
  head: { flexDirection: "row", alignItems: "center", minHeight: 48 },
  time: { ...tight, width: LINE - 24, fontFamily: fonts.body, fontSize: 17, color: colors.onPoppy },
  dot: { width: 14, height: 14, borderRadius: 7, backgroundColor: colors.onPoppy },
  dotOpen: { transform: [{ scale: 1.6 }], backgroundColor: colors.cloth },
  title: {
    ...tight,
    flex: 1,
    paddingLeft: 20,
    fontFamily: fonts.strong,
    fontSize: 18,
    color: colors.onPoppy,
  },
  titleOpen: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 40 },
  more: { paddingLeft: LINE + 10, paddingBottom: 18 },
  who: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 24, color: colors.onPoppy },
  where: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.quiet },
  buttons: { flexDirection: "row", gap: 8, marginTop: 14 },
  button: {
    minHeight: 46,
    flex: 1,
    maxWidth: 112,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.lilac,
    borderWidth: 1.5,
    borderColor: colors.lilac,
    borderRadius: 23,
  },
  off: { backgroundColor: "transparent", borderColor: colors.seam },
  buttonWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.ink },
  why: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.quiet,
  },
});
