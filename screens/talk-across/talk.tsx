import * as Haptics from "expo-haptics";
import { Mic } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CutLine } from "./cut";
import { type Said, type Side, TONGUES, type Tongue } from "./data";
import { arrived, type Hearing, STEPS, useHearing } from "./hearing";
import { colors, fonts, tight } from "./theme";

const SPRING = { stiffness: 150, damping: 20 };
/** How much of the height the one who speaks takes from the other. */
const TAKES = 0.07;

/** Two halves, one for each person. Hold yours and it grows while you speak. */
export function Talk({ tongue, onPhrases }: { tongue: Tongue; onPhrases: () => void }) {
  const still = useReducedMotion();
  const insets = useSafeAreaInsets();
  const hearing = useHearing();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { side } = hearing;
  const share = side === "you" ? 0.5 - TAKES : side === "them" ? 0.5 + TAKES : 0.5;
  const to = size.height * share;
  const cut = useSharedValue(0);

  useEffect(() => {
    // The first size is taken over at once, later ones are a movement.
    cut.set(still || cut.get() === 0 ? to : withSpring(to, SPRING));
  }, [to, still, cut]);
  const upper = useAnimatedStyle(() => ({ height: cut.get() }));
  const lower = useAnimatedStyle(() => ({ top: cut.get() }));

  return (
    <View
      style={styles.page}
      onLayout={({ nativeEvent: { layout } }) =>
        setSize({ width: layout.width, height: layout.height })
      }
    >
      {size.width > 0 && <CutLine {...size} cut={cut} speaking={side !== null} still={still} />}
      <Animated.View style={[styles.upper, upper]}>
        {/* Turned round, so it can be read from the other side of the table. */}
        <View style={styles.turned}>
          <Half
            side="them"
            tongue={tongue}
            hearing={hearing}
            hint={side === "them" ? TONGUES[tongue].hears : TONGUES[tongue].hold}
            label={`${TONGUES[tongue].name}: hold and speak`}
            color={colors.onTomato}
            edge={insets.top}
          />
        </View>
      </Animated.View>
      <Animated.View style={[styles.lower, lower]}>
        <Half
          side="you"
          tongue="en"
          hearing={hearing}
          hint={side === "you" ? "Listening" : "Hold to speak"}
          label="English: hold and speak"
          color={colors.onIce}
          edge={insets.bottom}
        >
          <Pressable
            role="button"
            onPress={onPhrases}
            style={({ pressed }) => [styles.phrases, pressed && { opacity: 0.7 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.phrasesWord}>
              Phrases
            </Text>
          </Pressable>
        </Half>
      </Animated.View>
    </View>
  );
}

type HalfProps = {
  side: Side;
  tongue: Tongue | "en";
  hearing: Hearing;
  hint: string;
  label: string;
  color: string;
  /** Safe area at the edge of the phone this half ends at. */
  edge: number;
  children?: React.ReactNode;
};

function Half({ side, tongue, hearing, hint, label, color, edge, children }: HalfProps) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.1, height * 0.046, 42);
  const { line, before, heard } = hearing;
  // The translation runs a little behind the one who speaks.
  const mine = line.side === side;
  const shown = mine || heard >= STEPS ? heard : Math.max(0, heard - 4);
  const words = (said: Said) => said[tongue];

  return (
    <View style={styles.half}>
      <Pressable
        role="button"
        aria-label={label}
        onPressIn={() => {
          hearing.hold(side);
          if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        onPressOut={hearing.release}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => hearing.sayAll(side)}
        style={StyleSheet.absoluteFill}
      />
      <View pointerEvents="none" style={styles.words}>
        <Text
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.now, { fontSize: size, lineHeight: size * 1.22, color }]}
        >
          {arrived(words(line), shown)}
        </Text>
        {before && (
          <Text maxFontSizeMultiplier={1.15} numberOfLines={2} style={[styles.before, { color }]}>
            {words(before)}
          </Text>
        )}
      </View>
      <View
        pointerEvents="box-none"
        style={[styles.foot, { paddingBottom: Math.max(edge, 14) + 6 }]}
      >
        <View pointerEvents="none" style={styles.hint}>
          <Mic size={24} strokeWidth={2.2} color={color} />
          <Text maxFontSizeMultiplier={1.15} style={[styles.hintWord, { color }]}>
            {hint}
          </Text>
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ice },
  upper: { position: "absolute", left: 0, right: 0, top: 0 },
  lower: { position: "absolute", left: 0, right: 0, bottom: 0 },
  turned: { flex: 1, transform: [{ rotate: "180deg" }] },
  half: { flex: 1, overflow: "hidden" },
  words: { flex: 1, overflow: "hidden", paddingTop: 30, paddingHorizontal: 24 },
  now: { ...tight, fontFamily: fonts.strong, letterSpacing: -0.9 },
  before: { ...tight, marginTop: 14, fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  hint: { flexShrink: 1, minHeight: 50, flexDirection: "row", alignItems: "center", gap: 10 },
  hintWord: { ...tight, flexShrink: 1, fontFamily: fonts.strong, fontSize: 18 },
  phrases: {
    minHeight: 50,
    justifyContent: "center",
    paddingHorizontal: 22,
    backgroundColor: colors.onIce,
    borderRadius: 25,
  },
  phrasesWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ice },
});
