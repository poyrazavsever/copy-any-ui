import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { wordFor } from "./data";
import { Dial } from "./dial";
import { groundAt, PillButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { level: number; onLevel: (level: number) => void; onSave: () => void };

export function Check({ level, onLevel, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const at = useSharedValue(level);
  /** Where the knob is heading, so quick taps on plus count one by one. */
  const aim = useSharedValue(level);
  const { word, feels } = wordFor(level);
  const size = Math.min(width, height * 0.6);
  /** Tall phones get more air between the dial, the word and the button. */
  const air = Math.min(34, Math.max(0, (height - 568) * 0.12));
  const title = Math.min(width * 0.128, height * 0.068, 56);

  useAnimatedReaction(
    () => Math.min(10, Math.max(1, Math.round(at.get()))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(onLevel, now);
    },
  );
  const step = (by: number) => {
    const to = Math.min(10, Math.max(1, aim.get() + by));
    aim.set(to);
    at.set(still ? to : withSpring(to, { stiffness: 240, damping: 24 }));
  };
  const ground = useAnimatedStyle(() => ({ backgroundColor: groundAt(at.get()) }));

  return (
    <Animated.View style={[styles.page, ground]}>
      <ScrollView contentContainerStyle={styles.grow} bounces={false}>
        <View style={[styles.top, { paddingTop: insets.top + (height < 640 ? 16 : 32) }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.08 }]}
          >
            How stressed do you feel?
          </Text>
        </View>

        <View
          style={[
            styles.dome,
            { width: size, borderTopLeftRadius: size / 2, borderTopRightRadius: size / 2 },
            { paddingBottom: Math.max(insets.bottom, 16) + 8 },
          ]}
        >
          <Dial
            at={at}
            aim={aim}
            level={level}
            says={`${level}, ${word}`}
            size={size}
            onStep={step}
          />
          <Text
            aria-hidden
            maxFontSizeMultiplier={1}
            style={[
              styles.number,
              { top: size * 0.155, fontSize: size * 0.35, lineHeight: size * 0.37 },
            ]}
          >
            {level}
          </Text>
          <View style={[styles.words, { marginTop: 8 + air }]}>
            <Round label="Lower" off={level === 1} onPress={() => step(-1)} />
            <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.word}>
              {word}
            </Text>
            <Round label="Higher" off={level === 10} onPress={() => step(1)} />
          </View>
          <Text maxFontSizeMultiplier={1.4} style={styles.feels}>
            {feels}
          </Text>
          <View style={[styles.save, { paddingTop: 26 + air }]}>
            <PillButton label="Save check-in" look="coral" onPress={onSave} />
          </View>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function Round(props: { label: "Lower" | "Higher"; off: boolean; onPress: () => void }) {
  const Icon = props.label === "Lower" ? Minus : Plus;
  return (
    <Pressable
      role="button"
      aria-label={props.label}
      aria-disabled={props.off}
      disabled={props.off}
      onPress={props.onPress}
      style={({ pressed }) => [styles.round, (pressed || props.off) && { opacity: 0.4 }]}
    >
      <Icon size={22} color={colors.onDeep} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  grow: { flexGrow: 1 },
  top: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 20 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.ink },
  dome: { alignSelf: "center", backgroundColor: colors.deep },
  number: {
    ...tight,
    position: "absolute",
    left: 0,
    right: 0,
    pointerEvents: "none",
    textAlign: "center",
    fontFamily: fonts.display,
    letterSpacing: -5,
    color: colors.onDeep,
  },
  words: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
  },
  word: { ...tight, fontFamily: fonts.display, fontSize: 32, color: colors.onDeep },
  round: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.deepLine,
    borderRadius: 24,
  },
  feels: {
    ...tight,
    marginTop: 6,
    paddingHorizontal: 24,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onDeepMuted,
  },
  save: { paddingHorizontal: 24 },
});
