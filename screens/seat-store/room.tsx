import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Ellipse, Path } from "react-native-svg";
import type { Seat } from "./data";
import { colors, fonts, rooms, tight } from "./theme";

const FALL = 430;

/** The corner of an empty room. The seat drops in, gives a little, and is measured. */
export function Room({ seat, top }: { seat: Seat; top: number }) {
  const still = useReducedMotion();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const fall = useSharedValue(still ? 1 : 0);
  const press = useSharedValue(0);
  const lines = useSharedValue(still ? 1 : 0);
  const ready = box.height > 0;

  useEffect(() => {
    if (!ready || still) return;
    fall.set(withTiming(1, { duration: FALL, easing: Easing.in(Easing.quad) }));
    press.set(
      withDelay(
        FALL,
        withSequence(
          withTiming(1, { duration: 80 }),
          withSpring(0, { stiffness: 260, damping: 11 }),
        ),
      ),
    );
    lines.set(withDelay(FALL + 260, withTiming(1, { duration: 320 })));
  }, [ready, still, fall, press, lines]);

  const drop = useAnimatedStyle(() => ({
    transform: [
      { translateY: (fall.get() - 1) * box.height },
      { scaleX: 1 + press.get() * 0.04 },
      { scaleY: 1 - press.get() * 0.07 },
    ],
  }));
  const shadow = useAnimatedStyle(() => ({
    opacity: fall.get(),
    transform: [{ scale: 0.5 + 0.5 * fall.get() }],
  }));
  const drawn = useAnimatedStyle(() => ({ opacity: lines.get() }));

  const room = rooms[seat.room];
  const px = Math.min((box.width - 124) / seat.wide, (box.height - top - 84) / seat.high);
  const size = { width: seat.wide * px, height: seat.high * px };

  return (
    <View
      style={styles.stage}
      onLayout={(event) => setBox(event.nativeEvent.layout)}
      role="img"
      aria-label={`${seat.name}, ${seat.wide} centimetres wide and ${seat.high} centimetres high`}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 500"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Path d="M0 0H390V500H0Z" fill={room.floor} />
        <Path d="M0 0H92V372L0 430Z" fill={room.side} />
        <Path d="M92 0H390V372H92Z" fill={room.tile} />
        <Path d="M214 0H352L390 88V220L300 0Z" fill="#FFFFFF" opacity={0.28} />
      </Svg>

      {ready && (
        <View style={[styles.place, size, { left: (box.width - size.width) / 2 - 8 }]}>
          <Animated.View style={[styles.shadow, shadow]}>
            <Svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none">
              <Ellipse cx={50} cy={10} rx={50} ry={10} fill={room.shade} />
            </Svg>
          </Animated.View>
          <Animated.View style={[styles.seat, drop]}>
            <Image source={seat.picture} alt="" contentFit="contain" style={{ flex: 1 }} />
          </Animated.View>
          <Animated.View aria-hidden style={[StyleSheet.absoluteFill, drawn]}>
            <View style={styles.high}>
              <Text allowFontScaling={false} style={[styles.cm, styles.highText]}>
                {`${seat.high}\ncm`}
              </Text>
            </View>
            <View style={styles.wide}>
              <Text allowFontScaling={false} style={[styles.cm, styles.wideText]}>
                {`${seat.wide} cm`}
              </Text>
            </View>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 230, overflow: "hidden" },
  place: { position: "absolute", bottom: 56 },
  seat: { flex: 1, transformOrigin: "50% 100%" },
  shadow: { position: "absolute", left: "-6%", right: "-6%", bottom: "-4%", height: "15%" },
  high: {
    position: "absolute",
    right: -20,
    top: 0,
    bottom: 0,
    width: 9,
    borderColor: colors.ink,
    borderWidth: 1.5,
    borderLeftWidth: 0,
  },
  highText: { position: "absolute", left: 15, top: "42%", width: 36 },
  wide: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: -25,
    height: 9,
    borderColor: colors.ink,
    borderWidth: 1.5,
    borderTopWidth: 0,
  },
  wideText: { position: "absolute", left: 0, right: 0, top: 11, textAlign: "center" },
  cm: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 17, color: colors.ink },
});
