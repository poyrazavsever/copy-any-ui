import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import type { Option } from "./data";
import { colors, fonts, tight } from "./theme";

type SegmentsProps = {
  label: string;
  options: Option[];
  picked: string;
  onPick: (id: string) => void;
};

/** A few choices in one bar; the dark pill slides to the one you pick. */
export function Segments({ label, options, picked, onPick }: SegmentsProps) {
  const still = useReducedMotion();
  const [width, setWidth] = useState(0);
  const at = options.findIndex((option) => option.id === picked);
  const place = useSharedValue(at);
  const each = width / options.length;

  useEffect(() => {
    place.set(still ? at : withSpring(at, { stiffness: 300, damping: 28 }));
  }, [at, still, place]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: place.get() * each }] }));

  return (
    <View style={styles.line}>
      <Text maxFontSizeMultiplier={1.2} style={styles.label}>
        {label}
      </Text>
      <View
        role="radiogroup"
        aria-label={label}
        onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
        style={styles.track}
      >
        {width > 0 && <Animated.View style={[styles.pill, { width: each }, pill]} />}
        {options.map((option) => (
          <Pressable
            key={option.id}
            role="radio"
            aria-checked={option.id === picked}
            aria-label={`${option.name} ${label.toLowerCase()}`}
            onPress={() => onPick(option.id)}
            style={styles.segment}
          >
            <Text
              maxFontSizeMultiplier={1.15}
              style={[styles.word, option.id === picked && { color: colors.onCoffee }]}
            >
              {option.name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

type MainButtonProps = { word: string; price?: string; onPress: () => void };

/** The one dark button at the foot of a page. */
export function MainButton({ word, price, onPress }: MainButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, pressed && { opacity: 0.88 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.mainWord, { flex: 1 }]}>
        {word}
      </Text>
      {price && (
        <Text maxFontSizeMultiplier={1.2} style={styles.mainWord}>
          {price}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 12 },
  label: { ...tight, width: 40, fontFamily: fonts.bold, fontSize: 17, color: colors.coffee },
  track: { flex: 1, flexDirection: "row", backgroundColor: colors.tint, borderRadius: 25 },
  pill: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.coffee,
    borderRadius: 25,
  },
  segment: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center" },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
  main: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 26,
    paddingVertical: 12,
    backgroundColor: colors.coffee,
    borderRadius: 31,
  },
  mainWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onCoffee },
});
