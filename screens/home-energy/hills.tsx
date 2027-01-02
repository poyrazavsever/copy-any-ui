import * as Haptics from "expo-haptics";
import { useEffect } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { heightAt, slopesOf } from "./curve";
import { DAY } from "./data";
import { colors, fonts, tight } from "./theme";

const SETTLE = { stiffness: 240, damping: 30 };
const LAST = DAY.made.length - 1;
const PILL = { wide: 68, high: 36 };
const DOT = 16;
/** Room for the dot on the highest hour, and for the hours below. */
const ROOM = { top: DOT, bottom: 50 };
const madeSlopes = slopesOf(DAY.made);
const usedSlopes = slopesOf(DAY.used);

type Props = {
  width: number;
  height: number;
  hour: number;
  says: string;
  onHour: (hour: number) => void;
};

/** What the roof made stands up, what the house used hangs down, both on one scale. */
export function Hills({ width, height, hour, says, onHour }: Props) {
  const still = useReducedMotion();
  const at = useSharedValue(hour);
  const held = useSharedValue(false);
  const slot = width / DAY.made.length;
  const most = Math.max(...DAY.made);
  const scale = (height - ROOM.top - ROOM.bottom) / (most + Math.max(...DAY.used));
  const axis = ROOM.top + most * scale;

  useEffect(() => {
    if (!held.get()) at.set(still ? hour : withSpring(hour, SETTLE));
  }, [hour, still, at, held]);

  const tell = (next: number) => {
    onHour(next);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };
  useAnimatedReaction(
    () => (held.get() ? Math.round(at.get()) : -1),
    (next, before) => {
      if (next >= 0 && next !== before) scheduleOnRN(tell, next);
    },
  );

  const reach = (x: number) => {
    "worklet";
    return Math.min(LAST, Math.max(0, x / slot - 0.5));
  };
  const pan = usePanGesture({
    // Sideways only, so the page still scrolls with a thumb on the hills.
    activeOffsetX: [-5, 5],
    failOffsetY: [-14, 14],
    onActivate: (event) => {
      "worklet";
      held.set(true);
      at.set(reach(event.x));
    },
    onUpdate: (event) => {
      "worklet";
      at.set(reach(event.x));
    },
    onFinalize: () => {
      "worklet";
      if (!held.get()) return;
      held.set(false);
      const rest = Math.round(at.get());
      at.set(still ? rest : withSpring(rest, SETTLE));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(onHour, Math.round(reach(event.x)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const line = useAnimatedStyle(() => ({
    transform: [{ translateX: (at.get() + 0.5) * slot - 1 }],
  }));
  // The pill stays on the screen in the first and last hours.
  const pill = useAnimatedStyle(() => {
    const x = (at.get() + 0.5) * slot - PILL.wide / 2;
    return { transform: [{ translateX: Math.min(width - PILL.wide - 6, Math.max(6, x)) }] };
  });
  const madeDot = useAnimatedStyle(() => ({
    transform: [
      { translateX: (at.get() + 0.5) * slot - DOT / 2 },
      { translateY: axis - heightAt(at.get(), DAY.made, madeSlopes) * scale - DOT / 2 },
    ],
  }));
  const usedDot = useAnimatedStyle(() => ({
    transform: [
      { translateX: (at.get() + 0.5) * slot - DOT / 2 },
      { translateY: axis + heightAt(at.get(), DAY.used, usedSlopes) * scale - DOT / 2 },
    ],
  }));

  const hill = (points: number[], slopes: number[], way: 1 | -1) => {
    const steps = Array.from({ length: LAST * 8 + 1 }, (_, i) => i / 8);
    const y = (one: number) => (axis + way * heightAt(one, points, slopes) * scale).toFixed(1);
    const edge = steps.map((one) => `L${((one + 0.5) * slot).toFixed(1)} ${y(one)}`).join("");
    return `M0 ${axis}V${y(0)}${edge}L${width} ${y(LAST)}V${axis}Z`;
  };

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <View
        role="slider"
        accessible
        tabIndex={0}
        aria-label="Hour of the day"
        aria-valuemin={0}
        aria-valuemax={LAST}
        aria-valuenow={hour}
        aria-valuetext={says}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          onHour(Math.min(LAST, Math.max(0, hour + by)));
        }}
        style={{ width, height }}
      >
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          <Path d={hill(DAY.made, madeSlopes, -1)} fill={colors.sun} />
          <Path d={hill(DAY.used, usedSlopes, 1)} fill={colors.mint} />
        </Svg>
        {[0, 6, 12, 18]
          .filter((one) => Math.abs(one - hour) > 3)
          .map((one) => (
            <Text
              key={one}
              maxFontSizeMultiplier={1.1}
              style={[
                styles.hour,
                { left: Math.min(width - 60, Math.max(0, (one + 0.5) * slot - 30)) },
              ]}
            >
              {one}:00
            </Text>
          ))}
        <Animated.View style={[styles.line, { height: height - PILL.high }, line]} />
        <Animated.View style={[styles.dot, madeDot]} />
        <Animated.View style={[styles.dot, usedDot]} />
        <Animated.View style={[styles.pill, pill]}>
          <Text maxFontSizeMultiplier={1} style={styles.time}>
            {hour}:00
          </Text>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  hour: {
    ...tight,
    position: "absolute",
    bottom: 9,
    width: 60,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  line: { position: "absolute", top: 0, left: 0, width: 2, backgroundColor: colors.ink },
  dot: {
    position: "absolute",
    top: 0,
    left: 0,
    width: DOT,
    height: DOT,
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: DOT / 2,
    backgroundColor: colors.paper,
  },
  pill: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: PILL.wide,
    height: PILL.high,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.ink,
  },
  time: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.onEvening,
  },
});
