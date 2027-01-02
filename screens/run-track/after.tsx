import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bars } from "./bars";
import { clock, FEELINGS, type Feeling, type Plan, restUntil, runAt } from "./data";
import { Big, Foot, wideOf } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  plan: Plan;
  seconds: number;
  feeling: Feeling | null;
  onFeel: (feeling: Feeling) => void;
  onBack: () => void;
  onSave: () => void;
};

/** What the run came to, and when the legs are ready again. */
export function After({ plan, seconds, feeling, onFeel, onBack, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const run = runAt(plan, seconds);
  const far = run.km.toFixed(2);
  const size = Math.min((width - 104) / wideOf(far), height * 0.13);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          role="button"
          aria-label="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={26} strokeWidth={2.6} color={colors.ink} />
        </Pressable>
        <View style={styles.side}>
          <Big value={far} unit="km" size={size} says={`${far} kilometres`} />
          <Text maxFontSizeMultiplier={1.3} style={[styles.sum, styles.gap]}>
            {clock(seconds)} at {clock(run.average)} per km
          </Text>
        </View>

        <Bars run={run} />

        <View style={styles.side}>
          <Text role="heading" aria-level={2} maxFontSizeMultiplier={1.3} style={styles.sum}>
            How did it feel?
          </Text>
          <View role="radiogroup" aria-label="How did it feel?" style={styles.feelings}>
            {FEELINGS.map((one) => {
              const on = one.id === feeling;
              return (
                <Pressable
                  key={one.id}
                  role="radio"
                  aria-checked={on}
                  onPress={() => onFeel(one.id)}
                  style={({ pressed }) => [
                    styles.feeling,
                    on && styles.on,
                    pressed && { opacity: 0.6 },
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1.15}
                    style={[styles.word, on && { color: colors.white }]}
                  >
                    {one.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.2}
            style={feeling ? styles.rest : styles.hint}
          >
            {feeling ? `Rest until\n${restUntil(feeling, run.km)}` : "Your next run depends on it."}
          </Text>
        </View>
      </ScrollView>
      <View style={styles.foot}>
        <Foot label="Save run" back={colors.ink} front={colors.white} onPress={onSave} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.orange },
  back: { width: 48, height: 48, marginLeft: 13, alignItems: "center", justifyContent: "center" },
  side: { paddingHorizontal: 24 },
  sum: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 26, color: colors.ink },
  gap: { marginTop: 14 },
  feelings: { flexDirection: "row", marginTop: 10, borderWidth: 2, borderColor: colors.ink },
  feeling: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center" },
  on: { backgroundColor: colors.ink },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 16, lineHeight: 22, color: colors.ink },
  rest: {
    ...tight,
    marginTop: 18,
    fontFamily: fonts.wide,
    fontSize: 27,
    lineHeight: 33,
    color: colors.ink,
  },
  hint: { ...tight, marginTop: 14, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  foot: { flexDirection: "row" },
});
