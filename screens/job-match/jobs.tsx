import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, LinearTransition, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Application, euros, type Job, type Shift, STEPS } from "./data";
import { Filters } from "./filters";
import { Mark } from "./mark";
import { Tabs } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  jobs: Job[];
  sent: Application[];
  onOpen: (job: string) => void;
  onTab: (page: "jobs" | "sent") => void;
};

/** Jobs as large rows: what it pays and when it is come before anything else. */
export function Jobs({ jobs, sent, onOpen, onTab }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const [shift, setShift] = useState<Shift | null>(null);
  const [km, setKm] = useState<number | null>(null);
  const found = jobs.filter((job) => (!shift || job.shift === shift) && (!km || job.km <= km));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 14 }}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
          {found.length} {found.length === 1 ? "job" : "jobs"} near you
        </Text>
        <Filters shift={shift} km={km} onShift={setShift} onKm={setKm} />

        <View style={styles.list}>
          {found.map((job) => {
            const step = sent.find((one) => one.job === job.id)?.step;
            return (
              <Animated.View
                key={job.id}
                entering={still ? undefined : FadeIn.duration(200)}
                layout={still ? undefined : LinearTransition.duration(240)}
              >
                <Pressable
                  role="button"
                  onPress={() => onOpen(job.id)}
                  style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.fog }]}
                >
                  <View style={styles.words}>
                    <Text maxFontSizeMultiplier={1.3} style={styles.role}>
                      {job.role}
                    </Text>
                    <Text style={styles.pay}>
                      {euros(job.pay)}
                      <Text style={styles.line}>
                        {"  "}
                        {job.from} to {job.to}
                      </Text>
                    </Text>
                    <Text style={[styles.line, { color: colors.muted }]}>
                      {job.km} km, {job.employer}
                    </Text>
                  </View>
                  <View style={styles.side}>
                    <Mark name={job.mark} size={48} />
                    {step !== undefined && <Text style={styles.step}>{STEPS[step]}</Text>}
                  </View>
                </Pressable>
              </Animated.View>
            );
          })}
          {found.length === 0 && (
            <View style={styles.none}>
              <Text style={styles.line}>Nothing at these hours that close.</Text>
              <Pressable
                role="button"
                onPress={() => {
                  setShift(null);
                  setKm(null);
                }}
                style={styles.all}
              >
                <Text style={styles.pay}>Show all jobs</Text>
              </Pressable>
            </View>
          )}
        </View>
      </ScrollView>
      <Tabs page="jobs" sent={sent.length} onOpen={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.fog },
  title: {
    ...tight,
    paddingHorizontal: 20,
    marginBottom: 18,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  list: { flexGrow: 1, backgroundColor: colors.white },
  row: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  words: { flex: 1, gap: 5 },
  role: {
    ...tight,
    marginBottom: 3,
    fontFamily: fonts.bold,
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  pay: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 23, color: colors.ink },
  line: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.ink },
  side: { alignItems: "center", gap: 8 },
  step: { ...tight, fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  none: { padding: 20, gap: 6 },
  all: { minHeight: 48, justifyContent: "center" },
});
