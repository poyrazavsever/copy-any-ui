import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import type { Point } from "./data";
import { fonts, type Paint, tight } from "./theme";

/** How far in you are, and how far the picture has moved from its middle. */
export type View2D = { scale: number; x: number; y: number };

type MarkProps = {
  spot: Point;
  name: number;
  on: boolean;
  paint: Paint;
  view: SharedValue<View2D>;
  field: { width: number; height: number; wide: number; tall: number };
  onPress: () => void;
};

/** A point in the picture. It travels with the picture but keeps its size. */
export function Mark({ spot, name, on, paint, view, field, onPress }: MarkProps) {
  const { width, height, wide, tall } = field;
  const place = useAnimatedStyle(() => {
    const { x, y, scale } = view.get();
    return {
      transform: [
        { translateX: width / 2 + x + (spot.x - 0.5) * wide * scale - 24 },
        { translateY: height / 2 + y + (spot.y - 0.5) * tall * scale - 24 },
      ],
    };
  });
  return (
    <Animated.View style={[styles.mark, place]}>
      <Pressable
        role="button"
        aria-label={`Point ${name}`}
        aria-pressed={on}
        onPress={onPress}
        style={styles.touch}
      >
        {on ? (
          // Open, it is only a ring, so you see what it points at.
          <View style={styles.ring} />
        ) : (
          <View style={[styles.dot, { backgroundColor: paint.wall, borderColor: paint.ink }]}>
            <Text maxFontSizeMultiplier={1} style={[styles.name, { color: paint.ink }]}>
              {name}
            </Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mark: { position: "absolute", left: 0, top: 0 },
  touch: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  ring: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, borderColor: "#FFFFFF" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 15 },
});
