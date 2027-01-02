import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { flowsFor, NOW, type Spare, shown } from "./data";
import { Flows } from "./flows";
import { colors, fonts, tight } from "./theme";

const CHOICES: { id: Spare; word: string }[] = [
  { id: "battery", word: "Battery" },
  { id: "both", word: "Both" },
  { id: "grid", word: "Grid" },
];

type Props = { spare: Spare; onSpare: (spare: Spare) => void };

export function NowPage({ spare, onSpare }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const flows = flowsFor(spare);
  const big = Math.min(76, width * 0.185, height * 0.1);
  const ends = [
    { name: "House", value: flows.house },
    // The narrowest phones have no room for the percentage; the drawn battery still shows it.
    { name: width < 350 ? "Battery" : `Battery ${NOW.batteryFull}%`, value: flows.stored },
    { name: "Grid", value: flows.sold },
  ];

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 16 }]}
    >
      <View style={styles.picture} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        {tall > 0 && <Flows width={width} height={tall} {...flows} />}
        <View role="heading" aria-label={`The roof makes ${shown(NOW.made)} kilowatts now`}>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.made, { fontSize: big, lineHeight: big * 1.12 }]}
          >
            {shown(NOW.made)}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.about}>
            kW from the roof{"\n"}at {NOW.time}
          </Text>
        </View>
      </View>

      <View style={styles.ends}>
        {ends.map(({ name, value }) => (
          <View key={name} accessible style={styles.end}>
            <Text maxFontSizeMultiplier={1.1} style={styles.value}>
              {shown(value)}
              <Text style={styles.unit}> kW</Text>
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.name}>
              {name}
            </Text>
          </View>
        ))}
      </View>

      <Text maxFontSizeMultiplier={1.3} style={styles.ask}>
        Send the spare {shown(NOW.made - NOW.house)} kW to
      </Text>
      <View role="radiogroup" aria-label="Send the spare power to" style={styles.choices}>
        {CHOICES.map(({ id, word }) => {
          const on = id === spare;
          return (
            <Pressable
              key={id}
              role="radio"
              aria-checked={on}
              onPress={() => onSpare(id)}
              style={({ pressed }) => [
                styles.choice,
                on && { backgroundColor: colors.onEvening },
                pressed && !on && { backgroundColor: colors.eveningLine },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.word, on && { color: colors.ink, fontFamily: fonts.strong }]}
              >
                {word}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  picture: { flexGrow: 1, minHeight: 268, maxHeight: 560, paddingHorizontal: 24, paddingTop: 14 },
  made: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -3,
    color: colors.onEvening,
  },
  about: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.onEveningSoft,
  },
  ends: { flexDirection: "row", paddingHorizontal: 24, paddingTop: 12 },
  end: { flex: 1, gap: 2 },
  value: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.8,
    fontVariant: ["tabular-nums"],
    color: colors.onEvening,
  },
  unit: { fontFamily: fonts.body, fontSize: 15, letterSpacing: 0, color: colors.onEveningSoft },
  name: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.onEveningSoft,
  },
  ask: {
    ...tight,
    paddingHorizontal: 24,
    marginTop: 26,
    marginBottom: 10,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 22,
    color: colors.onEvening,
  },
  choices: {
    flexDirection: "row",
    marginHorizontal: 24,
    padding: 4,
    borderRadius: 10,
    backgroundColor: colors.eveningDeep,
  },
  choice: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 7,
  },
  word: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.onEvening },
});
