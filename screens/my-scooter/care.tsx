import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dayText, JOBS, type JobId, nextTime, SCOOTER } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Wheel } from "./wheel";

type Props = { done: JobId[]; onToggle: (id: JobId) => void; onBack: () => void };

export function Care({ done, onToggle, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { front, rear, wanted } = SCOOTER.pressure;
  const pumped = done.includes("tyres");
  const tyres = JOBS.find((job) => job.id === "tyres");
  const wheel = Math.min(width * 0.69, 290);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        paddingTop: insets.top + 6,
        paddingHorizontal: 22,
        paddingBottom: Math.max(insets.bottom, 16) + 12,
      }}
    >
      <Back color={colors.ink} onPress={onBack} />
      <View style={styles.tyres}>
        <View style={{ position: "absolute", bottom: 0, right: -wheel * 0.3 }}>
          <Wheel size={wheel} soft={!pumped} />
        </View>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {pumped ? "Tyres\nare good" : "Pump\nthe tyres"}
        </Text>
        <View style={styles.bars}>
          <Bar side="Front" bar={pumped ? wanted : front} />
          <Bar side="Rear" bar={pumped ? wanted : rear} />
        </View>
      </View>
      <Text maxFontSizeMultiplier={1.5} aria-live="polite" style={styles.due}>
        {pumped ? "Both at" : "Both want"} {wanted.toFixed(1)} bar. {pumped ? "Next check" : "Due"}{" "}
        {tyres && dayText(nextTime(tyres, done))}.
      </Text>
      <Button
        text={pumped ? "Undo" : `Pumped to ${wanted.toFixed(1)} bar`}
        look={pumped ? "pale" : "cobalt"}
        onPress={() => onToggle("tyres")}
      />

      <View style={styles.list}>
        {JOBS.filter((job) => job.id !== "tyres").map((job, index) => {
          const on = done.includes(job.id);
          const next = dayText(nextTime(job, done));
          return (
            <Pressable
              key={job.id}
              role="checkbox"
              aria-checked={on}
              aria-label={`${job.name} checked today. Next ${next}. ${job.how}`}
              onPress={() => onToggle(job.id)}
              style={({ pressed }) => [
                styles.job,
                index > 0 && styles.divided,
                pressed && { opacity: 0.6 },
              ]}
            >
              <View style={styles.words}>
                <View style={styles.line}>
                  <Text style={styles.name}>{job.name}</Text>
                  <Text style={styles.date}>{next}</Text>
                </View>
                <Text style={styles.how}>{job.how}</Text>
              </View>
              <View style={[styles.box, on && styles.boxOn]}>
                {on && <Check size={19} strokeWidth={3.2} color={colors.white} />}
              </View>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.rules}>
        Speed limits, helmets and where you may ride differ from place to place. Check your local
        rules.
      </Text>
    </ScrollView>
  );
}

function Bar({ side, bar }: { side: string; bar: number }) {
  return (
    <View accessible aria-label={`${side} tyre ${bar.toFixed(1)} bar`}>
      <Text maxFontSizeMultiplier={1.2} style={styles.bar}>
        {bar.toFixed(1)}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.side}>
        {side}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  tyres: {
    minHeight: 300,
    justifyContent: "space-between",
    paddingBottom: 14,
    marginHorizontal: -22,
    paddingHorizontal: 22,
    borderBottomWidth: 3,
    borderBottomColor: colors.ink,
  },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 42,
    lineHeight: 45,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  bars: { gap: 14 },
  bar: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 50,
    lineHeight: 54,
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums"],
    color: colors.cobalt,
  },
  side: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 20, color: colors.muted },
  due: {
    ...tight,
    marginTop: 18,
    marginBottom: 16,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  list: { marginTop: 18 },
  job: { flexDirection: "row", alignItems: "center", gap: 18, paddingVertical: 16 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  words: { flex: 1, gap: 3 },
  line: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: 12 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  date: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, color: colors.cobalt },
  how: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  box: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.muted,
    borderRadius: 11,
  },
  boxOn: { borderColor: colors.cobalt, backgroundColor: colors.cobalt },
  rules: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
