import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLOSES, clock, DAYS, NOW, OPENS, PAUSES, SUBJECTS, TODAY, WEEK } from "./data";
import { LessonText } from "./lesson";
import { colors, fonts, tight } from "./theme";

const SLIDE = { stiffness: 170, damping: 23, mass: 1 };
/** Room at the left for the times. */
const GUTTER = 58;
const GAP = 3;

/** The day as one column. A minute is the same height everywhere, so a long lesson looks long. */
export function Today({ day }: { day: number }) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const lessons = WEEK[day] ?? [];
  const isToday = day === TODAY;
  const current = lessons.findIndex((one) => isToday && one.from <= NOW && NOW < one.to);
  const [openAt, setOpenAt] = useState(Math.max(current, 0));
  const [room, setRoom] = useState(540);

  const perMinute = Math.max((room - 12) / (CLOSES - OPENS), 1.42);
  const place = (from: number, to: number) => ({
    top: (from - OPENS) * perMinute,
    height: (to - from) * perMinute - GAP,
  });
  const open = lessons[openAt];
  const to = place(open?.from ?? OPENS, open?.to ?? OPENS);

  const top = useSharedValue(to.top);
  const height = useSharedValue(to.height);
  useEffect(() => {
    top.set(still ? to.top : withSpring(to.top, SLIDE));
    height.set(still ? to.height : withSpring(to.height, SLIDE));
  }, [to.top, to.height, still, top, height]);
  const panel = useAnimatedStyle(() => ({
    // A hair larger than the lesson, so nothing dark shows at its edge.
    height: height.get() + 2,
    transform: [{ translateY: top.get() - 1 }],
  }));

  const now = lessons[current];
  const first = lessons[0];
  const last = lessons[lessons.length - 1];
  const line = now
    ? `${SUBJECTS[now.subject].name} until ${clock(now.to)}`
    : `From ${clock(first?.from ?? OPENS)} to ${clock(last?.to ?? CLOSES)}`;

  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.day}>
          {DAYS[day]}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.line}>
          {line}
        </Text>
      </View>
      <ScrollView
        onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.column, { height: (CLOSES - OPENS) * perMinute + 12 }]}>
          {lessons.map((one) => (
            <View
              key={one.from}
              style={[
                styles.block,
                place(one.from, one.to),
                isToday && one.to <= NOW && { backgroundColor: colors.past },
              ]}
            />
          ))}
          <Animated.View style={[styles.block, styles.panel, panel]} />
          {PAUSES.map((pause) => (
            <View key={pause.name} style={[styles.pause, place(pause.from, pause.to)]}>
              <Text maxFontSizeMultiplier={1.2} style={styles.quiet}>
                {pause.name}
              </Text>
            </View>
          ))}
          {lessons.map((one, index) => (
            <View key={one.from} style={[styles.row, place(one.from, one.to)]}>
              <Text maxFontSizeMultiplier={1.1} style={styles.time}>
                {clock(one.from)}
              </Text>
              <LessonText
                lesson={one}
                left={index === current ? one.to - NOW : undefined}
                open={index === openAt}
                past={isToday && one.to <= NOW}
                onPress={() => setOpenAt(index)}
              />
            </View>
          ))}
          {isToday && (
            <View style={[styles.now, { top: (NOW - OPENS) * perMinute - 12 }]}>
              <Text maxFontSizeMultiplier={1.1} style={styles.nowText}>
                {clock(NOW)}
              </Text>
              <View style={styles.nowLine} />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { paddingHorizontal: 20, paddingBottom: 18 },
  day: {
    ...tight,
    fontFamily: fonts.head,
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  line: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  column: { marginHorizontal: 20 },
  block: {
    position: "absolute",
    top: 0,
    left: GUTTER,
    right: 0,
    borderRadius: 4,
    backgroundColor: colors.ink,
  },
  panel: { backgroundColor: colors.tangerine },
  row: { position: "absolute", left: 0, right: 0, flexDirection: "row" },
  time: {
    ...tight,
    width: GUTTER,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 20,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  pause: { position: "absolute", left: GUTTER + 16, justifyContent: "center" },
  quiet: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  now: {
    position: "absolute",
    left: 0,
    width: GUTTER,
    height: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  nowText: {
    ...tight,
    fontFamily: fonts.head,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  nowLine: { flex: 1, height: 3, backgroundColor: colors.ink },
});
