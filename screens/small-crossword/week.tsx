import { ArrowLeft } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Day, TODAY, week } from "./data";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const GAP = 3;
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven"];

type Props = { seconds: number; solved: boolean; onBack: () => void };

/** Your times as a pile of squares: one square is one minute, the top one is cut to the seconds. */
export function WeekPage({ seconds, solved, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();

  const days: Day[] = week.map((day, at) => (at === TODAY && solved ? { ...day, seconds } : day));
  const done = days.flatMap(({ name, seconds: time }) =>
    time === undefined ? [] : [{ name, time }],
  );
  const total = done.reduce((sum, { time }) => sum + time, 0);
  const quickest = done.reduce((best, one) => (one.time < best.time ? one : best));
  const most = Math.ceil(Math.max(seconds, ...done.map(({ time }) => time)) / 60);

  const room = height - insets.top - insets.bottom;
  const cell = Math.min((width - 32 - GAP * 6) / 7, (room - 360) / most, 76);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <IconButton icon={ArrowLeft} label="Back" color={colors.square} onPress={onBack} />
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <View>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.total, room < 620 && { fontSize: 64, lineHeight: 68 }]}
          >
            {clock(total)}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.about}>
            {`minutes for ${COUNT[done.length]} puzzles, ${clock(Math.round(total / done.length))} each. ${quickest.name} was the quickest.`}
          </Text>
        </View>
        <View style={styles.week}>
          {days.map((day, at) => (
            <Pile
              key={day.name}
              name={day.name}
              seconds={at === TODAY ? seconds : day.seconds}
              today={at === TODAY}
              solved={day.seconds !== undefined}
              size={cell}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          word={solved ? `Look at ${week[TODAY]?.name}` : `Finish ${week[TODAY]?.name}`}
          onPress={onBack}
        />
      </View>
    </View>
  );
}

type PileProps = { name: string; seconds?: number; today: boolean; solved: boolean; size: number };

function Pile({ name, seconds, today, solved, size }: PileProps) {
  const color = today ? colors.persimmon : colors.square;
  const minutes = Math.floor((seconds ?? 0) / 60);
  const rest = ((seconds ?? 0) % 60) / 60;
  const said =
    seconds === undefined
      ? `${name}, not out yet`
      : `${name}, ${clock(seconds)}${solved ? "" : " so far"}`;

  return (
    <View role="img" aria-label={said} style={styles.pile}>
      {seconds !== undefined && (
        <Text maxFontSizeMultiplier={1} style={[styles.time, today && { color }]}>
          {clock(seconds)}
        </Text>
      )}
      {rest > 0 && (
        <View
          style={[styles.square, { width: size, height: size * rest, backgroundColor: color }]}
        />
      )}
      {Array.from({ length: minutes }, (_, minute) => minute).map((minute) => (
        <View
          key={minute}
          style={[styles.square, { width: size, height: size, backgroundColor: color }]}
        />
      ))}
      {seconds === undefined && (
        <View style={[styles.square, styles.later, { width: size, height: size }]} />
      )}
      <Text maxFontSizeMultiplier={1} style={[styles.name, today && { color }]}>
        {name.slice(0, 2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ink },
  bar: { height: 48, paddingLeft: 4 },
  body: { flexGrow: 1, justifyContent: "space-between", gap: 24, paddingHorizontal: 16 },
  total: {
    ...tight,
    fontFamily: fonts.serif,
    fontSize: 84,
    lineHeight: 88,
    letterSpacing: -3,
    color: colors.square,
  },
  about: {
    ...tight,
    fontFamily: fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    color: colors.mist,
  },
  week: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  pile: { alignItems: "center", gap: GAP },
  square: { borderRadius: 2 },
  later: { borderWidth: 2, borderColor: colors.empty },
  time: {
    ...tight,
    paddingBottom: 3,
    fontFamily: fonts.strong,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.square,
  },
  name: { ...tight, paddingTop: 5, fontFamily: fonts.sans, fontSize: 16, color: colors.mist },
  foot: { paddingHorizontal: 16, paddingTop: 20 },
});
