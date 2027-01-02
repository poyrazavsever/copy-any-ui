import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useMemo, useState } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { NOW, type Place } from "./data";
import { skyBetween } from "./sky";
import { colors, fonts, tight } from "./theme";
import { clock, DAY, dayOf, MINUTE, momentOf, weekday } from "./time";

/** The first column is this much wider, so its text lines up with the headline. */
export const FIRST = 12;
const BAR = 78;
/** The bar moves in steps of five minutes. */
const STEP = 5;
const GLIDE = { duration: 620, easing: Easing.inOut(Easing.cubic) };

type Props = {
  places: Place[];
  home: Place;
  at: number;
  says: string;
  onAt: (at: number) => void;
};

/** The day at home from top to bottom, over every city. Drag the bar, or tap a height. */
export function Skies({ places, home, at, says, onAt }: Props) {
  const still = useReducedMotion();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const day = dayOf(home.zone, NOW);
  const from = momentOf(home.zone, day);
  /** 23 or 25 hours on the days the clocks change. */
  const long = (momentOf(home.zone, day + DAY) - from) / MINUTE;
  const last = long - STEP;
  const room = Math.max(1, box.height - BAR);
  const shown = (at - from) / MINUTE;

  const minute = useSharedValue(shown);
  const began = useSharedValue(0);
  const held = useSharedValue(false);

  const tell = (next: number) => {
    onAt(from + next * MINUTE);
    if (next % 60 === 0 && Platform.OS !== "web") Haptics.selectionAsync();
  };
  // The times follow the bar, under a finger and on its way back.
  useAnimatedReaction(
    () => Math.round(minute.get() / STEP) * STEP,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(tell, now);
    },
  );
  const glide = (to: number) => minute.set(still ? to : withTiming(to, GLIDE));

  // "Back to now" comes from outside; everything else starts here.
  const atNow = at === NOW;
  useEffect(() => {
    const now = (NOW - from) / MINUTE;
    if (!atNow || held.get() || Math.abs(minute.get() - now) < STEP) return;
    minute.set(still ? now : withTiming(now, GLIDE));
  }, [atNow, from, still, minute, held]);

  const pan = usePanGesture({
    minDistance: 3,
    onActivate: () => {
      "worklet";
      held.set(true);
      began.set(minute.get());
      minute.set(began.get());
    },
    onUpdate: (event) => {
      "worklet";
      const next = began.get() + (event.translationY / room) * long;
      minute.set(Math.min(last, Math.max(0, next)));
    },
    onFinalize: () => {
      "worklet";
      held.set(false);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      const next = Math.round((((event.y - BAR / 2) / room) * long) / STEP) * STEP;
      scheduleOnRN(glide, Math.min(last, Math.max(0, next)));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const bar = useAnimatedStyle(() => ({
    transform: [{ translateY: (minute.get() / long) * room }],
  }));

  // Above and below the day the sky goes on for half a bar, so the middle of the bar is the moment.
  const edge = (BAR / 2 / room) * long * MINUTE;
  const skies = useMemo(
    () => places.map((place) => skyBetween(place, from - edge, from + long * MINUTE + edge)),
    [places, from, long, edge],
  );
  // Five narrow figures are about 2.6 times as wide as high.
  const size = Math.min(((box.width - FIRST) / places.length - 10) / 2.6, 46);

  return (
    <GestureDetector gesture={gesture} touchAction="none">
      <View style={styles.box} onLayout={(event) => setBox(event.nativeEvent.layout)}>
        {box.height > 0 && (
          <>
            {places.map((place, i) => (
              <LinearGradient
                key={place.id}
                {...skies[i]}
                style={[styles.sky, i === 0 && styles.first]}
              />
            ))}
            <View
              style={[styles.now, { top: BAR / 2 + ((NOW - from) / MINUTE / long) * room - 1 }]}
            />
            <Animated.View
              role="slider"
              accessible
              tabIndex={0}
              aria-label="Time of day"
              aria-valuemin={0}
              aria-valuemax={last}
              aria-valuenow={shown}
              aria-valuetext={`${clock(home.zone, at)} in ${home.city}. ${says}.`}
              accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
              onAccessibilityAction={(event) => {
                const by = event.nativeEvent.actionName === "increment" ? 30 : -30;
                glide(Math.min(last, Math.max(0, shown + by)));
              }}
              style={[styles.bar, bar]}
            >
              <View style={styles.grip}>
                <View style={styles.groove} />
                <View style={styles.groove} />
              </View>
              {places.map(({ id, zone }, i) => (
                <View key={id} style={[styles.cell, i === 0 && styles.first]}>
                  <Text
                    numberOfLines={1}
                    maxFontSizeMultiplier={1}
                    style={[styles.time, { fontSize: size, lineHeight: size * 1.04 }]}
                  >
                    {clock(zone, at)}
                  </Text>
                  <Text maxFontSizeMultiplier={1} style={styles.day}>
                    {weekday(dayOf(zone, at)).slice(0, 3)}
                  </Text>
                </View>
              ))}
            </Animated.View>
          </>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, flexDirection: "row", gap: 2 },
  sky: { flex: 1 },
  first: { flexBasis: FIRST, paddingLeft: 20 },
  now: { position: "absolute", left: 0, right: 0, height: 2, backgroundColor: colors.white },
  bar: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: BAR,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: colors.orange,
  },
  grip: {
    position: "absolute",
    top: -15,
    left: "50%",
    width: 48,
    height: 16,
    marginLeft: -24,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: colors.orange,
  },
  groove: { width: 20, height: 2, backgroundColor: colors.ink },
  cell: { flex: 1, paddingLeft: 8 },
  time: {
    ...tight,
    fontFamily: fonts.numeral,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  day: { ...tight, fontFamily: fonts.bold, fontSize: 14, lineHeight: 18, color: colors.ink },
});
