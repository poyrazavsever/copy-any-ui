import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import { minutesLeft, RIDE, STOPS, stageAt } from "./data";
import { colors, fonts, tight } from "./theme";

const THUMB = 30;

/** Drag it to see where the bag will be. The words under it jump to that place. */
export function Timeline({
  progress,
  minutes,
}: {
  progress: SharedValue<number>;
  minutes: number;
}) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const way = Math.max(1, width - THUMB);

  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onUpdate: (event) => {
      "worklet";
      progress.set(Math.min(1, Math.max(0, (event.x - THUMB / 2) / way)));
    },
  });
  const jump = (to: number) => {
    const at = Math.min(1, Math.max(0, to));
    progress.set(still ? at : withTiming(at, { duration: 700 }));
  };

  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: progress.get() * way }] }));
  const fill = useAnimatedStyle(() => ({ width: progress.get() * way + THUMB / 2 }));

  return (
    <View>
      <GestureDetector gesture={pan}>
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label="The ride"
          aria-valuemin={0}
          aria-valuemax={RIDE}
          aria-valuenow={RIDE - minutes}
          aria-valuetext={`${stageAt(minutes)}, ${minutes} minutes left`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={({ nativeEvent }) => {
            const by = nativeEvent.actionName === "increment" ? 2 : -2;
            jump((RIDE - minutes + by) / RIDE);
          }}
          onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
          style={styles.slider}
        >
          <View style={styles.track} />
          <Animated.View style={[styles.track, styles.fill, fill]} />
          <Animated.View style={[styles.thumb, thumb]} />
        </View>
      </GestureDetector>
      <View style={styles.stops}>
        {STOPS.map((stop, index) => (
          <Pressable
            key={stop.name}
            role="button"
            aria-label={`Show the bag at the ${stop.name.toLowerCase()}`}
            onPress={() => jump(stop.at)}
            style={[
              styles.stop,
              { alignItems: index === 0 ? "flex-start" : index === 1 ? "center" : "flex-end" },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.word, minutes === minutesLeft(stop.at) && styles.wordOn]}
            >
              {stop.name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slider: { height: 46, justifyContent: "center" },
  track: {
    position: "absolute",
    right: 0,
    left: 0,
    height: 10,
    backgroundColor: colors.mint,
    borderRadius: 5,
  },
  fill: { right: undefined, backgroundColor: colors.navy },
  thumb: {
    width: THUMB,
    height: THUMB,
    backgroundColor: colors.white,
    borderWidth: 8,
    borderColor: colors.navy,
    borderRadius: THUMB / 2,
  },
  stops: { flexDirection: "row", marginTop: -6 },
  stop: { flex: 1, minHeight: 44, justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  wordOn: { fontFamily: fonts.medium, color: colors.navy },
});
