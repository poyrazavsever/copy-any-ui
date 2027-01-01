import { ArrowLeft } from "lucide-react-native";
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
import { DAYS, keyOf, NEEDS, PIECES, type Place, partOf, pieceOf, WEEKS } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { sits: string[]; onPlay: (place: Place) => void; onBack: () => void };

const total = (minutes: (number | null)[]) =>
  minutes.reduce<number>((sum, one) => sum + (one ?? 0), 0);
const ALL = PIECES.flatMap((piece) =>
  piece.parts.map((_, index) => ({ piece: piece.id, part: index })),
);

/** Practice hangs down like the notes do: the longer the day, the longer the bar. */
export function Weeks({ sits, onPlay, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [week, setWeek] = useState(0);
  const minutes = WEEKS[week]?.minutes ?? [];
  const sum = total(minutes);
  const tall = Math.min(230, height * 0.25);
  const solved = sits.includes(keyOf(NEEDS.place));
  const open = ALL.find((place) => !sits.includes(keyOf(place)));
  const place = solved ? open : NEEDS.place;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable role="button" aria-label="Back" onPress={onBack} style={styles.back}>
          <ArrowLeft size={26} strokeWidth={2.2} color={colors.ivory} />
        </Pressable>
        <View role="radiogroup" aria-label="Week" style={styles.weeks}>
          {WEEKS.map(({ name }, index) => (
            <Pressable
              key={name}
              role="radio"
              aria-checked={index === week}
              onPress={() => setWeek(index)}
              style={[styles.week, index === week && { backgroundColor: colors.ivory }]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.weekName, index === week && { color: colors.ink }]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={[styles.days, { height: tall + 62 }]}>
          {DAYS.map((day, index) => (
            <DayBar
              key={day}
              day={day}
              minutes={minutes[index] ?? null}
              tall={tall}
              order={index}
            />
          ))}
        </View>
        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1} style={styles.sum}>
            {`${sum} minutes`}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.line}>
            {`${sits.length} of ${ALL.length} parts sit`}
          </Text>
        </View>
        {place && (
          <View style={styles.needs}>
            <Text
              role="heading"
              aria-level={2}
              maxFontSizeMultiplier={1.1}
              style={styles.needsName}
            >
              {partOf(place).name}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.why}>
              {solved ? `${pieceOf(place).name}, still to learn` : NEEDS.why}
            </Text>
          </View>
        )}
      </ScrollView>
      {place && (
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <Button word="Play it slowly" onPress={() => onPlay(place)} />
        </View>
      )}
    </View>
  );
}

type DayProps = { day: string; minutes: number | null; tall: number; order: number };

function DayBar({ day, minutes, tall, order }: DayProps) {
  const still = useReducedMotion();
  const to = ((minutes ?? 0) / 24) * tall;
  const long = useSharedValue(still ? to : 0);
  useEffect(() => {
    const drop = withTiming(to, { duration: 420, easing: Easing.out(Easing.cubic) });
    long.set(still ? to : withDelay(order * 45, drop));
  }, [to, order, still, long]);
  const style = useAnimatedStyle(() => ({ height: long.get() }));

  return (
    <View
      accessible
      role="img"
      aria-label={`${day}, ${minutes === null ? "still to come" : `${minutes} minutes`}`}
      style={styles.day}
    >
      <Text maxFontSizeMultiplier={1} style={styles.dayName}>
        {day}
      </Text>
      <Animated.View style={[styles.dayBar, style]} />
      <Text maxFontSizeMultiplier={1} style={styles.minutes}>
        {minutes === null ? "" : minutes}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  bar: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 8,
    paddingRight: 16,
  },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  weeks: { flexDirection: "row", borderRadius: 8, backgroundColor: colors.dusk },
  week: { minHeight: 46, justifyContent: "center", paddingHorizontal: 14, borderRadius: 8 },
  weekName: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.ivory },
  body: { flexGrow: 1, justifyContent: "space-between", gap: 14, paddingBottom: 12 },
  days: { flexDirection: "row", gap: 6, paddingHorizontal: 20, paddingTop: 10 },
  day: { flex: 1, alignItems: "center" },
  dayName: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    lineHeight: 26,
    color: colors.muted,
  },
  dayBar: { width: "100%", borderRadius: 6, backgroundColor: colors.left },
  minutes: { ...tight, fontFamily: fonts.big, fontSize: 21, lineHeight: 28, color: colors.ivory },
  words: { paddingHorizontal: 20 },
  sum: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 64,
    lineHeight: 68,
    letterSpacing: -1,
    color: colors.ivory,
  },
  line: { ...tight, fontFamily: fonts.strong, fontSize: 23, lineHeight: 30, color: colors.ivory },
  needs: {
    marginHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1.5,
    borderColor: colors.dusk,
  },
  needsName: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 32,
    lineHeight: 38,
    color: colors.right,
  },
  why: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 27, color: colors.ivory },
  foot: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 8 },
});
