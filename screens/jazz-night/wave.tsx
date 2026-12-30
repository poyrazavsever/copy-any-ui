import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { colors } from "./theme";
import { type Song, spoken } from "./use-song";

const STEP = 7;

/** Heights of the bars, 0 to 1. Made from the song's length; use the real loudness of your file. */
function levels(count: number, seed: number) {
  return Array.from({ length: count }, (_, i) => {
    const beat = Math.abs(Math.sin(i * 1.9 + seed) * Math.cos(i * 0.61 + seed * 2));
    const swell = 0.45 + 0.55 * Math.abs(Math.sin((i / count) * Math.PI * 2.4 + seed));
    return Math.max(0.1, beat * swell * 1.05);
  });
}

type Props = { song: Song; seconds: number; title: string; height: number };

/** The song as a wave. Pull it, or tap where you want to be. */
export function Wave({ song, seconds, title, height }: Props) {
  const { at, playing, seek, hold } = song;
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const part = useSharedValue(at / seconds);
  const held = useSharedValue(false);

  // Between two seconds the line glides; after a jump it goes straight there.
  useEffect(() => {
    if (held.get()) return;
    const near = Math.abs(part.get() - at / seconds) * seconds < 2;
    const next = playing && at + 1 < seconds ? at + 1 : at;
    if (still || !near) part.set(at / seconds);
    if (!still) part.set(withTiming(next / seconds, { duration: 1000, easing: Easing.linear }));
  }, [at, seconds, playing, still, part, held]);

  const move = (x: number) => {
    "worklet";
    const next = Math.min(1, Math.max(0, x / Math.max(1, width)));
    part.set(next);
    scheduleOnRN(seek, next * seconds);
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      held.set(true);
      scheduleOnRN(hold, true);
      move(event.x);
    },
    onUpdate: (event) => {
      "worklet";
      if (held.get()) move(event.x);
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
      scheduleOnRN(hold, false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      move(event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const line = useAnimatedStyle(() => ({ width: part.get() * width }));
  const middle = height / 2;
  const bars = levels(Math.floor(width / STEP), seconds)
    .map((level, i) => {
      const half = Math.min(1, level) * (middle - 2);
      return `M${i * STEP + 2} ${middle - half}V${middle + half}`;
    })
    .join("");

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={`Place in ${title}`}
        aria-valuemin={0}
        aria-valuemax={seconds}
        aria-valuenow={at}
        aria-valuetext={spoken(at, seconds)}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          seek(at + (event.nativeEvent.actionName === "increment" ? 10 : -10))
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height }}
      >
        {width > 0 && (
          <>
            <Svg width={width} height={height}>
              <Path d={bars} stroke={colors.rust} strokeWidth={4} />
            </Svg>
            {/* The same wave in cream, uncovered as far as the song has come. */}
            <Animated.View style={[styles.played, line]}>
              <Svg width={width} height={height}>
                <Path d={bars} stroke={colors.cream} strokeWidth={4} />
              </Svg>
            </Animated.View>
          </>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  played: { position: "absolute", top: 0, left: 0, bottom: 0, overflow: "hidden" },
});
