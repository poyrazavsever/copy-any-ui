import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import Svg, { G, Path } from "react-native-svg";
import { HAND_CM, type Size, type Vessel } from "./data";
import { colors, fonts, tight } from "./theme";

/** A flat, open hand: four fingers, a thumb and a palm, all in one colour. */
function Hand({ color, height }: { color: string; height: number }) {
  return (
    <Svg width={(height * 100) / 180} height={height} viewBox="0 0 100 180">
      <G stroke={color} strokeLinecap="round" fill="none">
        <Path d="M38 92L31 27" strokeWidth={15} />
        <Path d="M53 90L52 9" strokeWidth={15.5} />
        <Path d="M68 92L72 20" strokeWidth={15} />
        <Path d="M81 100L90 48" strokeWidth={13} />
        <Path d="M42 134Q22 122 11 92" strokeWidth={16} />
      </G>
      <Path
        d="M30 88Q58 78 88 96Q90 128 80 146Q76 156 77 180H40Q42 158 34 146Q26 128 30 88Z"
        fill={color}
      />
    </Svg>
  );
}

/** The vessel stands beside a hand, both in true size. Pick another size and it grows or shrinks. */
export function Scale({ vessel, size }: { vessel: Vessel; size: Size }) {
  const still = useReducedMotion();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const tallest = vessel.sizes[vessel.sizes.length - 1].cm;
  const grow = useSharedValue(size.cm / tallest);

  useEffect(() => {
    const to = size.cm / tallest;
    grow.set(still ? to : withSpring(to, { stiffness: 130, damping: 15 }));
  }, [size, tallest, still, grow]);
  const stand = useAnimatedStyle(() => ({ transform: [{ scale: grow.get() }] }));

  const hand = (cm: number) => (cm * 100) / 180;
  // As large as both fit with the largest size in mind; that one may hide the edge of the hand.
  const px = Math.min(
    box.height / (tallest * 1.04),
    (box.width - 36) / (tallest * vessel.shape + hand(HAND_CM) * 0.8),
  );
  const marks = [1, 2].filter((count) => count * HAND_CM * px < box.height - 14);

  return (
    <View
      style={styles.stage}
      onLayout={(event) => setBox(event.nativeEvent.layout)}
      role="img"
      aria-label={`${size.cm} centimetres tall, beside a hand of ${HAND_CM} centimetres`}
    >
      {box.height > 0 && (
        <>
          {marks.map((count) => (
            <View key={count} style={[styles.mark, { bottom: count * HAND_CM * px }]}>
              <Text allowFontScaling={false} style={styles.markText}>
                {count === 1 ? "1 hand" : `${count} hands`}
              </Text>
            </View>
          ))}
          <View style={styles.hand}>
            <Hand color={vessel.hand} height={HAND_CM * px} />
          </View>
          <Animated.View
            style={[
              styles.vessel,
              { height: tallest * px, width: tallest * px * vessel.shape },
              stand,
            ]}
          >
            <Image source={vessel.picture} alt="" contentFit="contain" style={{ flex: 1 }} />
          </Animated.View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { flex: 1, minHeight: 210, borderBottomWidth: 1.5, borderColor: colors.plum },
  mark: { position: "absolute", left: 0, right: 0, borderTopWidth: 1, borderColor: "#3B1D2F40" },
  markText: {
    ...tight,
    position: "absolute",
    left: 22,
    bottom: 5,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.plum,
  },
  hand: { position: "absolute", left: 18, bottom: 0 },
  vessel: { position: "absolute", right: 14, bottom: -1, transformOrigin: "50% 100%" },
});
