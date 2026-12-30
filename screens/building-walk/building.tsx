import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Building } from "./data";
import { Listen, Look, Read } from "./modes";
import { colors, EDGE, fonts, RATIO, tight } from "./theme";

const MODES = ["Look", "Listen", "Read"] as const;
type Mode = (typeof MODES)[number];
/** How much of the photo each mode leaves in view. */
const PART: Record<Mode, number> = { Look: 1, Listen: 0.42, Read: 0.2 };

type Props = {
  stops: Building[];
  index: number;
  onIndex: (index: number) => void;
  onBack: () => void;
};

/** The photo gives way to the words: whole when you look, a narrow strip when you read. */
export function BuildingPage({ stops, index, onIndex, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [mode, setMode] = useState<Mode>("Look");
  const stop = stops[index];
  const last = index === stops.length - 1;

  const top = insets.top + 4;
  const bottom = Math.max(insets.bottom, 14);
  const name = Math.min(width * 0.125, 54);
  // What the bars and the name leave, but never wider than three fifths of the phone.
  const tall = Math.min(height - top - bottom - name * 1.1 - 146, (width * 0.6) / RATIO);
  const wide = tall * RATIO;

  const part = useSharedValue(PART[mode]);
  useEffect(() => {
    part.set(still ? PART[mode] : withSpring(PART[mode], { stiffness: 190, damping: 26, mass: 1 }));
  }, [mode, still, part]);
  const frame = useAnimatedStyle(() => ({ width: wide * part.get() }));

  return (
    <View style={[styles.page, { paddingTop: top, paddingBottom: bottom }]}>
      <View style={styles.bar}>
        <Pressable
          role="button"
          aria-label="Back to the walk"
          onPress={onBack}
          style={({ pressed }) => [styles.touch, pressed && { opacity: 0.6 }]}
        >
          <ArrowLeft size={26} strokeWidth={2} color={colors.words} />
        </Pressable>
        <Pressable
          role="button"
          onPress={() => (last ? onBack() : onIndex(index + 1))}
          style={({ pressed }) => [styles.touch, pressed && { opacity: 0.6 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.next}>
            {last ? "End of the walk" : `Next: ${stops[index + 1].name}`}
          </Text>
        </Pressable>
      </View>

      <Text
        role="heading"
        maxFontSizeMultiplier={1.05}
        style={[styles.name, { fontSize: name, lineHeight: name * 1.1 }]}
      >
        {stop.name}
      </Text>

      <View style={styles.body}>
        <View style={styles.words}>
          {mode === "Look" && (
            <Look stop={stop} number={index + 1} size={Math.min(tall * 0.36, 190)} />
          )}
          {mode === "Listen" && <Listen key={stop.id} stop={stop} />}
          {mode === "Read" && <Read stop={stop} />}
        </View>
        <Animated.View style={[styles.frame, { height: tall }, frame]}>
          <Image
            alt={mode === "Look" ? `The facade of ${stop.name}` : ""}
            source={stop.photo}
            style={{ width: wide, height: tall }}
          />
        </Animated.View>
      </View>

      <View role="tablist" style={styles.modes}>
        {MODES.map((option) => {
          const on = option === mode;
          return (
            <Pressable
              key={option}
              role="tab"
              aria-selected={on}
              onPress={() => setMode(option)}
              style={({ pressed }) => [styles.mode, on && styles.on, pressed && { opacity: 0.8 }]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.modeWord, on && { color: colors.black }]}
              >
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: EDGE },
  touch: { minWidth: 48, minHeight: 48, justifyContent: "center" },
  next: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.words },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -1.4,
    paddingHorizontal: EDGE,
    color: colors.words,
  },
  body: { flex: 1, flexDirection: "row", gap: 18, paddingTop: 14, paddingLeft: EDGE },
  words: { flex: 1 },
  frame: { alignItems: "center", overflow: "hidden" },
  modes: {
    flexDirection: "row",
    marginTop: 14,
    marginHorizontal: EDGE,
    backgroundColor: colors.raised,
  },
  mode: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center" },
  on: { backgroundColor: colors.yellow },
  modeWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.words },
});
