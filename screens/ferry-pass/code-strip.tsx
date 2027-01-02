import { useEffect } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { barsOf, COLUMNS, nameOf, ROWS } from "./code";
import type { Booking } from "./data";
import { colors, fonts, tight } from "./theme";

/** Pale until the booking is paid; then ink runs over it from left to right. */
export function Code({ booking, valid }: { booking: Booking; valid: boolean }) {
  const still = useReducedMotion();
  const { width: screen, height: tall } = useWindowDimensions();
  const width = Math.min(screen - 48, 420);
  const height = Math.min(tall * 0.14, 124);
  const ink = useSharedValue(valid ? 1 : 0);
  const path = barsOf(booking);

  useEffect(() => {
    const to = valid ? 1 : 0;
    const duration = valid ? 700 : 160;
    ink.set(still ? to : withTiming(to, { duration, easing: Easing.inOut(Easing.cubic) }));
  }, [valid, still, ink]);

  const reveal = useAnimatedStyle(() => ({ width: ink.get() * width }));
  const bars = (color: string) => (
    <Svg
      aria-hidden
      width={width}
      height={height}
      viewBox={`0 0 ${COLUMNS} ${ROWS}`}
      preserveAspectRatio="none"
    >
      <Path d={path} fill={color} />
    </Svg>
  );

  return (
    <View style={styles.strip}>
      <View
        role="img"
        aria-label={valid ? "Your ticket code" : "Ticket code, not paid yet"}
        style={{ width, height }}
      >
        {bars(colors.quay)}
        <Animated.View style={[styles.ink, reveal]}>{bars(colors.ink)}</Animated.View>
      </View>
      <Text aria-live="polite" style={styles.name}>
        {valid ? nameOf(booking) : "Ready to scan once paid"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    alignItems: "center",
    gap: 12,
    paddingTop: 24,
    paddingBottom: 14,
    backgroundColor: colors.white,
  },
  ink: { position: "absolute", left: 0, top: 0, bottom: 0, overflow: "hidden" },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    letterSpacing: 0.4,
    color: colors.ink,
  },
});
