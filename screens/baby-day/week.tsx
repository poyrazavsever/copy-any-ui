import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAY, type Day, endOf, long, many, sums } from "./data";
import { Tabs } from "./parts";
import { day, fonts, things, tight } from "./theme";

type Props = {
  days: Day[];
  now: number;
  onOpen: (page: "now" | "day" | "week") => void;
};

const HOURS = [6, 12, 18];

/** Seven bands side by side. Tap or drag to one, or step with the arrows, to read it. */
export function Week({ days, now, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(days.length - 1);
  const [wide, setWide] = useState(width - 60);
  const picked = days[at] ?? days[0];
  const total = sums(picked.entries, now);
  const tall = Math.max(height - insets.top - insets.bottom - 246, 300);
  const step = (by: number) => setAt(Math.min(Math.max(at + by, 0), days.length - 1));

  const pick = (x: number) =>
    setAt(Math.min(Math.max(Math.floor((x / wide) * days.length), 0), days.length - 1));
  // Up and down still scrolls the page.
  const drag = usePanGesture({
    activeOffsetX: [-8, 8],
    failOffsetY: [-14, 14],
    runOnJS: true,
    onUpdate: (event) => pick(event.x),
  });
  const tap = useTapGesture({ runOnJS: true, onActivate: (event) => pick(event.x) });
  const slide = useCompetingGestures(drag, tap);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 12 }]}>
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {picked.name}
          </Text>
          <Arrow way={-1} off={at === 0} onPress={() => step(-1)} />
          <Arrow way={1} off={at === days.length - 1} onPress={() => step(1)} />
        </View>
        <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.slept}>
          {long(total.slept)} asleep
        </Text>
        <Text style={styles.fed}>{many(total.feeds, "feed", "feeds")}</Text>

        <View style={styles.chart}>
          <View style={{ width: 26, height: tall }}>
            {HOURS.map((hour) => (
              <Text
                key={hour}
                maxFontSizeMultiplier={1}
                style={[styles.hour, { top: (hour / 24) * tall - 10 }]}
              >
                {(hour + 6) % 24}
              </Text>
            ))}
          </View>
          <GestureDetector gesture={slide}>
            <View
              role="slider"
              aria-valuenow={at}
              aria-valuetext={picked.name}
              aria-label="Day"
              accessibilityValue={{ min: 0, max: days.length - 1, now: at, text: picked.name }}
              accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
              onAccessibilityAction={(event) =>
                step(event.nativeEvent.actionName === "increment" ? 1 : -1)
              }
              onLayout={(event) => setWide(event.nativeEvent.layout.width)}
              style={styles.bands}
            >
              {days.map((one, index) => (
                <View key={one.name} style={styles.cell}>
                  <View style={[styles.band, { height: tall }]}>
                    {one.entries.map((entry) => {
                      const color = things[entry.kind][index === at ? "strong" : "light"];
                      const size = ((endOf(entry, now) - entry.at) / DAY) * tall;
                      if (entry.kind === "nappy") return null;
                      return (
                        <View
                          key={entry.id}
                          style={[
                            entry.kind === "sleep" ? styles.sleep : styles.feed,
                            {
                              top: (entry.at / DAY) * tall,
                              height: Math.max(size, 4),
                              backgroundColor: color,
                            },
                          ]}
                        />
                      );
                    })}
                  </View>
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.letter, index === at && styles.letterOn]}
                  >
                    {one.short}
                  </Text>
                </View>
              ))}
            </View>
          </GestureDetector>
        </View>
      </ScrollView>
      <Tabs page="week" onOpen={onOpen} />
    </View>
  );
}

function Arrow({ way, off, onPress }: { way: -1 | 1; off: boolean; onPress: () => void }) {
  const Icon = way < 0 ? ChevronLeft : ChevronRight;
  return (
    <Pressable
      role="button"
      aria-label={way < 0 ? "Day before" : "Day after"}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, (pressed || off) && { opacity: 0.35 }]}
    >
      <Icon size={28} strokeWidth={2.4} color={day.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: day.ground },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  head: { flexDirection: "row", alignItems: "center", marginRight: -10 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 40,
    lineHeight: 48,
    color: day.ink,
  },
  arrow: { width: 46, height: 48, alignItems: "center", justifyContent: "center" },
  slept: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 32,
    color: things.sleep.strong,
  },
  fed: {
    ...tight,
    marginBottom: 20,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 26,
    color: "#B54B18",
  },
  chart: { flexDirection: "row" },
  hour: {
    ...tight,
    position: "absolute",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: day.quiet,
  },
  bands: { flex: 1, flexDirection: "row" },
  cell: { flex: 1, alignItems: "center", gap: 8 },
  band: {
    alignSelf: "stretch",
    marginHorizontal: 3,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: day.band,
  },
  sleep: { position: "absolute", left: 0, right: 0, borderRadius: 3 },
  feed: { position: "absolute", right: 0, width: "36%" },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: day.quiet },
  letterOn: { fontFamily: fonts.bold, color: day.ink },
});
