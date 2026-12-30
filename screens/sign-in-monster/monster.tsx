import { Image } from "expo-image";
import { useEffect } from "react";
import { type LayoutChangeEvent, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

export type Mood = "waiting" | "reading" | "hiding" | "peeking" | "happy";

const FRAME = 914 / 960;
/** The picture has this much air above the fur. */
const AIR = 0.1;
/** How much of the picture stands above the edge of the form, from the top down. */
const SHOWN: Record<Mood, number> = {
  waiting: 0.75,
  reading: 0.7,
  hiding: 0.35,
  peeking: 0.475,
  happy: 0.84,
};
const LEAN = { stiffness: 120, damping: 14, mass: 1 };
const RISE = { stiffness: 170, damping: 17, mass: 1 };

type Props = {
  mood: Mood;
  /** Letters in the email: the monster reads along from left to right. */
  letters: number;
  /** Goes up by one each time something was wrong. */
  mistakes: number;
  top: number;
};

/** Fills what is left above the form and stands behind its edge. */
export function Monster({ mood, letters, mistakes, top }: Props) {
  const window = useWindowDimensions();
  const still = useReducedMotion();
  // Sized by the window, not by the room: the keyboard makes it sink, never shrink.
  const height = Math.min((window.width * 1.24) / FRAME, window.height * 0.6);
  const room = useSharedValue(height);
  const shown = useSharedValue(SHOWN.waiting);
  const lean = useSharedValue(0);
  const shake = useSharedValue(0);
  const hop = useSharedValue(0);

  const angle = mood === "reading" ? -8 + Math.min(letters, 28) * 0.6 : 0;

  useEffect(() => {
    shown.set(still ? SHOWN[mood] : withSpring(SHOWN[mood], RISE));
    if (mood === "happy" && !still) {
      const up = { stiffness: 340, damping: 15 };
      const down = { stiffness: 260, damping: 14 };
      hop.set(
        withSequence(
          withSpring(-46, up),
          withSpring(0, down),
          withSpring(-24, up),
          withSpring(0, down),
        ),
      );
    }
  }, [mood, still, shown, hop]);

  useEffect(() => {
    lean.set(still ? angle : withSpring(angle, LEAN));
  }, [angle, still, lean]);

  useEffect(() => {
    if (!mistakes || still) return;
    const quick = { duration: 60 };
    shake.set(
      withSequence(
        withTiming(-11, quick),
        withTiming(10, quick),
        withTiming(-7, quick),
        withTiming(5, quick),
        withTiming(0, quick),
      ),
    );
  }, [mistakes, still, shake]);

  const place = useAnimatedStyle(() => {
    // With little room the horns stay below the clock and the rest hides.
    const most = room.get() - top + height * AIR;
    return {
      transform: [
        { translateY: room.get() - Math.min(shown.get() * height, most) + hop.get() },
        { translateX: shake.get() + lean.get() * 2.4 },
        { rotate: `${lean.get()}deg` },
      ],
    };
  });

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={styles.room}
      onLayout={(event: LayoutChangeEvent) => {
        const next = event.nativeEvent.layout.height;
        room.set(still ? next : withSpring(next, { ...RISE, overshootClamping: true }));
      }}
    >
      <Animated.View style={[styles.monster, { width: height * FRAME, height }, place]}>
        <Image
          alt=""
          source={require("./pictures/ruffle.webp")}
          style={StyleSheet.absoluteFill}
          contentFit="contain"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, minHeight: 130, alignItems: "center", overflow: "hidden" },
  monster: { position: "absolute", top: 0, transformOrigin: "50% 80%" },
});
