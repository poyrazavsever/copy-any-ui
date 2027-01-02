import { type ReactNode, useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

type BigBoxProps = {
  no: number;
  room: string;
  wide: number;
  high: number;
  /** `open` stands there, `enter` comes in from the left, `leave` shuts and goes to the lorry. */
  move: "open" | "enter" | "leave";
  children: ReactNode;
};

/** The front of a moving box with its number on it, as you would write it with a marker. */
export function BigBox({ no, room, wide, high, move, children }: BigBoxProps) {
  const still = useReducedMotion();
  const flap = Math.round(high * 0.16);
  const away = wide + 60;
  const x = useSharedValue(move === "enter" && !still ? -away : 0);
  const lid = useSharedValue(1);

  useEffect(() => {
    if (still) return;
    if (move === "enter") {
      x.set(withDelay(240, withTiming(0, { duration: 380, easing: Easing.out(Easing.cubic) })));
    }
    if (move === "leave") {
      lid.set(withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) }));
      x.set(withDelay(200, withTiming(away, { duration: 340, easing: Easing.in(Easing.cubic) })));
    }
  }, [move, still, away, x, lid]);

  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const shut = useAnimatedStyle(() => ({ transform: [{ scaleY: lid.get() }] }));

  return (
    <Animated.View style={[{ width: wide }, slide]}>
      <Animated.View style={[styles.flaps, { height: flap }, shut]}>
        <View style={[styles.flap, styles.left]} />
        <View style={[styles.flap, styles.right]} />
      </Animated.View>
      <View style={[styles.front, { minHeight: high }]}>
        <View style={[styles.tape, { height: flap, marginLeft: -22 }]} />
        <View>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.no, { fontSize: high * 0.56, lineHeight: high * 0.56 }]}
          >
            {no}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.room}>
            {room}
          </Text>
        </View>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flaps: { flexDirection: "row", justifyContent: "space-between", transformOrigin: "bottom" },
  flap: { width: "49.5%", backgroundColor: colors.boxSide },
  left: { transform: [{ skewX: "24deg" }], transformOrigin: "bottom" },
  right: { transform: [{ skewX: "-24deg" }], transformOrigin: "bottom" },
  front: {
    justifyContent: "space-between",
    backgroundColor: colors.white,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  tape: {
    position: "absolute",
    top: 0,
    left: "50%",
    width: 44,
    backgroundColor: colors.blue,
  },
  no: { ...tight, fontFamily: fonts.bold, color: colors.ink, letterSpacing: -4 },
  room: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
});
