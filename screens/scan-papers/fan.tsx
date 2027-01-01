import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { Page } from "./data";
import { Sheet } from "./sheet";

/** The first pages spread like cards. Sent, they close into one. */
export function Fan({ pages, closed }: { pages: Page[]; closed: boolean }) {
  const still = useReducedMotion();
  const open = useSharedValue(closed ? 0 : 1);
  useEffect(() => {
    const to = closed ? 0 : 1;
    open.set(still ? to : withTiming(to, { duration: 420, easing: Easing.out(Easing.cubic) }));
  }, [closed, still, open]);
  // The first page lies on top, so the last is drawn first.
  return (
    <View style={styles.fan}>
      {pages
        .map((page, index) => (
          <Card key={page.id} page={page} from={index - (pages.length - 1) / 2} open={open} />
        ))
        .reverse()}
    </View>
  );
}

function Card({ page, from, open }: { page: Page; from: number; open: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: from * 82 * open.get() },
      { translateY: Math.abs(from) * 10 * open.get() },
      { rotate: `${from * 7 * open.get()}deg` },
    ],
  }));
  return (
    <Animated.View style={[styles.card, style]}>
      <Sheet kind={page.kind} grey={page.grey} crop={page.crop} width={132} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fan: { height: 176, overflow: "hidden" },
  card: {
    position: "absolute",
    top: 8,
    left: "50%",
    marginLeft: -66,
    boxShadow: "0 1px 5px rgba(20,32,27,0.22)",
  },
});
