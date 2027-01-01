import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Beach } from "./beach";
import { clock, DATES, DAY, DAYS, levelAt, OPENINGS, PLACE, TIDES } from "./data";
import { Hours } from "./hours";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const MORNING = PLACE.today * DAY;
const NOW = MORNING + PLACE.now;

export function NowPage({ onWeek, onWalk }: { onWeek: () => void; onWalk: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(NOW);
  const minute = useSharedValue(NOW);
  const title = Math.min(width * 0.125, height * 0.075, 54);

  const level = levelAt(at, TIDES);
  const rising = levelAt(at + 1, TIDES) > level;
  const open = OPENINGS.find(({ from, to }) => at >= from && at <= to);
  const next = OPENINGS.find(({ from }) => from > at);
  const first = open ? "Path open" : "Under water";
  const until = `until ${clock(open ? open.to : (next?.from ?? at))}`;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}
      bounces={false}
      style={styles.page}
    >
      <View style={styles.top}>
        <View>
          <Text maxFontSizeMultiplier={1.15} style={styles.place}>
            {PLACE.island}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.date}>
            {DAYS[PLACE.today]} {DATES[PLACE.today]}
          </Text>
        </View>
        <IconButton label="The week" icon={CalendarDays} color={colors.ink} onPress={onWeek} />
      </View>
      <View aria-live="polite" style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.16 }]}
        >
          {first}
          {"\n"}
          {until}
        </Text>
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.1} style={styles.level}>
            Sea {level.toFixed(1)} m, {rising ? "rising" : "falling"}
          </Text>
          {at !== NOW && (
            <Pressable
              role="button"
              onPress={() => setAt(NOW)}
              style={({ pressed }) => [styles.now, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={styles.nowWord}>
                Back to now
              </Text>
            </Pressable>
          )}
        </View>
      </View>
      <View style={styles.picture}>
        <Hours
          width={width}
          from={MORNING}
          at={at}
          minute={minute}
          says={`${first} ${until}`}
          onAt={setAt}
        >
          <Beach
            width={width}
            height={height < 640 ? 196 : height * 0.44}
            minute={minute}
            at={at}
          />
        </Hours>
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Button word="Plan a walk" onPress={onWalk} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.air },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  place: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 21, color: colors.ink },
  date: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  head: { paddingTop: 16, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -2, color: colors.ink },
  row: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  level: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  now: { minHeight: 44, justifyContent: "center" },
  nowWord: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 16,
    color: colors.deep,
    textDecorationLine: "underline",
  },
  picture: { flexGrow: 1, justifyContent: "flex-end" },
  foot: { paddingTop: 10, paddingHorizontal: 24, backgroundColor: colors.sand },
});
