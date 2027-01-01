import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { arrival, euros, type Pot as PotData, weeksLeft } from "./data";
import { Jar, measure } from "./jar";
import { Back, Button } from "./parts";
import { Slider } from "./slider";
import { colors, fonts, tight } from "./theme";

const QUICK = [5, 10, 20];
const MOST = 100;

type Props = { pot: PotData; weekly: number; onAdd: (sum: number) => void; onBack: () => void };

export function Pot({ pot, weekly, onAdd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [chosen, setChosen] = useState(20);
  const [drops, setDrops] = useState({ count: 0, coins: 1 });

  const left = pot.goal - pot.saved;
  const most = Math.min(MOST, left);
  const sum = Math.min(chosen, most);
  const jar = Math.min(width * 0.56, (height - insets.top - insets.bottom - 400) / 1.32, 250);
  const wide = Math.max(118, jar);
  const { lid, neck, body } = measure(wide);
  const title = Math.min(width * 0.1, height * 0.056, 42);

  const sooner = (weeksLeft(left, weekly) ?? 0) - (weeksLeft(left - sum, weekly) ?? 0);
  const note =
    sooner > 0
      ? `That is ${sooner} ${sooner === 1 ? "week" : "weeks"} sooner`
      : "Every coin counts, the week stays the same";

  const add = () => {
    setDrops({ count: drops.count + 1, coins: sum >= 20 ? 3 : sum >= 10 ? 2 : 1 });
    onAdd(sum);
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.16 }]}
          >
            {`${pot.name}\n${arrival(left, weekly)}`}
          </Text>
        </View>

        <View style={styles.stage}>
          <Jar
            width={wide}
            level={pot.saved / pot.goal}
            next={(pot.saved + sum) / pot.goal}
            color={pot.color}
            pale={pot.pale}
            drops={drops.count}
            coins={drops.coins}
          />
          <View style={[styles.scale, { height: body, marginTop: lid + neck }]}>
            {left > 0 && (
              <Text maxFontSizeMultiplier={1.1} style={styles.goal}>
                {euros(pot.goal)}
              </Text>
            )}
            <Text
              aria-live="polite"
              maxFontSizeMultiplier={1.05}
              style={[
                styles.saved,
                {
                  fontSize: wide * 0.2,
                  lineHeight: wide * 0.24,
                  // Stands on the level, and stays clear of the goal above it.
                  top: Math.max(left > 0 ? 30 : 0, (1 - pot.saved / pot.goal) * body - wide * 0.02),
                },
              ]}
            >
              {euros(pot.saved)}
            </Text>
          </View>
        </View>

        {left > 0 && (
          <View style={styles.side}>
            <View role="radiogroup" aria-label="How much" style={styles.quick}>
              {QUICK.filter((one) => one <= most).map((one) => {
                const on = one === sum;
                return (
                  <Pressable
                    key={one}
                    role="radio"
                    aria-checked={on}
                    onPress={() => setChosen(one)}
                    style={[styles.chip, on && { backgroundColor: colors.ink }]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.chipWord, on && { color: colors.page }]}
                    >
                      {euros(one)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Slider
              label="Euros to add"
              value={sum}
              least={1}
              most={most}
              color={pot.color}
              onChange={setChosen}
            />
            <Text maxFontSizeMultiplier={1.2} style={styles.note}>
              {note}
            </Text>
          </View>
        )}
      </ScrollView>
      {left > 0 ? (
        <Button word={`Drop in ${euros(sum)}`} onPress={add} />
      ) : (
        <Button word="Back to the pots" onPress={onBack} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  side: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.round, color: colors.ink },
  stage: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  scale: { flex: 1 },
  goal: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  saved: { ...tight, position: "absolute", fontFamily: fonts.round, color: colors.ink },
  quick: { flexDirection: "row", gap: 8, paddingBottom: 6 },
  chip: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
    borderRadius: 24,
  },
  chipWord: { ...tight, fontFamily: fonts.round, fontSize: 19, color: colors.ink },
  note: {
    ...tight,
    paddingBottom: 8,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
  },
});
