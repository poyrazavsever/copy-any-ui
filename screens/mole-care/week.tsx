import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, PAST, TASKS, TODAY } from "./data";
import type { Page } from "./index";
import { QuietMole, TALL } from "./mole";
import { Tabs } from "./parts";
import { colors, fonts, tight } from "./theme";

/** Seven columns. The mole waits on the days that are still to come. */
export function Week({ done, onOpen }: { done: string[]; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const short = height < 640;
  const [picked, setPicked] = useState(TODAY);
  const counts = DAYS.map((_, index) => (index === TODAY ? done.length : (PAST[index] ?? 0)));
  const all = counts.reduce((sum, count) => sum + count, 0);

  const chart = height * (short ? 0.31 : 0.35);
  // Narrow phones get wider columns, so each stays easy to tap.
  const side = width < 360 ? 5 : 21;
  const column = (width - side * 2) / 7;
  const mole = Math.min(column * 2.7, (chart * 0.8) / TALL);

  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[
        styles.page,
        { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 12) + 4 },
      ]}
    >
      <Tabs page="week" onOpen={onOpen} />
      <View style={[styles.side, { paddingTop: short ? 12 : 24 }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, short && { fontSize: 32, lineHeight: 36 }]}
        >
          {all} good things this week
        </Text>
        <Text aria-live="polite" style={styles.picked}>
          {picked === TODAY ? "Today" : DAYS[picked]}: {counts[picked]} of {TASKS.length}
        </Text>
      </View>

      <View style={[styles.chart, { height: chart, marginHorizontal: side }]}>
        {DAYS.map((day, index) => (
          <Column
            key={day}
            day={day}
            count={counts[index] ?? 0}
            index={index}
            on={index === picked}
            high={chart - 40}
            onPress={() => setPicked(index)}
          />
        ))}
        <View style={[styles.mole, { width: column * 3, bottom: 40 + STUB - 4 }]}>
          <QuietMole width={mole} />
        </View>
      </View>

      <View style={styles.totals}>
        {TASKS.map(({ id, short: name, before, Icon }) => (
          <View key={id} style={styles.total}>
            <Icon size={24} strokeWidth={2.1} color={colors.ink} />
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.times}>{before + Number(done.includes(id))}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const STUB = 12;

function Column({
  day,
  count,
  index,
  on,
  high,
  onPress,
}: {
  day: string;
  count: number;
  index: number;
  on: boolean;
  high: number;
  onPress: () => void;
}) {
  const still = useReducedMotion();
  const later = index > TODAY;
  const to = later ? STUB : Math.max(STUB, (high * count) / TASKS.length);
  const tall = useSharedValue(still ? to : STUB);
  useEffect(() => {
    const ease = { duration: 520, easing: Easing.out(Easing.cubic) };
    tall.set(still ? to : withDelay(120 + index * 50, withTiming(to, ease)));
  }, [still, to, index, tall]);
  const grow = useAnimatedStyle(() => ({ height: tall.get() }));

  return (
    <Pressable
      role="button"
      aria-label={later ? `${day}, still to come` : `${day}, ${count} of ${TASKS.length} done`}
      aria-pressed={on}
      disabled={later}
      onPress={onPress}
      style={styles.column}
    >
      <Animated.View
        style={[
          styles.fillBar,
          { backgroundColor: later ? colors.mist : on ? colors.rust : colors.lilacDeep },
          grow,
        ]}
      />
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.letter, on && { fontFamily: fonts.bold, color: colors.rust }]}
      >
        {day.slice(0, 1)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.white },
  page: { flexGrow: 1 },
  side: { paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 42,
    lineHeight: 46,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  picked: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 25,
    color: colors.rust,
  },
  chart: { flexDirection: "row", marginTop: 14 },
  column: { flex: 1, justifyContent: "flex-end", paddingHorizontal: 3 },
  fillBar: { borderRadius: 16 },
  letter: {
    ...tight,
    height: 40,
    paddingTop: 10,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  mole: { position: "absolute", right: 0, alignItems: "center", pointerEvents: "none" },
  totals: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 24, paddingTop: 12 },
  total: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 54,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  times: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
