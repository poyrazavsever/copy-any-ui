import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, type Job, type JobState, pieces } from "./data";
import { Hold } from "./hold";
import { Money } from "./money";
import { colors, fonts, tight } from "./theme";

type Props = { jobs: Job[]; onMark: (id: number, state: JobState) => void };

/** Three agreed jobs, a third of the page each. White is to do, red waits, green is paid. */
export function Jobs({ jobs, onMark }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
      <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
        Jobs
      </Text>
      {jobs.map((job) => (
        <Band key={job.id} job={job} onMark={(state) => onMark(job.id, state)} />
      ))}
    </ScrollView>
  );
}

function Band({ job, onMark }: { job: Job; onMark: (state: JobState) => void }) {
  const open = job.state === "open";
  const color = open ? colors.ink : colors.white;
  const note = {
    open: `pays ${euros(job.cents)}`,
    waiting: "Waiting for a grown-up to say yes",
    paid: `${euros(job.cents)} went into your purse`,
  }[job.state];

  return (
    <View
      style={[
        styles.band,
        job.state === "waiting" && { backgroundColor: colors.red },
        job.state === "paid" && { backgroundColor: colors.green },
      ]}
    >
      <View style={styles.top}>
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.15} style={[styles.name, { color }]}>
            {open ? job.name : job.done}
          </Text>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.2}
            style={[styles.note, { color: open ? colors.muted : color }]}
          >
            {note}
          </Text>
        </View>
        <View aria-hidden style={styles.coins}>
          {job.state === "paid" ? (
            <Check size={54} strokeWidth={4} color={colors.white} />
          ) : (
            pieces(job.cents, 0).map((one, index) => (
              <View key={one.id} style={index > 0 && styles.over}>
                <Money cents={one.cents} />
              </View>
            ))
          )}
        </View>
      </View>
      {open && (
        <Pressable
          role="button"
          aria-label={`${job.name}: I did it`}
          onPress={() => onMark("waiting")}
          style={({ pressed }) => [styles.done, pressed && { opacity: 0.8 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.doneText}>
            I did it
          </Text>
        </Pressable>
      )}
      {job.state === "waiting" && (
        <View style={styles.adult}>
          <Hold label={`Hold to say yes. ${job.done}`} onDone={() => onMark("paid")} />
          <Pressable role="button" onPress={() => onMark("open")} style={styles.no}>
            <Text maxFontSizeMultiplier={1.2} style={styles.noText}>
              Not yet
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, gap: 4 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    paddingBottom: 4,
    fontFamily: fonts.head,
    fontSize: 54,
    lineHeight: 62,
    letterSpacing: -1,
    color: colors.ink,
  },
  band: { flexGrow: 1, minHeight: 168, justifyContent: "space-between", gap: 12, padding: 20 },
  top: { flexDirection: "row", gap: 12 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.head, fontSize: 27, lineHeight: 32 },
  note: { ...tight, paddingTop: 4, fontFamily: fonts.body, fontSize: 17, lineHeight: 23 },
  coins: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start" },
  over: { marginLeft: -16 },
  done: {
    alignSelf: "flex-start",
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 28,
    borderRadius: 26,
    backgroundColor: colors.ink,
  },
  doneText: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
  adult: { flexDirection: "row", alignItems: "center", gap: 8 },
  no: { minHeight: 52, minWidth: 80, alignItems: "center", justifyContent: "center" },
  noText: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 17,
    color: colors.white,
    textDecorationLine: "underline",
  },
});
