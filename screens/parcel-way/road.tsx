import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import { Box, spread } from "./box";
import type { Parcel, Stop } from "./data";
import { colors, fonts, tight } from "./theme";

const LANE = 104;
const LINE = 12;
const DOOR = 58;
const SPRING = { stiffness: 260, damping: 24 };

type Props = { parcel: Parcel; stops: Stop[]; row: number };

/** The way as one line. Drag the box, or tap a stop, to go back and forth through the days. */
export function Road({ parcel, stops, row }: Props) {
  const still = useReducedMotion();
  const last = stops.length - 1;
  const [at, setAt] = useState(parcel.now);
  const place = useSharedValue(parcel.now * row);
  const from = useSharedValue(0);
  const lift = useSharedValue(0);

  // Also right after the phone is turned and the rows get another height.
  useEffect(() => {
    place.set(still ? at * row : withSpring(at * row, SPRING));
  }, [at, row, still, place]);

  const pan = usePanGesture({
    minDistance: 3,
    onActivate: () => {
      "worklet";
      from.set(place.get());
      lift.set(still ? 0 : withSpring(1, SPRING));
    },
    onUpdate: (event) => {
      "worklet";
      const to = Math.min(last * row, Math.max(0, from.get() + event.translationY));
      place.set(to);
      scheduleOnRN(setAt, Math.round(to / row));
    },
    onFinalize: () => {
      "worklet";
      const to = Math.round(place.get() / row) * row;
      place.set(still ? to : withSpring(to, SPRING));
      lift.set(still ? 0 : withSpring(0, SPRING));
    },
  });
  const ride = useAnimatedStyle(() => ({
    transform: [
      { translateY: place.get() },
      { rotate: `${lift.get() * -5}deg` },
      { scale: 1 + lift.get() * 0.1 },
    ],
  }));

  const size = spread(parcel.size);
  const scale = Math.min(66 / size.wide, 66 / size.high);

  return (
    <View style={{ height: row * stops.length }}>
      <View style={[styles.line, styles.ahead, { top: row / 2, height: last * row }]} />
      <View style={[styles.line, { top: row / 2, height: parcel.now * row }]} />
      <View style={[styles.door, { top: last * row + (row - DOOR) / 2 }]}>
        <Svg width={42} height={DOOR}>
          <Path d={`M0 ${DOOR}V21a21 21 0 0 1 42 0V${DOOR}Z`} fill={colors.cobalt} />
          <Circle cx={33} cy={35} r={3.5} fill={colors.yellow} />
        </Svg>
      </View>

      {stops.map((stop, index) => (
        <Pressable
          key={stop.place}
          role="button"
          aria-label={`${stop.place}, ${stop.when}`}
          aria-pressed={index === at}
          onPress={() => setAt(index)}
          style={[styles.stop, { height: row }]}
        >
          {index !== last && (
            <View style={[styles.dot, index > parcel.now && { borderColor: colors.cobaltPale }]} />
          )}
          <Text maxFontSizeMultiplier={1.15} style={[styles.place, index === at && styles.placeOn]}>
            {stop.place}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={[styles.when, index === at && styles.whenOn]}>
            {stop.when}
          </Text>
        </Pressable>
      ))}

      <GestureDetector gesture={pan} touchAction="none">
        <Animated.View aria-hidden style={[styles.box, { height: row }, ride]}>
          <Box size={parcel.size} scale={scale} />
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  line: {
    position: "absolute",
    left: (LANE - LINE) / 2,
    width: LINE,
    backgroundColor: colors.cobalt,
  },
  ahead: { backgroundColor: colors.cobaltPale },
  door: { position: "absolute", left: (LANE - 42) / 2 },
  stop: { justifyContent: "center", paddingLeft: LANE + 4, paddingRight: 20 },
  dot: {
    position: "absolute",
    left: (LANE - 26) / 2,
    width: 26,
    height: 26,
    borderWidth: 6,
    borderColor: colors.cobalt,
    borderRadius: 13,
    backgroundColor: colors.white,
  },
  place: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: colors.muted },
  placeOn: { fontFamily: fonts.heavy, color: colors.navy },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  whenOn: { fontFamily: fonts.medium, color: colors.cobalt },
  box: {
    position: "absolute",
    top: 0,
    left: 0,
    width: LANE,
    alignItems: "center",
    justifyContent: "center",
  },
});
