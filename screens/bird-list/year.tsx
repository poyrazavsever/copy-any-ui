import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type BirdId, MONTHS, type Note } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Wire } from "./wire";

type Props = {
  notes: Note[];
  fresh?: number | undefined;
  onBird: (id: BirdId) => void;
  onNote: () => void;
};

export function YearPage({ notes, fresh, onBird, onNote }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.118, 50);
  const kinds = new Set(notes.map((one) => one.bird)).size;
  // The whole year on one screen when the phone is tall enough.
  const free = height - insets.top - insets.bottom - title - 150;
  const row = Math.max(52, Math.min(60, free / MONTHS.length));

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 100 }}
      >
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
        >
          {kinds} kinds this year
        </Text>
        {MONTHS.map((name, month) => (
          <Wire
            key={name}
            month={month}
            notes={notes.filter((one) => one.month === month)}
            width={width}
            height={row}
            fresh={fresh}
            onBird={onBird}
          />
        ))}
      </ScrollView>
      <View style={[styles.foot, { bottom: Math.max(insets.bottom, 16) }]}>
        <Button word="Write down a bird" onPress={onNote} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -1.6,
    paddingHorizontal: 20,
    color: colors.green,
  },
  foot: { position: "absolute", left: 20, right: 20 },
});
