import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MONTHS, TODAY } from "./data";
import { Round } from "./parts";
import { Plant } from "./plant";
import { Produce, type ProduceId } from "./produce";
import { colors, fonts, tight } from "./theme";
import { inMonths, VEGETABLES } from "./vegetables";

/** The vegetable that stands for each month, and how to water then. */
const YEAR: [ProduceId, string][] = [
  ["kale", "Nothing to water."],
  ["kale", "Nothing to water."],
  ["onion", "Only what you just sowed."],
  ["carrot", "Keep seed beds moist."],
  ["beet", "Once or twice a week when it is dry."],
  ["pea", "Twice a week, early in the morning."],
  ["courgette", "Every second or third day, early and deep."],
  ["redOnion", "Every second or third day, early and deep."],
  ["beet", "Once a week when it is dry."],
  ["carrot", "Hardly ever now."],
  ["kale", "Nothing to water."],
  ["kale", "Nothing to water."],
];
/** Width of the picture as part of the page. */
const WIDE: Partial<Record<ProduceId, number>> = {
  pea: 0.34,
  beet: 0.4,
  carrot: 0.72,
  courgette: 0.72,
};

export function MonthPage({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [month, setMonth] = useState(TODAY.month);
  const [star, water] = YEAR[month - 1] ?? ["kale", ""];
  const wide = Math.min(width * (WIDE[star] ?? 0.48), height * 0.42);
  const title = Math.min(width * 0.16, 66);

  const jobs = [
    { name: "Sow", list: VEGETABLES.filter((one) => inMonths(one.sow, month)) },
    { name: "Plant", list: VEGETABLES.filter((one) => inMonths(one.plant, month)) },
    { name: "Harvest", list: VEGETABLES.filter((one) => inMonths(one.harvest, month)) },
  ].filter(({ list }) => list.length > 0);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      bounces={false}
    >
      <View style={[styles.top, { height: insets.top + Math.max(210, height * 0.31) }]}>
        <View aria-hidden style={[styles.picture, { top: insets.top + 6 }]}>
          <Produce id={star} width={wide} />
        </View>
        <View style={{ paddingTop: insets.top + 8, alignItems: "flex-start" }}>
          <Round label="Back" icon={ArrowLeft} onPress={onBack} />
        </View>
        <View style={styles.turn}>
          <Round
            label="Month before"
            icon={ChevronLeft}
            onPress={() => setMonth(month === 1 ? 12 : month - 1)}
          />
          <Round
            label="Next month"
            icon={ChevronRight}
            onPress={() => setMonth(month === 12 ? 1 : month + 1)}
          />
        </View>
      </View>
      <Text
        role="heading"
        aria-live="polite"
        maxFontSizeMultiplier={1}
        style={[styles.title, { fontSize: title, lineHeight: title * 1.15 }]}
      >
        {MONTHS[month - 1]}
      </Text>
      {jobs.map(({ name, list }) => (
        <View key={name} style={styles.job}>
          <Text maxFontSizeMultiplier={1.15} style={styles.name}>
            {name}
          </Text>
          <View style={styles.list}>
            {list.map((one) => (
              <View key={one.id} style={[styles.one, width < 350 && { width: "100%" }]}>
                <View style={styles.plant}>
                  <Plant id={one.id} size={34} />
                </View>
                <Text maxFontSizeMultiplier={1.2} style={styles.word}>
                  {one.many}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ))}
      <View style={styles.job}>
        <Text maxFontSizeMultiplier={1.15} style={styles.name}>
          Water
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={[styles.word, styles.water]}>
          {water}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.2} style={styles.where}>
        For a garden in middle Europe. In the hills, two to three weeks later in spring.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  top: { justifyContent: "space-between", paddingHorizontal: 24 },
  picture: { position: "absolute", right: 20 },
  turn: { flexDirection: "row", gap: 8 },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    letterSpacing: -2.4,
    marginTop: 8,
    paddingHorizontal: 24,
    color: colors.ink,
  },
  job: {
    flexDirection: "row",
    gap: 12,
    marginHorizontal: 24,
    paddingVertical: 14,
    borderTopWidth: 2,
    borderColor: colors.cool,
  },
  name: {
    ...tight,
    width: 76,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 34,
    color: colors.green,
  },
  list: { flex: 1, flexDirection: "row", flexWrap: "wrap", rowGap: 8 },
  one: { width: "50%", minHeight: 34, flexDirection: "row", alignItems: "center", gap: 6 },
  plant: { width: 34, height: 34 },
  word: { ...tight, flexShrink: 1, fontFamily: fonts.body, fontSize: 16, color: colors.ink },
  water: { flex: 1, fontSize: 17, lineHeight: 24, paddingTop: 5 },
  where: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    marginTop: 6,
    paddingHorizontal: 24,
    color: colors.muted,
  },
});
