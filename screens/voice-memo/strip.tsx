import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { clock, momentAfter, type Note, noteLevels, talkBefore } from "./data";
import { colors } from "./theme";

const HIGH = 64;

type Props = { note: Note; at: number; cut: boolean; onSeek: (at: number) => void };

/** The whole note as bars. Cutting the silence closes the quiet ones, and the strip gets shorter. */
export function Strip({ note, at, cut, onSeek }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const second = width / note.length;
  const closed = useSharedValue(cut ? 1 : 0);
  const full = useSharedValue(at);
  const short = useSharedValue(talkBefore(note, at));

  useEffect(() => {
    const to = cut ? 1 : 0;
    closed.set(still ? to : withTiming(to, { duration: 520, easing: Easing.inOut(Easing.cubic) }));
  }, [cut, still, closed]);
  useEffect(() => {
    const config = { duration: still ? 0 : 120, easing: Easing.linear };
    full.set(withTiming(at, config));
    short.set(withTiming(talkBefore(note, at), config));
  }, [at, note, still, full, short]);

  const head = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(closed.get(), [0, 1], [full.get(), short.get()]) * second - 1 },
    ],
  }));
  const seek = (x: number) => {
    const seconds = Math.max(0, x / second);
    onSeek(Math.min(note.length, cut ? momentAfter(note, seconds) : seconds));
  };
  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (event) => {
      "worklet";
      scheduleOnRN(seek, event.x);
    },
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(seek, event.x);
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label="Place in the note"
        aria-valuemin={0}
        aria-valuemax={Math.round(note.length)}
        aria-valuenow={Math.round(at)}
        aria-valuetext={clock(at)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 5 : -5;
          onSeek(Math.min(note.length, Math.max(0, at + by)));
        }}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.strip}
      >
        {width > 0 &&
          noteLevels(note).map(({ level, quiet }, index) => {
            const from = index * 2;
            return (
              <Slot
                // biome-ignore lint/suspicious/noArrayIndexKey: a bar is its place in time.
                key={index}
                wide={Math.min(2, note.length - from) * second}
                high={level * HIGH}
                closes={quiet}
                closed={closed}
                red={note.marks.some((mark) => mark >= from && mark < from + 2)}
              />
            );
          })}
        <Animated.View style={[styles.head, head]} />
      </View>
    </GestureDetector>
  );
}

type SlotProps = {
  wide: number;
  high: number;
  closes: boolean;
  closed: SharedValue<number>;
  red: boolean;
};

function Slot({ wide, high, closes, closed, red }: SlotProps) {
  const style = useAnimatedStyle(() => {
    const open = closes ? 1 - closed.get() : 1;
    return { width: wide * open, opacity: open };
  });
  return (
    <Animated.View style={[styles.slot, style]}>
      <View
        style={[
          styles.bar,
          { height: Math.max(4, high), width: Math.max(2, Math.min(5, wide * 0.6)) },
          red && { height: HIGH, backgroundColor: colors.red },
        ]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  strip: { height: HIGH + 12, flexDirection: "row", alignItems: "center" },
  slot: { height: HIGH, justifyContent: "center", overflow: "hidden" },
  bar: { backgroundColor: colors.ink, borderRadius: 2 },
  head: { position: "absolute", left: 0, top: 0, bottom: 0, width: 2, backgroundColor: colors.ink },
});
