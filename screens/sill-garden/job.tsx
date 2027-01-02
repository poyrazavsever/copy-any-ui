import { Check } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "./button";
import { damp, type Job, PLANTS } from "./data";
import type { Mark } from "./index";
import { Potted, pottedHeight } from "./potted";
import { usePour } from "./pour";
import { colors, fonts, tight } from "./theme";

const UNIT = 32;
const nothing = () => {};

type Props = { job: Job; mark?: Mark; watered: string[]; onMark: (mark?: Mark) => void };

/** One job with its plant. Water that is not due yet can only be skipped, never given early. */
export function JobRow({ job, mark, watered, onMark }: Props) {
  const plant = PLANTS.find((one) => one.id === job.plant);
  const { level } = usePour(plant ? damp(plant, watered) : 1, nothing);
  const early = job.water && job.day > 0;

  return (
    <View style={styles.job}>
      <View style={styles.picture}>
        {plant && <Potted plant={plant} unit={UNIT} level={level} />}
      </View>
      <View style={styles.words}>
        <Text style={styles.title}>{job.title}</Text>
        <Text style={styles.note}>{job.note}</Text>
        {mark ? (
          <View style={styles.buttons}>
            <View style={styles.mark}>
              {mark === "done" && <Check size={20} strokeWidth={2.8} color={colors.ink} />}
              <Text aria-live="polite" style={styles.markWord}>
                {mark === "done" ? "Done" : "Skipped"}
              </Text>
            </View>
            <Button quiet word="Undo" label={`Undo: ${job.title}`} onPress={() => onMark()} />
          </View>
        ) : (
          <View style={styles.buttons}>
            {!early && (
              <Button word="Done" label={`Done: ${job.title}`} onPress={() => onMark("done")} />
            )}
            <Button
              quiet
              word="Skip"
              label={`Skip: ${job.title}`}
              onPress={() => onMark("skipped")}
            />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  job: { flexDirection: "row", alignItems: "flex-end", gap: 14, paddingBottom: 18 },
  picture: { width: 92, height: pottedHeight(UNIT), alignItems: "center" },
  words: { flex: 1 },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: "#465A50" },
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  mark: { flexDirection: "row", alignItems: "center", gap: 6, paddingRight: 8 },
  markWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
});
