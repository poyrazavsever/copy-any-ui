import { ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ageOn, daysBetween, plural, readDate, SAMPLE, weekBegins } from "./data";
import { Measure } from "./measure";
import { inRange, sizeIn } from "./sizes";
import { Strip } from "./strip";
import { colors, fonts, tight } from "./theme";

type Props = { week: number; onWeek: (week: number) => void; onCall: () => void };

/** How far along, and how long the baby is beside a thing everyone has held. */
export function WeekPage({ week, onWeek, onCall }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const age = ageOn(SAMPLE.today);
  const left = daysBetween(SAMPLE.today, SAMPLE.due);
  const now = week === inRange(age.weeks);
  const size = sizeIn(week);
  const tall = Math.max(Math.min(height * 0.5, width * 1.12), 230);
  const number = Math.min(width * 0.37, tall * 0.37);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[styles.inside, { paddingTop: insets.top + 20 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ height: tall }}>
        <Measure week={week} height={tall} />
        <Text
          role="heading"
          maxFontSizeMultiplier={1}
          aria-label={`Week ${now ? age.weeks : week}`}
          style={[
            styles.number,
            { fontSize: number, lineHeight: number * 0.94, marginLeft: number * -0.05 },
          ]}
        >
          {now ? age.weeks : week}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={styles.weeks}>
          {now ? `weeks and\n${plural(age.over, "day")}` : "weeks"}
        </Text>
        <View style={styles.fill} />
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.due, { fontSize: Math.min(width * 0.044, 17) }]}
        >
          {now
            ? dueLine(left)
            : `${week <= age.weeks ? "Began" : "Begins"}\n${readDate(weekBegins(week)).short}`}
        </Text>
      </View>

      <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.says}>
        About {size.label}, {size.way}.{"\n"}A {size.thing?.name} is {size.thing?.long} cm.
      </Text>

      <View style={styles.fill} />
      <View>
        <Strip
          week={week}
          now={age.weeks}
          label={`Week ${week}, about ${size.label}`}
          onWeek={onWeek}
        />
        <View style={styles.ends}>
          <Text style={styles.small}>Week 8</Text>
          {!now && (
            <Pressable
              role="button"
              onPress={() => onWeek(inRange(age.weeks))}
              style={({ pressed }) => [styles.home, pressed && { opacity: 0.5 }]}
            >
              <Text style={styles.link}>Back to today</Text>
            </Pressable>
          )}
          <Text style={styles.small}>Week 40</Text>
        </View>
      </View>

      <Pressable
        role="button"
        onPress={onCall}
        style={({ pressed }) => [styles.call, pressed && { opacity: 0.6 }]}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.callText}>
          When to call your midwife
        </Text>
        <ChevronRight size={22} strokeWidth={2} color={colors.plum} />
      </Pressable>
    </ScrollView>
  );
}

function dueLine(left: number) {
  const day = readDate(SAMPLE.due).short;
  if (left > 0) return `${plural(left, "day")} to go\nDue ${day}`;
  return left === 0 ? "Due today" : `${plural(-left, "day")} past\n${day}`;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.peach },
  inside: { flexGrow: 1, paddingHorizontal: 24 },
  fill: { flex: 1 },
  number: { ...tight, fontFamily: fonts.number, letterSpacing: -5, color: colors.plum },
  weeks: { ...tight, fontFamily: fonts.title, fontSize: 25, lineHeight: 30, color: colors.plum },
  due: { ...tight, fontFamily: fonts.bold, lineHeight: 23, color: colors.plum },
  says: {
    ...tight,
    marginTop: 20,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.plum,
  },
  ends: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 44,
    marginTop: -6,
  },
  small: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.plum },
  home: { minHeight: 44, justifyContent: "center", paddingHorizontal: 12 },
  link: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.plum,
    textDecorationLine: "underline",
  },
  call: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 60,
    borderTopWidth: 1,
    borderTopColor: colors.peachDeep,
  },
  callText: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.plum },
});
