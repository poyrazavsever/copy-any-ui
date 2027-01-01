import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  usePanGesture,
  useSimultaneousGestures,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type Band, MONTH, type Reading } from "./data";
import { colors, fonts, tight } from "./theme";

const TOP = 160;
const FLOOR = 60;
const SIDE = 20;

type Props = {
  readings: Reading[];
  band: Band;
  at: number;
  high: number;
  onPick: (index: number) => void;
};

/** Every reading is one stroke, from its lower number up to its upper one. */
export function Strokes({ readings, band, at, high, onPick }: Props) {
  const still = useReducedMotion();
  const [wide, setWide] = useState(0);
  const grow = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    grow.set(still ? 1 : withTiming(1, { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [still, grow]);

  // Unusual readings still fit: the scale opens up when it has to.
  const top = Math.max(TOP, ...readings.map((one) => one.high + 8));
  const floor = Math.min(FLOOR, ...readings.map((one) => one.low - 8));
  const y = (value: number) => ((top - value) / (top - floor)) * high;
  const room = (wide - SIDE * 2) / readings.length;
  const stroke = Math.min(room * 0.5, 7);

  const pick = (x: number) =>
    onPick(Math.min(Math.max(Math.floor((x - SIDE) / room), 0), readings.length - 1));
  const slide = usePanGesture({
    activeOffsetX: [-6, 6],
    onUpdate: (event) => {
      scheduleOnRN(pick, event.x);
    },
  });
  const tap = useTapGesture({
    onDeactivate: (event) => {
      scheduleOnRN(pick, event.x);
    },
  });
  const both = useSimultaneousGestures(slide, tap);

  const one = readings[at];
  return (
    <GestureDetector gesture={both}>
      <View
        role="slider"
        aria-label="Readings this month"
        aria-valuemin={1}
        aria-valuemax={readings.length}
        aria-valuenow={at + 1}
        accessibilityValue={{
          min: 1,
          max: readings.length,
          now: at + 1,
          text: one ? `${one.day} ${MONTH}, ${one.part}, ${one.high} over ${one.low}` : "",
        }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const next = at + (event.nativeEvent.actionName === "increment" ? 1 : -1);
          if (next >= 0 && next < readings.length) onPick(next);
        }}
        onLayout={(event) => setWide(event.nativeEvent.layout.width)}
        style={{ height: high + 30 }}
      >
        <View style={[styles.band, { top: y(band.high), height: y(band.low) - y(band.high) }]} />
        <Text maxFontSizeMultiplier={1} style={[styles.edge, { top: y(band.high) - 21 }]}>
          {band.high}
        </Text>
        <Text maxFontSizeMultiplier={1} style={[styles.edge, { top: y(band.low) + 2 }]}>
          {band.low}
        </Text>
        {wide > 0 &&
          readings.map((reading, index) => {
            const first = index === 0 || readings[index - 1]?.day !== reading.day;
            return (
              <View
                // biome-ignore lint/suspicious/noArrayIndexKey: readings are only ever added at the end
                key={index}
                style={[styles.slot, { left: SIDE + index * room, width: room }]}
              >
                <Stroke
                  reading={reading}
                  top={y(reading.high)}
                  long={y(reading.low) - y(reading.high)}
                  wide={index === at ? stroke + 3 : stroke}
                  on={index === at}
                  grow={grow}
                  order={index / readings.length}
                />
                {first && [1, 7, 13, 19].includes(reading.day) && (
                  <Text maxFontSizeMultiplier={1} style={[styles.day, { top: high + 8 }]}>
                    {reading.day}
                  </Text>
                )}
              </View>
            );
          })}
      </View>
    </GestureDetector>
  );
}

type StrokeProps = {
  reading: Reading;
  top: number;
  long: number;
  wide: number;
  on: boolean;
  grow: SharedValue<number>;
  order: number;
};

/** The strokes draw themselves from the left, each from its lower number up. */
function Stroke({ reading, top, long, wide, on, grow, order }: StrokeProps) {
  const draw = useAnimatedStyle(() => ({
    transform: [{ scaleY: Math.min(Math.max(grow.get() * 1.6 - order * 0.6, 0), 1) }],
  }));
  const color = on ? colors.ink : reading.part === "morning" ? colors.blue : colors.clay;
  return (
    <Animated.View
      style={[
        styles.stroke,
        { top, height: long, width: wide, borderRadius: wide / 2, backgroundColor: color },
        draw,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  band: { position: "absolute", left: 0, right: 0, backgroundColor: colors.claySoft },
  edge: {
    ...tight,
    position: "absolute",
    right: 20,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: colors.muted,
  },
  slot: { position: "absolute", top: 0, bottom: 0, alignItems: "center" },
  stroke: { position: "absolute", transformOrigin: "bottom" },
  day: {
    ...tight,
    position: "absolute",
    width: 30,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
});
