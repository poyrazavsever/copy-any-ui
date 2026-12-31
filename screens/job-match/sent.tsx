import { Check, ChevronDown, ChevronUp } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Application, Job } from "./data";
import { Tabs } from "./parts";
import { Steps } from "./steps";
import { colors, fonts, tight } from "./theme";

type Props = {
  jobs: Job[];
  sent: Application[];
  coming: boolean;
  onComing: () => void;
  onOpen: (job: string) => void;
  onWithdraw: (job: string) => void;
  onTab: (page: "jobs" | "sent") => void;
};

/** Where your applications stand. The one that wants to meet you stands on top. */
export function Sent({ jobs, sent, coming, onComing, onOpen, onWithdraw, onTab }: Props) {
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<string | null>(null);
  const next = sent.find((one) => one.meet);
  const nextJob = jobs.find((job) => job.id === next?.job);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        {next?.meet && nextJob ? (
          <View style={[styles.meet, { paddingTop: insets.top + 16 }]}>
            <Text style={styles.meetWho}>{nextJob.employer} would like to meet you</Text>
            <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.when}>
              {next.meet.day}
              {"\n"}
              <Text style={{ color: colors.green }}>{next.meet.time}</Text>
            </Text>
            <Text style={styles.meetText}>{next.meet.where}</Text>
            <Pressable
              role="checkbox"
              aria-checked={coming}
              onPress={onComing}
              style={({ pressed }) => [
                styles.coming,
                coming && { backgroundColor: colors.green },
                pressed && { opacity: 0.8 },
              ]}
            >
              {coming && <Check size={20} strokeWidth={3} color={colors.ink} />}
              <Text maxFontSizeMultiplier={1.3} style={styles.comingWord}>
                {coming ? "You said yes" : "I will be there"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <Text role="heading" style={[styles.title, { paddingTop: insets.top + 16 }]}>
            {sent.length ? "Your applications" : "Nothing sent yet"}
          </Text>
        )}

        {sent.map((one) => {
          const job = jobs.find((other) => other.id === one.job);
          if (!job) return null;
          const wide = open === one.job;
          const Arrow = wide ? ChevronUp : ChevronDown;
          return (
            <View key={one.job} style={styles.row}>
              <Pressable
                role="button"
                aria-expanded={wide}
                aria-label={`${job.role}, ${job.employer}. ${one.note}`}
                onPress={() => setOpen(wide ? null : one.job)}
                style={styles.press}
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.role}>
                  {job.role}
                </Text>
                <View style={styles.side}>
                  <Text style={styles.note}>{one.note}</Text>
                  <Arrow size={18} strokeWidth={2.2} color={colors.muted} />
                </View>
              </Pressable>
              <Steps step={one.step} fresh={one.fresh} />
              {wide && (
                <View style={styles.choices}>
                  <Choice label="See the job" onPress={() => onOpen(one.job)} />
                  <Choice label="Withdraw" onPress={() => onWithdraw(one.job)} />
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
      <Tabs page="sent" sent={sent.length} onOpen={onTab} />
    </View>
  );
}

function Choice({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.choice, pressed && { opacity: 0.5 }]}
    >
      <Text style={styles.choiceWord}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.fog },
  meet: { paddingHorizontal: 20, paddingBottom: 22, backgroundColor: colors.ink },
  meetWho: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.white },
  when: {
    ...tight,
    marginTop: 12,
    fontFamily: fonts.bold,
    fontSize: 50,
    lineHeight: 56,
    letterSpacing: -2.4,
    color: colors.white,
  },
  meetText: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.white,
  },
  coming: {
    minHeight: 54,
    marginTop: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 4,
    backgroundColor: colors.white,
  },
  comingWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  title: {
    ...tight,
    paddingHorizontal: 20,
    paddingBottom: 14,
    fontFamily: fonts.bold,
    fontSize: 32,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  row: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.white,
  },
  press: {
    minHeight: 48,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 10,
    marginBottom: 6,
  },
  role: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 21,
    lineHeight: 28,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  side: { flexDirection: "row", alignItems: "center", gap: 4 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 21, color: colors.muted },
  choices: { flexDirection: "row", gap: 24, marginTop: 10, marginBottom: -8 },
  choice: { minHeight: 46, justifyContent: "center" },
  choiceWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 15,
    textDecorationLine: "underline",
    color: colors.ink,
  },
});
