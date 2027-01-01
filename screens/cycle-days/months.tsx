import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Cycle, PAST, shortDate } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";

const LONGEST = Math.max(...PAST.map((one) => one.days));
const SHORTEST = Math.min(...PAST.map((one) => one.days));

/** The last six cycles under each other, all starting at the same edge. Tap one to read it. */
export function Months({ onBack }: { onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [picked, setPicked] = useState(PAST[0]?.first);
  const pitch = (width - 48) / LONGEST;

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 }}
    >
      <View style={styles.back}>
        <Back onPress={onBack} />
      </View>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {SHORTEST} to {LONGEST} days
      </Text>
      <Text style={styles.sub}>Your last {PAST.length} cycles, first day on the left</Text>

      {PAST.map((one) => (
        <Row
          key={one.first}
          cycle={one}
          pitch={pitch}
          on={one.first === picked}
          onPress={() => setPicked(one.first)}
        />
      ))}

      <Text style={styles.small}>
        For your own notes. Estimates made from it are not medical or contraceptive advice.
      </Text>
    </ScrollView>
  );
}

type RowProps = { cycle: Cycle; pitch: number; on: boolean; onPress: () => void };

function Row({ cycle, pitch, on, onPress }: RowProps) {
  const dot = pitch * 0.76;
  return (
    <Pressable
      role="button"
      aria-pressed={on}
      aria-label={`${shortDate(cycle.first, 1)} to ${shortDate(cycle.first, cycle.days)}, ${cycle.days} days, ${cycle.bled} of them bleeding`}
      onPress={onPress}
      style={[styles.row, on && styles.rowOn]}
    >
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={styles.from}>
          {shortDate(cycle.first, 1)}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.days}>
          {on ? `bled ${cycle.bled} of ${cycle.days} days` : `${cycle.days} days`}
        </Text>
      </View>
      <View style={styles.dots}>
        {Array.from({ length: cycle.days }, (_, index) => (
          <View
            // biome-ignore lint/suspicious/noArrayIndexKey: the index is the day
            key={index}
            style={{
              width: dot,
              height: dot,
              marginRight: pitch - dot,
              borderRadius: dot / 2,
              backgroundColor: index < cycle.bled ? colors.plum : colors.rose,
            }}
          />
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  back: { paddingLeft: 10 },
  title: {
    ...tight,
    paddingHorizontal: 24,
    paddingTop: 10,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 46,
    color: colors.plum,
  },
  sub: {
    ...tight,
    paddingHorizontal: 24,
    paddingBottom: 18,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  row: { paddingHorizontal: 24, paddingVertical: 15, gap: 11 },
  rowOn: { backgroundColor: colors.blush },
  words: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" },
  from: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.plum },
  days: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: "#6B3F58" },
  dots: { flexDirection: "row" },
  small: {
    ...tight,
    paddingHorizontal: 24,
    paddingTop: 22,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
});
