import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { kilos, MONTHS, type Pet } from "./data";
import { Back, Button, Portrait } from "./parts";
import { colors, fonts, tight } from "./theme";
import { WeightLine } from "./weight-line";

type Props = { pet: Pet; onVisit: () => void; onBack: () => void };

export function Health({ pet, onVisit, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [month, setMonth] = useState(MONTHS.length - 1);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: 16 }}>
        <View style={styles.top}>
          <View style={styles.words}>
            <Back onPress={onBack} />
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.1}
              style={[styles.weight, { fontSize: Math.min(width * 0.145, 62) }]}
            >
              {kilos(pet.weights[month] ?? 0)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.when}>
              {`${pet.name} in ${MONTHS[month]}`}
            </Text>
          </View>
          <View aria-hidden style={styles.portrait}>
            <Portrait pet={pet} height={Math.min(width * 0.38, 168)} />
          </View>
        </View>
        <View style={styles.year}>
          <WeightLine weights={pet.weights} at={month} onAt={setMonth} />
        </View>

        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          Vaccinations
        </Text>
        {pet.shots.map((shot) => (
          <View key={shot.date} style={[styles.row, shot.next && styles.next]}>
            <Text maxFontSizeMultiplier={1.3} style={styles.shot}>
              {shot.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={[styles.date, shot.next && styles.nextDate]}>
              {shot.next ? `Next, ${shot.date}` : shot.date}
            </Text>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button word="Book a visit" onPress={onVisit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  top: { flexDirection: "row", alignItems: "flex-end", paddingLeft: 24, paddingRight: 14 },
  words: { flex: 1, paddingBottom: 16 },
  weight: {
    ...tight,
    marginTop: 20,
    fontFamily: fonts.bold,
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums"],
    color: colors.cocoa,
  },
  when: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, color: colors.muted },
  portrait: { marginLeft: -30 },
  year: { paddingTop: 22, paddingBottom: 18, backgroundColor: colors.lilac },
  title: {
    ...tight,
    marginTop: 24,
    marginBottom: 8,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 26,
    lineHeight: 32,
    color: colors.cocoa,
  },
  row: {
    minHeight: 54,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    alignContent: "center",
    justifyContent: "space-between",
    columnGap: 12,
    marginHorizontal: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  next: { minHeight: 60, paddingHorizontal: 20, backgroundColor: colors.lilac, borderRadius: 30 },
  shot: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, color: colors.cocoa },
  date: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  nextDate: { fontFamily: fonts.medium, color: colors.cocoa },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 16 },
});
