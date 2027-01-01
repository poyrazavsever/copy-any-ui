import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BAY, type Car, type Mark, plural, SIDES, type Side } from "./data";
import { Hold } from "./hold";
import { Bar } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Walk } from "./walk";

type Props = {
  car: Car;
  marks: Mark[];
  onMarks: (marks: Mark[]) => void;
  onBack: () => void;
};

export function Key({ car, marks, onMarks, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [side, setSide] = useState<Side>("left");
  const [open, setOpen] = useState(false);
  const title = Math.min(width * 0.14, height * 0.08, 60);
  const mine = marks.filter((mark) => !mark.old).length;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4 }}
        bounces={false}
      >
        <Bar title={`${car.name}, in bay ${BAY}`} color={colors.white} onBack={onBack} />
        <View style={styles.head}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.08 }]}
          >
            {open ? "It is open" : "Walk round it"}
          </Text>
          <Text maxFontSizeMultiplier={1.25} style={styles.sub}>
            {open
              ? "The key lies in the glove box. Drive well."
              : "Tap the car where you see a scratch, so nobody thinks it was you."}
          </Text>
        </View>
        <Walk
          car={car}
          side={side}
          marks={marks}
          lit={open}
          onAdd={(mark) => onMarks([...marks, mark])}
          onDrop={(mark) => onMarks(marks.filter((one) => one !== mark))}
        />
        <View role="radiogroup" aria-label="Side of the car" style={styles.sides}>
          {SIDES.map(({ id, word }) => {
            const count = marks.filter((mark) => mark.side === id).length;
            return (
              <Pressable
                key={id}
                role="radio"
                aria-checked={id === side}
                aria-label={`${word}, ${plural(count, "mark")}`}
                onPress={() => setSide(id)}
                style={[styles.side, id === side && { backgroundColor: colors.petrolSoft }]}
              >
                <Text maxFontSizeMultiplier={1.1} style={styles.sideWord}>
                  {word}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.count, count > 0 && { color: colors.fresh }]}
                >
                  {count}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.sum}>
          {plural(marks.length, "mark")}, {mine} new from you
        </Text>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Hold open={open} onChange={setOpen} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.petrol },
  head: { paddingHorizontal: 20, paddingTop: 4 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -2, color: colors.white },
  sub: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onPetrolMuted,
  },
  sides: { flexDirection: "row", paddingHorizontal: 20, gap: 4 },
  side: {
    flex: 1,
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 14,
  },
  sideWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 21,
    color: colors.white,
  },
  count: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 21,
    color: colors.onPetrolMuted,
  },
  sum: {
    ...tight,
    marginTop: 12,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    textAlign: "center",
    color: colors.onPetrolMuted,
  },
  foot: { paddingTop: 14, paddingHorizontal: 20 },
});
