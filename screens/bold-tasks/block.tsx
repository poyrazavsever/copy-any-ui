import { Check } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { Task } from "./data";
import { colors, fonts, tight } from "./theme";

const EASE = Easing.bezier(0.3, 0, 0.1, 1);
const OUT = 200;

type Props = {
  task: Task;
  /** How tall the block is while it is open. */
  tall: number;
  foot: number;
  onTick: () => void;
  onOpen: () => void;
};

/** Swipe to the right, or tap the square: it leaves, folds away, and the others grow. */
export function Block({ task, tall, foot, onTick, onOpen }: Props) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const [gone, setGone] = useState(task.done);
  const x = useSharedValue(task.done ? width : 0);
  const height = useSharedValue(task.done ? 0 : tall);

  useEffect(() => {
    if (!task.done) setGone(false);
    if (still) {
      x.set(task.done ? width : 0);
      height.set(task.done ? 0 : tall);
      if (task.done) setGone(true);
      return;
    }
    const out = task.done ? width : 0;
    x.set(withDelay(task.done ? 0 : 160, withTiming(out, { duration: OUT, easing: EASE })));
    const fold = withTiming(task.done ? 0 : tall, { duration: 340, easing: EASE }, (finished) => {
      if (finished && task.done) scheduleOnRN(setGone, true);
    });
    height.set(task.done ? withDelay(OUT - 60, fold) : fold);
  }, [task.done, tall, width, still, x, height]);

  /** 1 from the first move until the next touch, so a swipe never ends as a tap. */
  const dragged = useSharedValue(0);
  const pan = usePanGesture({
    // Only a clear move to the right; up and down belongs to the list.
    activeOffsetX: 14,
    failOffsetY: [-14, 14],
    onBegin: () => {
      "worklet";
      dragged.set(0);
    },
    onUpdate: (event) => {
      "worklet";
      dragged.set(1);
      x.set(Math.max(0, event.translationX));
    },
    onDeactivate: (event) => {
      "worklet";
      if (event.translationX > width * 0.36 || event.velocityX > 900) scheduleOnRN(onTick);
      else x.set(withTiming(0, { duration: 220, easing: EASE }));
    },
  });

  const fold = useAnimatedStyle(() => ({ height: height.get() }));
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  /** The word under the block comes along until it has room to stand. */
  const word = useAnimatedStyle(() => ({
    opacity: Math.min(1, x.get() / 90),
    transform: [{ translateX: Math.min(0, x.get() * 0.5 - 60) }],
  }));
  const size = Math.min(tall * 0.27, width * 0.092, 44);

  return (
    <Animated.View style={[styles.clip, fold]}>
      {!gone && (
        <>
          <Animated.View aria-hidden style={[styles.under, word]}>
            <Text allowFontScaling={false} style={[styles.done, { color: colors[task.color] }]}>
              Done
            </Text>
          </Animated.View>
          <GestureDetector gesture={pan}>
            <Animated.View
              style={[
                styles.block,
                { backgroundColor: colors[task.color], minHeight: tall },
                slide,
              ]}
            >
              <Pressable
                role="button"
                aria-label={`${task.name}, ${task.time ?? "any time"}. Open note`}
                onPress={() => !dragged.get() && onOpen()}
                style={({ pressed }) => [
                  styles.words,
                  { paddingBottom: 14 + foot },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text
                  numberOfLines={2}
                  maxFontSizeMultiplier={1.15}
                  style={[styles.name, { fontSize: size, lineHeight: size * 1.06 }]}
                >
                  {task.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.time}>
                  {task.time ?? "Any time"}
                </Text>
              </Pressable>
              <Pressable
                role="checkbox"
                aria-checked={task.done}
                aria-label={`${task.name} done`}
                onPress={onTick}
                style={styles.tick}
              >
                {({ pressed }) => (
                  <View style={[styles.square, pressed && { backgroundColor: colors.ink }]}>
                    {pressed && <Check size={20} strokeWidth={3} color={colors[task.color]} />}
                  </View>
                )}
              </Pressable>
            </Animated.View>
          </GestureDetector>
        </>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden", backgroundColor: colors.black },
  under: { position: "absolute", top: 0, bottom: 0, left: 20, justifyContent: "center" },
  done: { ...tight, fontFamily: fonts.bold, fontSize: 34, letterSpacing: -1 },
  block: { flexDirection: "row" },
  words: { flex: 1, justifyContent: "space-between", gap: 6, paddingLeft: 20, paddingTop: 14 },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.2, color: colors.ink },
  time: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 20, color: colors.ink },
  tick: { width: 68, height: 64, alignItems: "center", justifyContent: "center" },
  square: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: colors.ink,
  },
});
