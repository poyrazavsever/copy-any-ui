import { ArrowLeft, Maximize } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PHRASES, TONGUES, type Tongue } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  tongue: Tongue;
  openAt: number;
  onTongue: (tongue: Tongue) => void;
  onOpen: (at: number) => void;
  onShow: () => void;
  onBack: () => void;
};

const SLIDE = LinearTransition.duration(240).reduceMotion(ReduceMotion.System);

/** Twelve phrases in English. The open one is said in the other language. */
export function Phrases({ tongue, openAt, onTongue, onOpen, onShow, onBack }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, { paddingTop: insets.top + 6 }]}>
      <View style={styles.bar}>
        <Pressable
          role="button"
          aria-label="Back to the talk"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={26} strokeWidth={2.2} color={colors.onIce} />
        </Pressable>
        <View role="radiogroup" aria-label="Language" style={styles.tongues}>
          {(["tr", "es"] as const).map((one) => (
            <Pressable
              key={one}
              role="radio"
              aria-checked={one === tongue}
              aria-label={TONGUES[one].name}
              onPress={() => onTongue(one)}
              style={[styles.tongue, one === tongue && { backgroundColor: colors.onIce }]}
            >
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.tongueWord, one === tongue && { color: colors.ice }]}
              >
                {TONGUES[one].name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}>
        {PHRASES.map((phrase, index) => {
          const open = index === openAt;
          const said = phrase[tongue];
          return (
            <Animated.View key={phrase.en} layout={SLIDE} style={open && styles.open}>
              <Pressable
                role="button"
                aria-expanded={open}
                onPress={() => onOpen(index)}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
              >
                <Text
                  maxFontSizeMultiplier={1.3}
                  style={[styles.english, open && { color: colors.onTomato }]}
                >
                  {phrase.en}
                </Text>
              </Pressable>
              {open && (
                <Animated.View
                  entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}
                  style={styles.said}
                >
                  <Text maxFontSizeMultiplier={1.15} style={styles.words}>
                    {said.words}
                  </Text>
                  <Text maxFontSizeMultiplier={1.3} style={styles.say}>
                    {said.say}
                  </Text>
                  <Pressable
                    role="button"
                    onPress={onShow}
                    style={({ pressed }) => [styles.show, pressed && { opacity: 0.8 }]}
                  >
                    <Maximize size={20} strokeWidth={2.4} color={colors.tomato} />
                    <Text maxFontSizeMultiplier={1.2} style={styles.showWord}>
                      Hold it up
                    </Text>
                  </Pressable>
                </Animated.View>
              )}
            </Animated.View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ice },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingBottom: 10,
  },
  back: { width: 48, height: 48, justifyContent: "center" },
  tongues: { flexDirection: "row" },
  tongue: { minHeight: 46, justifyContent: "center", paddingHorizontal: 18, borderRadius: 23 },
  tongueWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.onIce },
  row: { minHeight: 56, justifyContent: "center", paddingHorizontal: 24 },
  english: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 27,
    color: colors.onIce,
  },
  open: { marginVertical: 8, paddingVertical: 10, backgroundColor: colors.tomato },
  said: { paddingHorizontal: 24, paddingBottom: 12 },
  words: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -1,
    color: colors.onTomato,
  },
  say: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.onTomato,
  },
  show: {
    minHeight: 54,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 18,
    paddingHorizontal: 22,
    backgroundColor: colors.onTomato,
    borderRadius: 27,
  },
  showWord: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.tomato },
});
