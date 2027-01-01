import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Path } from "react-native-svg";
import { Badge } from "./badge";
import { clock, dropOf, GRADE, LIFTS, metres, NOW, RUNS, type Run, SPOTS } from "./data";
import { Mountain, onPhone } from "./mountain";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { liftLine, runLine } from "./way";

const LINES = RUNS.map((run) => ({ run, line: runLine(run) }));
const WIRES = LIFTS.map((lift) => {
  const [from, to] = [SPOTS[lift.from], SPOTS[lift.to]];
  return {
    lift,
    line: liftLine(lift),
    x: from.x + (to.x - from.x) * lift.sign,
    y: from.y + (to.y - from.y) * lift.sign,
  };
});
const OPEN = RUNS.filter((run) => !run.closed).length;

type Props = {
  run: Run;
  onRun: (number: number) => void;
  onWay: () => void;
  onDay: () => void;
};

export function MountainPage({ run, onRun, onWay, onDay }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.143, height * 0.1, 64);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.head, { paddingTop: insets.top + 6 }]}>
          <View style={styles.words}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.05}
              style={[styles.title, { fontSize: title, lineHeight: title * 1.04 }]}
            >
              {OPEN} of {RUNS.length} open
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.sub}>
              {NOW.mountain} at {clock(NOW.clock)}, {NOW.cold} below zero
            </Text>
          </View>
          <Pressable
            role="button"
            onPress={onDay}
            style={({ pressed }) => [styles.day, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.dayWord}>
              My day
            </Text>
          </Pressable>
        </View>
        <Mountain
          width={width}
          sky={colors.sky}
          far={colors.far}
          over={
            <View style={StyleSheet.absoluteFill}>
              <Waits width={width} />
              <View role="radiogroup" aria-label="Runs" style={StyleSheet.absoluteFill}>
                {LINES.map(({ run: one, line }) => (
                  <Badge
                    key={one.number}
                    run={one}
                    picked={one.number === run.number}
                    place={onPhone(line.middle[0], line.middle[1], width)}
                    onPress={() => onRun(one.number)}
                  />
                ))}
              </View>
            </View>
          }
        >
          {WIRES.map(({ lift, line }) => (
            <Path key={lift.name} d={line.d} stroke={colors.deep} strokeWidth={1.6} fill="none" />
          ))}
          {LINES.map(({ run: one, line }) => (
            <Path
              key={one.number}
              d={line.d}
              stroke={GRADE[one.grade]}
              strokeWidth={one.number === run.number ? 9 : 5}
              strokeOpacity={one.closed ? 0.45 : 1}
              strokeDasharray={one.closed ? "3 11" : undefined}
              strokeLinecap="round"
              fill="none"
            />
          ))}
        </Mountain>
        <View style={{ flex: 1, backgroundColor: colors.snow }} />
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View aria-live="polite" style={styles.run}>
          <View style={styles.words}>
            <Text maxFontSizeMultiplier={1.1} style={styles.name}>
              {run.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.facts}>
              {run.km} km, {metres(dropOf(run))} m down
            </Text>
          </View>
          <View
            style={[styles.state, { backgroundColor: run.closed ? colors.line : GRADE[run.grade] }]}
          >
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.stateWord, run.closed ? { color: colors.deep } : undefined]}
            >
              {run.closed ?? `Open, ${run.grade}`}
            </Text>
          </View>
        </View>
        <Button word="Way to the hut" onPress={onWay} />
      </View>
    </View>
  );
}

/** How many minutes you wait at each lift, hung on its wire. */
function Waits({ width }: { width: number }) {
  return WIRES.map(({ lift, x, y }) => (
    <View
      key={lift.name}
      role="img"
      aria-label={`${lift.name}, ${lift.wait} minutes to wait`}
      pointerEvents="none"
      style={[styles.wait, onPhone(x, y, width)]}
    >
      <Text maxFontSizeMultiplier={1} style={styles.waitWord}>
        {lift.wait} min
      </Text>
    </View>
  ));
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  head: { flexDirection: "row", alignItems: "flex-start", paddingHorizontal: 20 },
  words: { flex: 1 },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -1, color: colors.deep },
  sub: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 25, color: colors.deep },
  day: {
    minHeight: 46,
    justifyContent: "center",
    marginTop: 12,
    paddingHorizontal: 18,
    backgroundColor: colors.snow,
    borderRadius: 23,
  },
  dayWord: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.deep },
  wait: {
    position: "absolute",
    width: 50,
    height: 24,
    marginLeft: -25,
    marginTop: -12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.deep,
    borderRadius: 12,
  },
  waitWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.snow },
  foot: { paddingTop: 12, paddingHorizontal: 20, backgroundColor: colors.snow },
  run: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 },
  name: { ...tight, fontFamily: fonts.heavy, fontSize: 34, lineHeight: 38, color: colors.deep },
  facts: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 24, color: colors.muted },
  state: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  stateWord: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.snow },
});
