import { ArrowLeft, Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Angle } from "./angle";
import { GOAL, PHYSIO, type Week } from "./data";
import { Pill, Round } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  weeks: Week[];
  notes: string[];
  feel: number;
  onBend: (bend: number) => void;
  onNote: (note: string) => void;
  onBack: () => void;
};

/** The knee opens a little further every week. Tap a week to see it. */
export function Weeks({ weeks, notes, feel, onBend, onNote, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(weeks.length - 1);
  const [text, setText] = useState("");
  const last = at === weeks.length - 1;
  const bend = weeks[at]?.bend ?? 0;
  const more = bend - (weeks[at - 1]?.bend ?? bend);

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingBottom: Math.max(insets.bottom, 16) + 12,
      }}
    >
      <View style={styles.head}>
        <Round icon={ArrowLeft} label="Back" onPress={onBack} />
      </View>
      <View aria-live="polite" style={styles.read}>
        <View style={styles.top}>
          <Text role="heading" maxFontSizeMultiplier={1} style={styles.number}>
            {bend}°
          </Text>
          {last && (
            <>
              <Round
                icon={Minus}
                label="One degree less"
                off={bend <= 0}
                onPress={() => onBend(bend - 1)}
              />
              <Round
                icon={Plus}
                label="One degree more"
                off={bend >= 150}
                onPress={() => onBend(bend + 1)}
              />
            </>
          )}
        </View>
        <Text maxFontSizeMultiplier={1.25} style={styles.text}>
          {more > 0
            ? `${more} more than the week before`
            : more < 0
              ? "A little less than the week before, that happens"
              : at > 0
                ? "The same as the week before"
                : "The first time it was measured"}
        </Text>
      </View>

      <Angle bend={bend} goal={GOAL} wide={Math.min(width, height * 0.48)} />

      <View role="tablist" style={styles.weeks}>
        {weeks.map((week, index) => (
          <Pressable
            key={week.name}
            role="tab"
            aria-label={`${week.name}, ${week.bend} degrees`}
            aria-selected={index === at}
            onPress={() => setAt(index)}
            style={[styles.week, index === at && { backgroundColor: colors.white }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.weekBend}>
              {week.bend}°
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.weekName}>
              {week.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.side}>
        <Text maxFontSizeMultiplier={1.3} style={styles.text}>
          The dotted line is {GOAL}°, the bend {PHYSIO} is working towards with you. Every knee
          takes its own time.
        </Text>

        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          For {PHYSIO}
        </Text>
        <Text style={styles.note}>Today the knee feels like a {feel} out of 10.</Text>
        {notes.map((note) => (
          <Text key={note} style={styles.note}>
            {note}
          </Text>
        ))}
        <TextInput
          aria-label={`Write something for ${PHYSIO}`}
          value={text}
          onChangeText={setText}
          multiline
          placeholder="What do you want to ask?"
          placeholderTextColor={colors.muted}
          maxFontSizeMultiplier={1.3}
          style={styles.input}
        />
        <Pill
          look="coral"
          text="Add to the list"
          off={!text.trim()}
          onPress={() => {
            onNote(text.trim());
            setText("");
          }}
        />
        <Text style={styles.help}>
          Hot, very swollen or suddenly much worse? Do not wait for the next visit, call your
          doctor.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  side: { paddingHorizontal: 20 },
  head: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 20 },
  top: { flexDirection: "row", alignItems: "center", gap: 10 },
  read: { paddingHorizontal: 20, marginBottom: 14 },
  number: {
    ...tight,
    flex: 1,
    marginTop: 4,
    fontFamily: fonts.big,
    fontSize: 84,
    lineHeight: 96,
    color: colors.blue,
  },
  text: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.blue },
  weeks: { flexDirection: "row", gap: 4, paddingHorizontal: 14, marginTop: 14, marginBottom: 16 },
  week: { flex: 1, alignItems: "center", paddingVertical: 12, borderRadius: 28 },
  weekBend: { ...tight, fontFamily: fonts.big, fontSize: 21, lineHeight: 27, color: colors.blue },
  weekName: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  title: {
    ...tight,
    marginTop: 28,
    marginBottom: 8,
    fontFamily: fonts.big,
    fontSize: 24,
    color: colors.blue,
  },
  note: {
    ...tight,
    paddingVertical: 10,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.blue,
  },
  input: {
    ...tight,
    minHeight: 92,
    marginTop: 8,
    marginBottom: 12,
    padding: 20,
    borderRadius: 30,
    textAlignVertical: "top",
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    backgroundColor: colors.white,
    color: colors.blue,
  },
  help: {
    ...tight,
    marginTop: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
});
