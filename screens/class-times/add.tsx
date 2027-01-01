import { Plus, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { DAYS, dueName, nextTimes, SUBJECT_IDS, SUBJECTS, type SubjectId, TODAY } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { onAdd: (subject: SubjectId, due: number) => void };

/** Two taps: the subject, then one of the days you really have it. */
export function Add({ onAdd }: Props) {
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState<SubjectId | null>(null);
  const close = () => {
    setOpen(false);
    setSubject(null);
  };

  if (!open)
    return (
      <View style={styles.foot}>
        <Pressable
          role="button"
          onPress={() => setOpen(true)}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
        >
          <Plus size={24} strokeWidth={3} color={colors.ink} />
          <Text maxFontSizeMultiplier={1.3} style={styles.word}>
            Add homework
          </Text>
        </Pressable>
      </View>
    );

  // Three to a row, whatever the phone.
  const cell = (width - 32 - 12) / 3;
  return (
    <View style={styles.panel}>
      <View style={styles.top}>
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.ask}>
          {subject ? `${SUBJECTS[subject].name}, for when?` : "Which subject?"}
        </Text>
        <Pressable role="button" aria-label="Close" onPress={close} style={styles.close}>
          <X size={24} strokeWidth={2.5} color={colors.chalk} />
        </Pressable>
      </View>
      <View style={styles.cells}>
        {!subject &&
          SUBJECT_IDS.map((id) => (
            <Cell key={id} word={SUBJECTS[id].name} width={cell} onPress={() => setSubject(id)} />
          ))}
        {subject &&
          nextTimes(subject).map((due) => (
            <Cell
              key={due}
              word={due === 7 ? `Next ${DAYS[TODAY]}` : dueName(due)}
              width={(width - 32 - 6) / 2}
              onPress={() => {
                onAdd(subject, due);
                close();
              }}
            />
          ))}
      </View>
    </View>
  );
}

function Cell({ word, width, onPress }: { word: string; width: number; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.cell,
        { width },
        pressed && { backgroundColor: colors.tangerine },
      ]}
    >
      <Text numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.cellWord}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  foot: { paddingHorizontal: 20, paddingVertical: 12 },
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 4,
    backgroundColor: colors.tangerine,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.ink },
  panel: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 16, backgroundColor: colors.ink },
  top: { flexDirection: "row", alignItems: "center", paddingBottom: 8 },
  ask: {
    ...tight,
    flex: 1,
    paddingLeft: 4,
    fontFamily: fonts.strong,
    fontSize: 20,
    color: colors.chalk,
  },
  close: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  cells: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  cell: {
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    backgroundColor: colors.chalk,
  },
  cellWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
});
