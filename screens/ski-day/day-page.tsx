import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, DAY, DESCENTS, dropOf, kmOf, LAST, metres, runsOf } from "./data";
import { DayLine } from "./day-line";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

const ALL = DESCENTS.map((one) => runsOf(one.runs));
const DROP = ALL.flat().reduce((sum, run) => sum + dropOf(run), 0);
const LONGEST = ALL.reduce(
  (best, runs, index) => (kmOf(runs) > kmOf(ALL[best] ?? []) ? index : best),
  0,
);

export function DayPage({ onWay, onBack }: { onWay: () => void; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [picked, setPicked] = useState(LONGEST);
  const title = Math.min(width * 0.272, height * 0.17, 118);

  const runs = ALL[picked] ?? [];
  const part = DESCENTS[picked];
  const took = part ? (DAY[part.to]?.at ?? 0) - (DAY[part.from]?.at ?? 0) : 0;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 20 }}>
          <Back color={colors.deep} onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.02 }]}
          >
            {metres(DROP)} m
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.sub}>
            down today, on {ALL.flat().length} runs and {kmOf(ALL.flat()).toFixed(1)} km
          </Text>
        </View>
        <View style={styles.chart}>
          <DayLine
            width={width}
            height={Math.max(170, height * 0.27)}
            picked={picked}
            onPick={setPicked}
          />
        </View>
        <View aria-live="polite" style={styles.run}>
          <Text maxFontSizeMultiplier={1.15} style={styles.names}>
            {runs.map((run) => run.name).join(", ")}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.facts}>
            {picked === LONGEST ? "Your longest: " : ""}
            {kmOf(runs).toFixed(1)} km in {took} min
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.last}>
          <Text maxFontSizeMultiplier={1.05} style={styles.lastTime}>
            {clock(LAST.clock)}
          </Text>
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.15} style={styles.lastWord}>
              {LAST.lift}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.leave}>
              Leave the hut by {clock(LAST.leave)}
            </Text>
          </View>
        </View>
        <Button word="Way to the hut" onPress={onWay} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.snow },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -3, color: colors.deep },
  sub: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 27, color: colors.deep },
  chart: { flexGrow: 1, justifyContent: "flex-end", marginTop: 10 },
  run: { paddingHorizontal: 20, paddingVertical: 14 },
  names: { ...tight, fontFamily: fonts.heavy, fontSize: 28, lineHeight: 33, color: colors.deep },
  facts: { ...tight, fontFamily: fonts.body, fontSize: 20, lineHeight: 26, color: colors.muted },
  foot: { gap: 16, paddingTop: 14, paddingHorizontal: 20, backgroundColor: colors.pink },
  last: { flexDirection: "row", alignItems: "center", gap: 16 },
  words: { flex: 1 },
  lastTime: { ...tight, fontFamily: fonts.heavy, fontSize: 52, lineHeight: 56, color: colors.deep },
  lastWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 20,
    lineHeight: 25,
    color: colors.deep,
  },
  leave: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 25, color: colors.deep },
});
