import { ArrowLeft, Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Apply } from "./apply";
import { euros, type Job } from "./data";
import { Mark } from "./mark";
import { Main } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  job: Job;
  sent: boolean;
  onSend: () => void;
  onSent: () => void;
  onBack: () => void;
};

/** One job: pay and hours in a green block, a normal day by the clock, what they ask. */
export function JobPage({ job, sent, onSend, onSent, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [applying, setApplying] = useState(false);

  return (
    <View style={styles.page}>
      <ScrollView stickyHeaderIndices={[0]} contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
          <Pressable
            role="button"
            aria-label="Back"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={26} strokeWidth={2.2} color={colors.ink} />
          </Pressable>
        </View>
        <View style={styles.head}>
          <View style={styles.names}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.role}>
              {job.role}
            </Text>
            <Text style={styles.employer}>
              {job.employer}, {job.km} km away
            </Text>
          </View>
          <Mark name={job.mark} size={60} />
        </View>

        <View style={styles.block}>
          <Text maxFontSizeMultiplier={1.2} style={styles.pay}>
            {euros(job.pay)}
          </Text>
          <Text style={styles.blockLine}>an hour</Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.hours}>
            {job.from} to {job.to}
          </Text>
          <Text style={styles.blockLine}>{job.week}</Text>
        </View>

        <Text role="heading" style={styles.heading}>
          A normal day
        </Text>
        {job.day.map((part) => (
          <View key={part.time} style={styles.part}>
            <Text maxFontSizeMultiplier={1.2} style={styles.time}>
              {part.time}
            </Text>
            <Text style={styles.what}>{part.what}</Text>
          </View>
        ))}

        <Text role="heading" style={styles.heading}>
          What they ask
        </Text>
        {job.asks.map((ask) => (
          <View key={ask} style={styles.ask}>
            <Check size={20} strokeWidth={2.6} color={colors.ink} />
            <Text style={styles.what}>{ask}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {sent ? (
          <Main dark label="Sent. See where it stands" onPress={onSent} />
        ) : (
          <Main label="Apply" onPress={() => setApplying(true)} />
        )}
      </View>
      {applying && <Apply job={job} onSend={onSend} onClose={() => setApplying(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  top: { backgroundColor: colors.white },
  back: { width: 48, height: 48, marginLeft: 9, alignItems: "center", justifyContent: "center" },
  head: { flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 22 },
  names: { flex: 1 },
  role: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  employer: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  block: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 22,
    backgroundColor: colors.green,
  },
  pay: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 58,
    lineHeight: 66,
    letterSpacing: -3,
    color: colors.ink,
  },
  hours: {
    ...tight,
    marginTop: 16,
    fontFamily: fonts.bold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -1,
    color: colors.ink,
  },
  blockLine: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.ink },
  heading: {
    ...tight,
    paddingHorizontal: 20,
    marginTop: 32,
    marginBottom: 8,
    fontFamily: fonts.bold,
    fontSize: 22,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  part: { flexDirection: "row", paddingHorizontal: 20, paddingVertical: 9 },
  time: {
    ...tight,
    width: 70,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  what: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    color: colors.ink,
  },
  ask: { flexDirection: "row", gap: 12, paddingHorizontal: 20, paddingVertical: 8 },
  foot: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
