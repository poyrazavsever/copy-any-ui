import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DATES, DAY, DAYS, walkOn } from "./data";
import { Button, IconButton } from "./parts";
import { Rope } from "./rope";
import { colors, fonts, tight } from "./theme";

const BAND = 184;

type Props = {
  day: number;
  onDay: (day: number) => void;
  onWalk: () => void;
  onBack: () => void;
};

export function WeekPage({ day, onDay, onWalk, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const walk = walkOn(day);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: 24 }}>
        <View style={styles.head}>
          <IconButton label="Back" color={colors.foam} onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            Spring tide now,{"\n"}smaller every day
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.words}>
            Yellow is when the path is dry.
          </Text>
        </View>
        <View role="radiogroup" aria-label="Day">
          {DAYS.map((name, index) => (
            <Pressable
              key={name}
              role="radio"
              aria-checked={index === day}
              aria-label={`${name} ${DATES[index]}`}
              onPress={() => onDay(index)}
              style={[styles.band, index === day && { backgroundColor: colors.night }]}
            >
              <Text maxFontSizeMultiplier={1} style={styles.day}>
                {name.slice(0, 3)}
              </Text>
              <Text maxFontSizeMultiplier={1} style={styles.date}>
                {8 + index}
              </Text>
            </Pressable>
          ))}
          <Rope width={width} minutePx={BAND / DAY} total={DAYS.length * DAY} />
        </View>
        <Text maxFontSizeMultiplier={1.2} style={styles.end}>
          Neap tide on Thursday. Highs stay low and lows stay high, so the path is dry for less
          time.
        </Text>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View aria-live="polite" style={styles.sum}>
          <Text maxFontSizeMultiplier={1.15} style={styles.sumDay}>
            {DAYS[day]}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.sumDay}>
            {walk ? `${clock(walk.from)} to ${clock(walk.to)}` : "No dry path by day"}
          </Text>
        </View>
        <Button word="Plan this walk" yellow onPress={onWalk} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.deep },
  head: { paddingHorizontal: 24, paddingBottom: 22 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.foam,
  },
  words: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    marginTop: 8,
    color: colors.onDeep,
  },
  band: { height: BAND, paddingLeft: 24, paddingTop: 14 },
  day: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 23, color: colors.foam },
  date: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.onDeep },
  end: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    color: colors.onDeep,
  },
  foot: { gap: 12, paddingTop: 14, paddingHorizontal: 24, backgroundColor: colors.night },
  sum: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 },
  sumDay: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, color: colors.foam },
});
