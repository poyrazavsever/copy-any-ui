import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { nameOf, type Place } from "./data";
import { awakeIn, nearest, type Span } from "./plan";
import { skyBetween } from "./sky";
import { colors, fonts, tight } from "./theme";
import { clock } from "./time";

const ROW = 50;
const NAME = 76;
const TIME = 58;
const SNAP = { stiffness: 420, damping: 36 };

type Props = {
  places: Place[];
  day: Span;
  shared: Span[];
  starts: number[];
  /** Undefined when no hour suits everyone. */
  at: number | undefined;
  onAt: (at: number) => void;
};

/** A row a person: a broad band of sky while they are awake, a thin line while they sleep. */
export function Hours({ places, day, shared, starts, at, onAt }: Props) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const across = (moment: number) => ((moment - day.from) / (day.to - day.from)) * width;
  const x = at === undefined ? 0 : across(at);
  const line = useSharedValue(x);

  useEffect(() => {
    line.set(still || line.get() === 0 ? x : withSpring(x, SNAP));
  }, [x, still, line]);

  const choose = (where: number) => {
    if (!starts.length || !width) return;
    const next = nearest(starts, day.from + (where / width) * (day.to - day.from));
    if (next !== at) onAt(next);
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-12, 12],
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(choose, event.x);
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      scheduleOnRN(choose, event.x);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: line.get() }] }));
  const step = (by: number) => {
    const next = at === undefined ? undefined : starts[starts.indexOf(at) + by];
    if (next !== undefined) onAt(next);
  };

  return (
    <View style={styles.chart}>
      <View style={{ width: NAME }}>
        {places.map((place) => (
          <View key={place.id} style={styles.row}>
            <Text maxFontSizeMultiplier={1.1} numberOfLines={1} style={styles.name}>
              {nameOf(place)}
            </Text>
          </View>
        ))}
      </View>
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View
          role="slider"
          accessible
          tabIndex={0}
          aria-label="Start of the call"
          aria-valuemin={0}
          aria-valuemax={Math.max(0, starts.length - 1)}
          aria-valuenow={at === undefined ? 0 : starts.indexOf(at)}
          aria-valuetext={
            at === undefined
              ? "No hour suits everyone"
              : places.map((one) => `${nameOf(one)} ${clock(one.zone, at)}`).join(", ")
          }
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(event) =>
            step(event.nativeEvent.actionName === "increment" ? 1 : -1)
          }
          onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
          style={styles.bands}
        >
          {shared.map((span) => (
            <View
              key={span.from}
              style={[
                styles.shared,
                { left: across(span.from), width: across(span.to) - across(span.from) },
              ]}
            />
          ))}
          {places.map((place) => (
            <View key={place.id} style={styles.row}>
              <View style={styles.asleep} />
              {awakeIn(place, day).map((span) => (
                <LinearGradient
                  key={span.from}
                  {...skyBetween(place, span.from, span.to)}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.awake,
                    { left: across(span.from), width: across(span.to) - across(span.from) },
                  ]}
                />
              ))}
            </View>
          ))}
          {at !== undefined && width > 0 && (
            <Animated.View style={[styles.line, move]}>
              <View style={styles.knob} />
            </Animated.View>
          )}
        </View>
      </GestureDetector>
      <View style={{ width: TIME }}>
        {places.map(({ id, zone }) => (
          <View key={id} style={styles.row}>
            <Text maxFontSizeMultiplier={1.1} style={styles.time}>
              {at === undefined ? "" : clock(zone, at)}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: "row", marginTop: 10 },
  bands: { flex: 1 },
  row: { height: ROW, justifyContent: "center" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  time: {
    ...tight,
    textAlign: "right",
    fontFamily: fonts.numeral,
    fontSize: 24,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  shared: { position: "absolute", top: 0, bottom: 0, backgroundColor: colors.orangePale },
  asleep: { height: 2, backgroundColor: colors.line },
  awake: { position: "absolute", top: 11, bottom: 11 },
  line: {
    position: "absolute",
    top: -8,
    bottom: 0,
    left: -2,
    width: 4,
    backgroundColor: colors.orange,
  },
  knob: {
    position: "absolute",
    top: -8,
    left: -8,
    width: 20,
    height: 20,
    backgroundColor: colors.orange,
  },
});
