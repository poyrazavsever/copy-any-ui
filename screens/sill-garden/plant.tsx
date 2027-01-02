import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "./button";
import { damp, daysLeft, isThirsty, type Plant, SUNNY, weekday, when } from "./data";
import { Potted, pottedHeight } from "./potted";
import { usePour } from "./pour";
import { Rhythm } from "./rhythm";
import { colors, fonts, tight } from "./theme";
import { Glass } from "./window";

type Props = {
  plant: Plant;
  watered: string[];
  /** True gives today's water, false takes it back. */
  onWater: (wet: boolean) => void;
  onBack: () => void;
};

/** One plant close up, where it really stands, and what it needs. */
export function PlantPage({ plant, watered, onWater, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { level, pouring, start } = usePour(damp(plant, watered), () => onWater(true));
  const thirsty = isThirsty(plant, watered);
  const wet = watered.includes(plant.id);
  const left = daysLeft(plant, watered);
  const unit = Math.min(width * 0.3, height * 0.125, 130);
  const sunny = SUNNY.includes(plant);

  const says = wet
    ? `Watered today. Next ${when(left)}.`
    : thirsty
      ? plant.since > plant.every
        ? "Thirsty since yesterday, so it hangs."
        : "Thirsty since this morning."
      : `Still damp. Water it ${when(left)}.`;

  return (
    <View style={styles.page}>
      <ScrollView
        tabIndex={0}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        <View
          style={[
            styles.place,
            { paddingTop: insets.top + 8, backgroundColor: sunny ? colors.sky : colors.shade },
          ]}
        >
          {sunny && <Glass />}
          <View style={styles.ledge} />
          <View style={{ height: pottedHeight(unit), marginBottom: 12 }}>
            <Potted plant={plant} unit={unit} level={level} pouring={pouring} />
          </View>
        </View>
        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {plant.name}
          </Text>
          <Text aria-live="polite" style={styles.says}>
            {says}
          </Text>
          <Rhythm every={plant.every} left={left} />
          <Text style={styles.last}>
            {`Every ${plant.every} days. Last watered ${
              wet ? "today" : plant.since < 7 ? weekday(-plant.since) : `${plant.since} days ago`
            }.`}
          </Text>
          <View style={styles.facts}>
            {[
              ["Light", plant.light],
              ["Soil", plant.soil],
              ["Pets", plant.pets],
            ].map(([name, fact]) => (
              <View key={name} style={styles.fact}>
                <Text style={styles.factName}>{name}</Text>
                <Text style={styles.factText}>{fact}</Text>
              </View>
            ))}
          </View>
          <Text role="heading" style={styles.ask}>
            Yellow leaves?
          </Text>
          <Text style={styles.answer}>{plant.yellow}</Text>
        </View>
      </ScrollView>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [
          styles.back,
          { top: insets.top + 8 },
          pressed && { backgroundColor: colors.line },
        ]}
      >
        <ArrowLeft size={24} strokeWidth={2.2} color={colors.ink} />
      </Pressable>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {wet ? (
          <>
            <Button tall off word="Watered" onPress={() => {}} />
            <Button tall quiet word="Undo" onPress={() => onWater(false)} />
          </>
        ) : (
          <Button
            tall
            off={!thirsty || pouring}
            word={pouring ? "Pouring" : thirsty ? `Water it, ${plant.ml} ml` : "No water needed"}
            onPress={start}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.wall },
  scroll: { flexGrow: 1 },
  place: { alignItems: "center" },
  ledge: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 26,
    backgroundColor: colors.wall,
  },
  back: {
    position: "absolute",
    left: 20,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.wall,
    borderRadius: 16,
  },
  words: { paddingHorizontal: 24, paddingTop: 12, paddingBottom: 28 },
  title: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  says: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  last: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
  facts: { marginTop: 20 },
  fact: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  factName: {
    ...tight,
    width: 60,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  factText: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  ask: {
    ...tight,
    marginTop: 20,
    fontFamily: fonts.display,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  answer: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.muted,
  },
  foot: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.wall,
  },
});
