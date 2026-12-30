import { StyleSheet, Text, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { DIAL, STATIONS } from "./data";
import { colors, fonts, tight } from "./theme";

const SETTLE = { mass: 1, stiffness: 150, damping: 21 };
const PLACES = STATIONS.map((station) => station.at);
const TICKS = Array.from({ length: (DIAL.to - DIAL.from) * 2 + 1 }, (_, i) => i / 2);
const HEIGHT = 112;
/** The band gives a little past the first and the last station. */
const LOW = Math.min(...PLACES) - 1.5;
const HIGH = Math.max(...PLACES) + 1.5;

function nearest(at: number) {
  "worklet";
  let best = 0;
  PLACES.forEach((place, i) => {
    if (Math.abs(place - at) < Math.abs((PLACES[best] ?? 0) - at)) best = i;
  });
  return best;
}

type Props = {
  width: number;
  index: number;
  /** The place under the needle, in megahertz; the sleeves above follow it. */
  tuned: SharedValue<number>;
  onTune: (index: number) => void;
};

/** The band moves, the needle stays. Let go and it settles on the nearest station. */
export function Dial({ width, index, tuned, onTune }: Props) {
  const still = useReducedMotion();
  const from = useSharedValue(0);
  const step = width / 11.5;
  const station = STATIONS[index];

  const settle = (to: number) => {
    "worklet";
    const place = PLACES[to] ?? 0;
    tuned.set(still ? place : withSpring(place, SETTLE));
    scheduleOnRN(onTune, to);
  };
  const pan = usePanGesture({
    activeOffsetX: [-4, 4],
    failOffsetY: [-14, 14],
    onActivate: () => {
      "worklet";
      from.set(tuned.get());
    },
    onUpdate: (event) => {
      "worklet";
      tuned.set(Math.min(HIGH, Math.max(LOW, from.get() - event.translationX / step)));
    },
    onDeactivate: (event) => {
      "worklet";
      // A flick carries on a little, so one throw can pass a station.
      settle(nearest(tuned.get() - (event.velocityX * 0.05) / step));
    },
  });
  const tap = useTapGesture({
    onActivate: (event) => {
      "worklet";
      settle(nearest(tuned.get() + (event.x - width / 2) / step));
    },
  });
  const gesture = useExclusiveGestures(pan, tap);

  const band = useAnimatedStyle(() => ({
    transform: [{ translateX: width / 2 - (tuned.get() - DIAL.from) * step }],
  }));
  const ticks = TICKS.map((at) => `M${at * step + 1} 0V${at % 1 ? 14 : 26}`).join("");
  const wide = (DIAL.to - DIAL.from) * step + 4;

  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label="Station"
        aria-valuemin={0}
        aria-valuemax={STATIONS.length - 1}
        aria-valuenow={index}
        aria-valuetext={`${station?.name}, ${station?.at.toFixed(1)}`}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) => {
          const by = event.nativeEvent.actionName === "increment" ? 1 : -1;
          settle(Math.min(STATIONS.length - 1, Math.max(0, index + by)));
        }}
        style={styles.dial}
      >
        <Animated.View style={[styles.band, { width: wide }, band]}>
          <Svg width={wide} height={26}>
            <Path d={ticks} stroke={colors.brown} strokeWidth={2} />
          </Svg>
          {STATIONS.map((one, i) => (
            <View key={one.id} style={[styles.stop, { left: (one.at - DIAL.from) * step - 50 }]}>
              <View style={[styles.mark, i === index && { backgroundColor: colors.orange }]} />
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.number, i === index && { color: colors.brown }]}
              >
                {one.at.toFixed(1)}
              </Text>
            </View>
          ))}
        </Animated.View>
        <View style={[styles.needle, { left: width / 2 - 2 }]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  dial: { height: HEIGHT, overflow: "hidden" },
  band: { position: "absolute", top: 0, left: 0, height: HEIGHT, pointerEvents: "none" },
  stop: { position: "absolute", top: 40, width: 100, alignItems: "center", gap: 8 },
  mark: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.brown },
  number: { ...tight, fontFamily: fonts.title, fontSize: 24, color: colors.muted },
  needle: {
    position: "absolute",
    top: 0,
    width: 4,
    height: 46,
    pointerEvents: "none",
    backgroundColor: colors.orange,
  },
});
