import { CalendarDays } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Arc, type Kind } from "./arc";
import { bleeds, FIRST, type Log, longDate, shortDate, TODAY, USUAL } from "./data";
import { Button, Moods } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  logs: Record<number, Log>;
  day: number;
  onDay: (day: number) => void;
  onLog: (log: Log) => void;
  onOpen: (page: "log" | "months") => void;
};

/** Where you are in the cycle. Slide along the days to look back, or a little ahead. */
export function Today({ logs, day, onDay, onLog, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width - 36, height * (height < 620 ? 0.37 : 0.47), 400);
  const kinds = Array.from({ length: USUAL }, (_, index): Kind => {
    if (index + 1 > TODAY) return "ahead";
    return bleeds(logs[index + 1]) ? "bled" : "past";
  });
  const ahead = day > TODAY;
  const log = logs[day] ?? {};
  const left = USUAL + 1 - TODAY;

  return (
    <View style={styles.page}>
      <ScrollView bounces={false} contentContainerStyle={styles.scroll}>
        <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
          <View style={styles.head}>
            <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.date}>
              {longDate(FIRST, day)}
            </Text>
            <Pressable
              role="button"
              aria-label="Past cycles"
              onPress={() => onOpen("months")}
              style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
            >
              <CalendarDays size={25} strokeWidth={1.9} color={colors.plum} />
            </Pressable>
          </View>
          <Arc
            size={size}
            kinds={kinds}
            day={day}
            today={TODAY}
            label={`Day ${day}, ${longDate(FIRST, day)}`}
            onDay={onDay}
          >
            <Text
              maxFontSizeMultiplier={1}
              style={[styles.number, { fontSize: size * 0.44, lineHeight: size * 0.5 }]}
            >
              {day}
            </Text>
          </Arc>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.next}>
            {ahead
              ? `In ${day - TODAY} ${day - TODAY === 1 ? "day" : "days"}`
              : `Next period in about ${left} days`}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.guess}>
            {ahead
              ? `Next period around ${shortDate(FIRST, USUAL + 1)}`
              : "An estimate, from your last six cycles"}
          </Text>
        </View>

        <View style={styles.feel}>
          {ahead ? (
            <Text style={styles.later}>
              This day is still to come. Estimates here are not medical or contraceptive advice.
            </Text>
          ) : (
            <>
              <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.ask}>
                {day === TODAY ? "How is today?" : `How was day ${day}?`}
              </Text>
              <Moods mood={log.mood} onPick={(mood) => onLog({ ...log, mood })} />
            </>
          )}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        {ahead ? (
          <Button label="Back to today" onPress={() => onDay(TODAY)} />
        ) : (
          <Button label={`Write down day ${day}`} onPress={() => onOpen("log")} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1 },
  top: { alignItems: "center", paddingBottom: 24, backgroundColor: colors.blush },
  head: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 24,
    paddingRight: 12,
    marginBottom: 8,
  },
  date: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 20, color: colors.plum },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  number: { ...tight, fontFamily: fonts.number, color: colors.plum },
  next: {
    ...tight,
    paddingHorizontal: 20,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 21,
    lineHeight: 28,
    color: colors.plum,
  },
  guess: {
    ...tight,
    marginTop: 2,
    paddingHorizontal: 20,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: "#6B3F58",
  },
  feel: { flex: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 18, gap: 10 },
  ask: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.plum },
  later: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.muted },
  foot: { paddingHorizontal: 24, paddingTop: 8 },
});
