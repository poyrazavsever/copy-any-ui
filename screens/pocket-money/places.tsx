import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Money } from "./money";
import { colors } from "./theme";

const ACROSS = 8;
const GAP = 6;

/** A place for every euro. */
export function Places({ count, filled }: { count: number; filled: number }) {
  const { width } = useWindowDimensions();
  // What was there when the page opened lies still; later coins fly in.
  const [before] = useState(filled);
  const size = Math.min(Math.floor((width - 40 - GAP * (ACROSS - 1)) / ACROSS), 44);
  return (
    <View role="img" aria-label={`${filled} of ${count} euros saved`} style={styles.places}>
      {Array.from({ length: count }, (_, place) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a place is its number
        <View key={place} style={[styles.place, { width: size, height: size }]}>
          {place < filled && <Landing size={size} flies={place >= before} />}
        </View>
      ))}
    </View>
  );
}

/** A coin comes up from the button, large, and drops into its place. */
function Landing({ size, flies }: { size: number; flies: boolean }) {
  const still = useReducedMotion();
  const far = useSharedValue(flies && !still ? 1 : 0);
  useEffect(() => {
    far.set(still ? 0 : withSpring(0, { stiffness: 130, damping: 15, mass: 1 }));
  }, [far, still]);
  const fly = useAnimatedStyle(() => ({
    transform: [{ translateY: far.get() * 150 }, { scale: 1 + far.get() * 1.2 }],
  }));
  return (
    <Animated.View style={fly}>
      <Money cents={100} size={size} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  places: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  place: { borderRadius: 30, backgroundColor: colors.greenDeep },
});
