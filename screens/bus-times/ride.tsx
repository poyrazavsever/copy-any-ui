import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, GAP, type Line, plural } from "./data";
import { Back, Button } from "./parts";
import { Road } from "./road";
import { StopList } from "./stop-list";
import { colors, fonts, tight } from "./theme";

type Props = {
  line: Line;
  /** The minute you got on. */
  from: number;
  /** Which of the stops is yours. */
  goal: number;
  passed: number;
  pace: number;
  onGoal: (goal: number) => void;
  onTicket: () => void;
  onDone: () => void;
  onBack: () => void;
};

export function Ride(props: Props) {
  const { line, from, goal, passed, pace, onGoal, onTicket, onDone, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [free, setFree] = useState(0);
  const driven = passed - from;
  const behind = Math.floor(driven / GAP);
  const togo = goal + 1 - behind;
  const here = togo <= 0;
  const next = line.stops[Math.min(behind, goal)] ?? line.goal;
  const wait = GAP - (driven % GAP);

  // The phone buzzes when two stops are left, so you can look out of the window until then.
  useEffect(() => {
    if (togo !== 2 || Platform.OS === "web") return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => undefined);
  }, [togo]);

  const title = Math.min(width * 0.152, height * 0.082, 66);
  const advice = here
    ? "This is your stop"
    : togo === 1
      ? "Yours is next, press the bell"
      : togo === 2
        ? "Two stops left, get ready"
        : `${plural(togo, "stop")} to ${line.stops[goal]}`;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.head, { paddingTop: insets.top + 4 }]}>
          <View style={styles.bar}>
            <Back color={colors.ink} onPress={onBack} />
            <Text maxFontSizeMultiplier={1.2} style={styles.line}>
              {line.number} to {line.goal}
            </Text>
          </View>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.next, { fontSize: title, lineHeight: title * 1.06 }]}
          >
            {next}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.when}>
            {here ? `${clock(passed)}, on time` : `Next stop, in ${wait} min`}
          </Text>
        </View>
        <View
          aria-live="polite"
          style={[styles.advice, togo <= 2 && { backgroundColor: colors.red }]}
        >
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.adviceWord, togo <= 2 && { color: colors.white }]}
          >
            {advice}
          </Text>
          {!here && (
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.adviceWord, togo <= 2 && { color: colors.white }]}
            >
              {clock(from + (goal + 1) * GAP)}
            </Text>
          )}
        </View>
        <StopList stops={line.stops} from={from} behind={behind} goal={goal} onGoal={onGoal} />
        <View
          style={styles.fill}
          onLayout={(event) => setFree(Math.round(event.nativeEvent.layout.height))}
        >
          <Road
            stops={line.stops}
            goal={goal}
            driven={driven}
            pace={here ? 0 : pace}
            height={Math.max(free, ROAD)}
          />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {here ? (
          <Button white word="Got off" onPress={onDone} />
        ) : (
          <Button white word="Show ticket" onPress={onTicket} />
        )}
      </View>
    </View>
  );
}

const ROAD = 160;
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.blue },
  head: { paddingHorizontal: 20, paddingBottom: 18, backgroundColor: colors.paper },
  bar: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  line: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.ink },
  next: { ...tight, fontFamily: fonts.huge, letterSpacing: -2, color: colors.ink },
  when: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 25,
    color: colors.muted,
  },
  advice: {
    minHeight: 48,
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "center",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: colors.line,
  },
  adviceWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  fill: { flex: 1, minHeight: ROAD },
  foot: { paddingTop: 14, paddingHorizontal: 20, backgroundColor: colors.blue },
});
