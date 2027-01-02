import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { damp, daysLeft, isThirsty, PLANTS, type Plant, SHADY, SUNNY, when } from "./data";
import { pottedHeight } from "./potted";
import { Spot } from "./spot";
import { colors, fonts, tight } from "./theme";
import { Glass } from "./window";

const COUNT = ["Nothing\nis thirsty", "", "Two plants\nare thirsty", "Three plants\nare thirsty"];

type Props = {
  watered: string[];
  onWater: (id: string) => void;
  onOpen: (id: string) => void;
};

/** The window with three plants in the sun, and the shelf under it with three in the shade. */
export function SillPage({ watered, onWater, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  /** What the last touch was about; it stands in for the hint. */
  const [said, setSaid] = useState("");
  const thirsty = PLANTS.filter((plant) => isThirsty(plant, watered));
  const [only] = thirsty;
  const next = Math.min(...PLANTS.map((plant) => daysLeft(plant, watered)));
  const size = Math.min(width * 0.102, height * 0.052, 42);
  /** Leaves at both ends get a little more room than a third of the phone. */
  const edge = width * 0.03;
  const unit = Math.min(width * 0.15, height * 0.068);

  const title =
    thirsty.length === 1 && only ? `The ${only.short}\nis thirsty` : COUNT[thirsty.length];
  const hint = only
    ? "Hold one until its pot is dark."
    : `All done. The next water is ${when(next)}.`;

  const row = (plants: Plant[]) => (
    <View style={[styles.row, { paddingHorizontal: edge }]}>
      {plants.map((plant, index) => (
        <Spot
          edge={edge * (index === 0 ? -1 : index === 2 ? 1 : 0)}
          key={plant.id}
          plant={plant}
          unit={unit}
          rest={damp(plant, watered)}
          thirsty={isThirsty(plant, watered)}
          watered={watered.includes(plant.id)}
          onOpen={() => onOpen(plant.id)}
          onFull={() => {
            setSaid("");
            onWater(plant.id);
          }}
          onSay={setSaid}
        />
      ))}
    </View>
  );

  return (
    <ScrollView
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 14 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.head}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.06 }]}
        >
          {title}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.hint}>
          {said || hint}
        </Text>
      </View>
      <View style={[styles.sunny, { minHeight: pottedHeight(unit) }]}>
        <Glass />
        {row(SUNNY)}
      </View>
      <View style={[styles.shady, { minHeight: pottedHeight(unit) }]}>
        <View style={styles.under} />
        {row(SHADY)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  head: { paddingHorizontal: 24, paddingBottom: 16, gap: 8 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.4, color: colors.ink },
  hint: {
    ...tight,
    minHeight: 22,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  sunny: { flexGrow: 1, backgroundColor: colors.sky },
  shady: { flexGrow: 1, backgroundColor: colors.shade },
  /** The shadow of the window sill on the wall below. */
  under: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 10,
    backgroundColor: "#D3DBD2",
  },
  row: { flex: 1, flexDirection: "row" },
});
