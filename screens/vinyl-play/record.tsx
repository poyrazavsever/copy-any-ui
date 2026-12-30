import { Image } from "expo-image";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useFrameCallback,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { RECORD } from "./data";
import { colors, fonts, tight } from "./theme";
import { type Song, spoken } from "./use-song";

const DISC = require("./pictures/record.webp");
const Arc = Animated.createAnimatedComponent(Path);
/** Room around the record for the ring and its dot. */
export const RIM = 26;
const DOT = 20;
/** Seconds for one slow turn. */
const TURN = 7;

type Props = { size: number; song: Song; seconds: number; title: string };

/**
 * The record and the ring around its left half. The ring is the whole song, from the bottom up to the top.
 * Turn the record and the dot goes with your finger.
 */
export function Record({ size, song, seconds, title }: Props) {
  const { at, playing, seek, hold } = song;
  const still = useReducedMotion();
  const box = size + RIM * 2;
  const middle = box / 2;
  const reach = middle - DOT / 2;
  const length = Math.PI * reach;

  const part = useSharedValue(at / seconds);
  const turn = useSharedValue(-18);
  const held = useSharedValue(false);
  const last = useSharedValue(0);

  // Between two seconds the dot glides; after a jump it goes straight there.
  useEffect(() => {
    if (held.get()) return;
    const near = Math.abs(part.get() - at / seconds) * seconds < 2;
    const next = playing && at + 1 < seconds ? at + 1 : at;
    if (still || !near) part.set(at / seconds);
    if (!still) part.set(withTiming(next / seconds, { duration: 1000, easing: Easing.linear }));
  }, [at, seconds, playing, still, part, held]);

  const spin = useFrameCallback((frame) => {
    if (held.get()) return;
    turn.set(turn.get() + ((frame.timeSincePreviousFrame ?? 0) / 1000) * (360 / TURN));
  }, false);
  useEffect(() => {
    spin.setActive(playing && !still);
    return () => spin.setActive(false);
  }, [playing, still, spin]);

  /** Degrees around the record, clockwise from its lowest point. */
  const angle = (x: number, y: number) => {
    "worklet";
    return (Math.atan2(y - middle, x - middle) * 180) / Math.PI - 90;
  };
  const pan = usePanGesture({
    minDistance: 4,
    onActivate: (event) => {
      "worklet";
      held.set(true);
      scheduleOnRN(hold, true);
      part.set(part.get());
      last.set(angle(event.x, event.y));
    },
    onUpdate: (event) => {
      "worklet";
      if (!held.get()) return;
      const now = angle(event.x, event.y);
      let by = now - last.get();
      if (by > 180) by -= 360;
      if (by < -180) by += 360;
      last.set(now);
      const next = Math.min(1, Math.max(0, part.get() + by / 180));
      // The record stops with the song, at both ends.
      turn.set(turn.get() + (next - part.get()) * 180);
      part.set(next);
      scheduleOnRN(seek, next * seconds);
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
      const to = (angle(event.x, event.y) + 360) % 360;
      const far = Math.hypot(event.x - middle, event.y - middle);
      // Only the ring itself answers a tap.
      if (to <= 180 && far > size / 2 - 18) scheduleOnRN(seek, (to / 180) * seconds);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const disc = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const dot = useAnimatedStyle(() => ({ transform: [{ rotate: `${part.get() * 180}deg` }] }));
  const played = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - part.get()) }));
  const half = `M${middle} ${middle + reach}A${reach} ${reach} 0 0 1 ${middle} ${middle - reach}`;
  const label = size * 0.355;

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
        style={{ width: box, height: box }}
      >
        <Animated.View style={[styles.disc, { width: size, height: size }, disc]}>
          <Image source={DISC} alt="" style={StyleSheet.absoluteFill} />
          <View style={[styles.label, { width: label, height: label, borderRadius: label }]}>
            <Text allowFontScaling={false} style={[styles.name, { fontSize: label * 0.15 }]}>
              {RECORD.name}
            </Text>
            <View style={styles.hole} />
            {label > 126 && (
              <Text allowFontScaling={false} style={[styles.band, { fontSize: label * 0.1 }]}>
                {RECORD.band}
              </Text>
            )}
          </View>
        </Animated.View>
        <Svg width={box} height={box} style={StyleSheet.absoluteFill}>
          <Path d={half} stroke={colors.line} strokeWidth={4} fill="none" />
          <Arc
            d={half}
            stroke={colors.cobalt}
            strokeWidth={4}
            strokeDasharray={[length, length]}
            fill="none"
            animatedProps={played}
          />
        </Svg>
        {/* Lies over the picture and takes the finger, so a browser never starts to drag the picture. */}
        <Animated.View style={[StyleSheet.absoluteFill, dot]}>
          <View style={[styles.dot, { left: middle - DOT / 2 }]} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  disc: {
    position: "absolute",
    top: RIM,
    left: RIM,
    alignItems: "center",
    justifyContent: "center",
  },
  label: { alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: colors.paper },
  hole: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.night },
  name: { ...tight, fontFamily: fonts.title, color: colors.ink },
  band: { ...tight, fontFamily: fonts.bold, color: colors.muted },
  dot: {
    position: "absolute",
    bottom: 0,
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    borderWidth: 4,
    borderColor: colors.paper,
    backgroundColor: colors.cobalt,
  },
});
