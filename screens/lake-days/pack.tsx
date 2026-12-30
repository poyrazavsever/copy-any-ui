import * as Haptics from "expo-haptics";
import { ArrowLeft, Check } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  FadeOut,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Item, weight } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  items: Item[];
  packed: string[];
  onTick: (id: string) => void;
  onBack: () => void;
};

export function Pack({ items, packed, onTick, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [short, setShort] = useState(false);
  const inside = items.filter((item) => packed.includes(item.id));
  const left = items.length - inside.length;
  const shown = short ? items.filter((item) => !packed.includes(item.id)) : items;

  const tick = (id: string) => {
    onTick(id);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 12 }}>
        <Pressable
          role="button"
          aria-label="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={24} color={colors.onForest} />
        </Pressable>
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: Math.min(width * 0.106, 42) }]}
          >
            {inside.length === 0
              ? "Your bag is empty"
              : `Your bag is ${weight(inside.reduce((sum, item) => sum + item.grams, 0))}`}
          </Text>
          <Text aria-live="polite" style={styles.left}>
            {left === 0
              ? "All packed. See you on Friday 8 October."
              : `${left} of ${items.length} things still to pack`}
          </Text>
        </View>
        <View style={styles.list}>
          {shown.map((item) => (
            <Animated.View
              key={item.id}
              exiting={FadeOut.duration(180).reduceMotion(ReduceMotion.System)}
              layout={LinearTransition.duration(260).reduceMotion(ReduceMotion.System)}
            >
              <Row item={item} on={packed.includes(item.id)} onPress={() => tick(item.id)} />
            </Animated.View>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Button
          look="mist"
          label={short ? "Show the whole list" : "Show only what is left"}
          onPress={() => setShort(!short)}
        />
      </View>
    </View>
  );
}

/** Ticking fills the box and draws a line through the name. */
function Row({ item, on, onPress }: { item: Item; on: boolean; onPress: () => void }) {
  const still = useReducedMotion();
  const done = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    done.set(still ? Number(on) : withTiming(on ? 1 : 0, { duration: 240 }));
  }, [on, still, done]);

  const fill = useAnimatedStyle(() => ({
    opacity: done.get(),
    transform: [{ scale: 0.6 + done.get() * 0.4 }],
  }));
  const through = useAnimatedStyle(() => ({ transform: [{ scaleX: done.get() }] }));

  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`${item.name}, ${weight(item.grams)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.box}>
        <Animated.View style={[styles.fill, fill]}>
          <Check size={20} strokeWidth={2.8} color={colors.forest} />
        </Animated.View>
      </View>
      <View style={styles.nameSide}>
        <View>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[styles.name, on && { color: colors.onForestMuted }]}
          >
            {item.name}
          </Text>
          <Animated.View style={[styles.through, through]} />
        </View>
      </View>
      <Text maxFontSizeMultiplier={1.4} style={styles.grams}>
        {weight(item.grams)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.forest },
  back: { width: 48, height: 48, marginLeft: 12, alignItems: "center", justifyContent: "center" },
  head: { gap: 8, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 18 },
  title: {
    ...tight,
    fontFamily: fonts.title,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.onForest,
  },
  left: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onForestMuted,
  },
  list: { paddingHorizontal: 24 },
  row: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 58 },
  box: {
    width: 30,
    height: 30,
    borderWidth: 2,
    borderColor: colors.onForestMuted,
    borderRadius: 9,
  },
  fill: {
    position: "absolute",
    top: -2,
    left: -2,
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.moss,
    borderRadius: 9,
  },
  nameSide: { flex: 1, flexDirection: "row" },
  name: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 19,
    lineHeight: 26,
    color: colors.onForest,
  },
  through: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    height: 2,
    backgroundColor: colors.onForestMuted,
    transformOrigin: "left center",
  },
  grams: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.onForestMuted },
  foot: {
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.forestLight,
  },
});
