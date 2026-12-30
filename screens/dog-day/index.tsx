import { BricolageGrotesque_500Medium } from "@expo-google-fonts/bricolage-grotesque/500Medium";
import { BricolageGrotesque_700Bold } from "@expo-google-fonts/bricolage-grotesque/700Bold";
import { BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque/800ExtraBold";
import { useFonts } from "expo-font";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Dog } from "./dog";
import { colors, fonts, tight } from "./theme";

/** What the day holds. The headline is about the first one that isn't done. */
const JOBS = [
  {
    id: "walk",
    title: "Morning walk",
    note: "30 minutes, by the river",
    says: "Pip wants\na walk",
    tilt: 0,
  },
  {
    id: "dinner",
    title: "Dinner",
    note: "One and a half cups",
    says: "Pip wants\ndinner",
    tilt: -13,
  },
  {
    id: "brush",
    title: "Brush",
    note: "The short brush, both sides",
    says: "Pip needs\na brush",
    tilt: 9,
  },
];

export default function DogDay() {
  const [ready] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
  });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [done, setDone] = useState<string[]>([]);
  const next = JOBS.find((job) => !done.includes(job.id));
  // The headline grows with the phone, and stays small enough for short ones.
  const size = Math.min(width * 0.158, height * 0.083, 76);

  if (!ready) return <View style={styles.screen} />;

  const toggle = (id: string) =>
    setDone((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));

  return (
    <View style={styles.screen}>
      <View style={[styles.stage, { paddingTop: insets.top + 12 }]}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 0.96 }]}
        >
          {next?.says ?? "Pip is\nall set"}
        </Text>
        <Dog tilt={next?.tilt ?? 0} happy={!next} />
      </View>

      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        {JOBS.map((job, index) => {
          const checked = done.includes(job.id);
          return (
            <Pressable
              key={job.id}
              role="checkbox"
              aria-checked={checked}
              aria-label={`${job.title}, ${job.note}`}
              onPress={() => toggle(job.id)}
              style={({ pressed }) => [
                styles.job,
                index > 0 && styles.divided,
                pressed && { opacity: 0.6 },
              ]}
            >
              <View style={styles.words}>
                <Text style={[styles.jobTitle, checked && styles.jobDone]}>{job.title}</Text>
                <Text style={styles.note}>{job.note}</Text>
              </View>
              <View style={[styles.box, checked && styles.boxDone]}>
                {checked && <Check size={20} strokeWidth={3} color={colors.onDone} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  stage: { flex: 1, paddingHorizontal: 24, overflow: "hidden" },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -2, color: colors.ink },
  sheet: {
    paddingHorizontal: 24,
    paddingTop: 10,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
  },
  job: { flexDirection: "row", alignItems: "center", gap: 16, minHeight: 76, paddingVertical: 12 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  words: { flex: 1, gap: 2 },
  jobTitle: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  jobDone: { color: colors.muted, textDecorationLine: "line-through" },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  box: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.muted,
    borderRadius: 18,
  },
  boxDone: { borderColor: colors.done, backgroundColor: colors.done },
});
