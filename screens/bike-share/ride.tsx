import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BIKE, euros, FREE, NEAR_DOCKS, priceAt, station } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

/** In this sample a minute passes every three seconds. Use the real clock of the ride instead. */
const MINUTE = 3000;

type Props = {
  minutes: number;
  dock: string;
  onMinutes: (minutes: number) => void;
  onDock: (id: string) => void;
  onEnd: () => void;
};

export function Ride({ minutes, dock, onMinutes, onDock, onEnd }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const left = Math.max(0, FREE - minutes);
  const part = useSharedValue(left / FREE);

  useEffect(() => {
    const timer = setTimeout(() => onMinutes(minutes + 1), MINUTE);
    return () => clearTimeout(timer);
  }, [minutes, onMinutes]);
  useEffect(() => {
    part.set(
      still ? left / FREE : withTiming(left / FREE, { duration: MINUTE, easing: Easing.linear }),
    );
  }, [left, still, part]);
  const line = useAnimatedStyle(() => ({ width: `${part.get() * 100}%` }));

  const price = euros(priceAt(minutes));
  // Ten euros and more need a smaller size to stay on one line.
  const big = Math.min(
    width * (price.length > 5 || minutes > 99 ? 0.2 : 0.25),
    height * 0.122,
    110,
  );

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 12 }}>
        <View style={styles.side}>
          <Text maxFontSizeMultiplier={1.2} style={styles.bike}>
            {BIKE}
          </Text>
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.big, { fontSize: big, lineHeight: big * 1.16 }]}
          >
            {`${minutes} min`}
          </Text>
          <Text
            maxFontSizeMultiplier={1}
            style={[
              styles.big,
              { fontSize: big, lineHeight: big * 1.16 },
              left === 0 && { color: colors.pink },
            ]}
          >
            {price}
          </Text>
        </View>

        <View style={styles.free}>
          <Text maxFontSizeMultiplier={1.2} style={styles.freeWord}>
            {left > 0 ? `${left} min free left` : "Now €0.15 a minute"}
          </Text>
          <View style={styles.track}>
            <Animated.View style={[styles.line, line]} />
          </View>
        </View>

        <View role="radiogroup" aria-label="Free docks" style={styles.docks}>
          {NEAR_DOCKS.map((near) => {
            const there = station(near.id);
            const on = near.id === dock;
            return (
              <Pressable
                key={near.id}
                role="radio"
                aria-checked={on}
                onPress={() => onDock(near.id)}
                style={[styles.dock, on && { backgroundColor: colors.nightSoft }]}
              >
                <View style={styles.words}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.name}>
                    {there?.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.15} style={styles.detail}>
                    {`${there?.docks} free docks`}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.15} style={styles.name}>
                  {`${near.ride} min`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button word="End the ride" onPress={onEnd} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  side: { paddingHorizontal: 20 },
  bike: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 24,
    color: colors.onNightMuted,
  },
  big: { ...tight, fontFamily: fonts.heavy, color: colors.onNight },
  free: { flex: 1, justifyContent: "center", minHeight: 78, paddingVertical: 8 },
  freeWord: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 26,
    color: colors.mint,
  },
  // Runs in from the edge of the phone and gets shorter with every minute.
  track: { height: 24, marginTop: 10, marginRight: 20 },
  line: {
    height: 24,
    backgroundColor: colors.mint,
    borderTopRightRadius: 12,
    borderBottomRightRadius: 12,
  },
  docks: { paddingHorizontal: 12, paddingBottom: 4 },
  dock: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 24, color: colors.onNight },
  detail: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.onNightMuted,
  },
  foot: { paddingTop: 8, paddingHorizontal: 12 },
});
