import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { countUp, type Day, KINDS, type KindId, kindOf } from "./data";
import { Fish } from "./fish";
import { DayLines } from "./lines";
import { Back, Foot } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { days: Day[]; fresh: boolean; onNote: () => void; onBack: () => void };

const LONGEST = Math.max(...KINDS.map((one) => one.size[1]));

export function YearPage({ days, fresh, onNote, onBack }: Props) {
  const insets = useSafeAreaInsets();
  /** Tap a kind and only its fish stay bright. */
  const [only, setOnly] = useState<KindId>();
  const sum = countUp(days);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 12 }}>
        <View style={styles.pad}>
          <Back color={colors.white} onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {sum.days} days, {sum.fish} fish
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.sub}>
            {sum.back} put back, {sum.kept} kept. {sum.empty} {sum.empty === 1 ? "day" : "days"}{" "}
            without a bite.
          </Text>
        </View>
        <DayLines days={days} only={only} fresh={fresh} />
        <View style={styles.pad}>
          {sum.kinds.map(({ id, count, longest }, i) => (
            <Pressable
              key={id}
              role="button"
              aria-pressed={only === id}
              onPress={() => setOnly(only === id ? undefined : id)}
              style={[styles.row, i > 0 && styles.rule, only && only !== id && { opacity: 0.55 }]}
            >
              <View aria-hidden style={styles.fish}>
                <Fish id={id} long={34 + (kindOf(id).size[1] / LONGEST) * 66} />
              </View>
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {kindOf(id).name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.longest}>
                  {count ? `Longest ${longest} cm` : "None yet"}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.count}>
                {count}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <Foot word="Note a catch" onPress={onNote} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.deep },
  pad: { paddingHorizontal: 20 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.2,
    color: colors.white,
  },
  sub: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    marginTop: 4,
    color: colors.onDeep,
  },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  rule: { borderTopWidth: 1, borderColor: colors.deepLine },
  fish: { width: 112 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
  longest: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.onDeep },
  count: { ...tight, fontFamily: fonts.strong, fontSize: 28, color: colors.white },
});
