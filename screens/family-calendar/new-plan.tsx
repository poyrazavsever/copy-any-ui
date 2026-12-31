import { X } from "lucide-react-native";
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
import { Amount } from "./amount";
import { clock, colorsOf, type Draft, dayName, PEOPLE, REPEATS, WEEK } from "./data";
import { PersonButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { first: Draft; onSave: (draft: Draft) => void; onBack: () => void };

/** The top of the page is the plan as it will stand in the week, in the colour of its person. */
export function NewPlan({ first, onSave, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [draft, setDraft] = useState(first);
  const change = (part: Partial<Draft>) => setDraft({ ...draft, ...part });
  const look = colorsOf(draft.who);
  const long = draft.to - draft.from;
  const ready = draft.title.trim().length > 0;

  return (
    <View style={styles.page}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 18 }}
      >
        <View style={[styles.top, { paddingTop: insets.top + 4, backgroundColor: look.ground }]}>
          <Pressable
            role="button"
            aria-label="Close"
            onPress={onBack}
            style={({ pressed }) => [styles.close, pressed && { opacity: 0.5 }]}
          >
            <X size={28} strokeWidth={2.4} color={look.text} />
          </Pressable>
          <TextInput
            aria-label="What is planned"
            value={draft.title}
            onChangeText={(title) => change({ title })}
            placeholder="What is it?"
            placeholderTextColor={look.text}
            selectionColor={look.text}
            returnKeyType="done"
            maxLength={28}
            maxFontSizeMultiplier={1.1}
            style={[styles.input, { color: look.text }]}
          />
          <Text maxFontSizeMultiplier={1.2} style={[styles.sum, { color: look.text }]}>
            {`${dayName(draft.day)}, ${clock(draft.from)} to ${clock(draft.to)}`}
          </Text>
        </View>

        <View role="group" aria-label="Who" style={styles.group}>
          {PEOPLE.map((person) => {
            const on = draft.who.includes(person.id);
            const others = draft.who.filter((id) => id !== person.id);
            return (
              <PersonButton
                key={person.id}
                person={person}
                on={on}
                checked={on}
                // Somebody has to go, so the last one stays.
                onPress={() =>
                  change({
                    who: on ? (others.length ? others : draft.who) : [...draft.who, person.id],
                  })
                }
              />
            );
          })}
        </View>

        <View
          role="radiogroup"
          aria-label="Day"
          style={[styles.group, width < 350 ? styles.daysTight : styles.days]}
        >
          {WEEK.days.map(({ day, name }) => {
            const on = day === draft.day;
            return (
              <Pressable
                key={day}
                role="radio"
                aria-checked={on}
                aria-label={`${name} ${day}`}
                onPress={() => change({ day })}
                style={[styles.day, on && { backgroundColor: colors.ink }]}
              >
                <Text
                  maxFontSizeMultiplier={1.05}
                  style={[styles.number, on && { color: colors.onInk }]}
                >
                  {day}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.05}
                  style={[styles.letter, on && { color: colors.onInk }]}
                >
                  {name.charAt(0)}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Amount
          name="Starts"
          value={clock(draft.from)}
          words={["Start earlier", "Start later"]}
          less={draft.from > 6}
          more={draft.to < 23}
          onStep={(by) => change({ from: draft.from + by, to: draft.to + by })}
        />
        <Amount
          name="Lasts"
          value={long < 1 ? "30 min" : `${Math.floor(long)}${long % 1 ? "½" : ""} h`}
          words={["Shorter", "Longer"]}
          less={long > 0.5}
          more={long < 8 && draft.to < 23}
          onStep={(by) => change({ to: draft.to + by })}
        />

        <View role="radiogroup" aria-label="Repeat" style={[styles.group, styles.repeats]}>
          {REPEATS.map((repeat) => {
            const on = repeat === draft.repeat;
            return (
              <Pressable
                key={repeat}
                role="radio"
                aria-checked={on}
                onPress={() => change({ repeat })}
                style={[styles.repeat, on && { backgroundColor: colors.ink }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.repeatWord, on && { color: colors.onInk }]}
                >
                  {repeat}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Pressable
          role="button"
          aria-disabled={!ready}
          disabled={!ready}
          onPress={() => onSave({ ...draft, title: draft.title.trim() })}
          style={({ pressed }) => [
            styles.save,
            !ready && { backgroundColor: colors.muted },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.saveWord}>
            {ready ? `Add to ${dayName(draft.day)}` : "Give it a name first"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  top: { paddingHorizontal: 20, paddingBottom: 20 },
  close: { width: 48, height: 48, justifyContent: "center" },
  input: {
    ...tight,
    minHeight: 58,
    paddingVertical: 4,
    fontFamily: fonts.heavy,
    fontSize: 38,
    letterSpacing: -1.4,
  },
  sum: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24 },
  group: { flexDirection: "row", gap: 6, marginTop: 20, paddingHorizontal: 16 },
  days: { gap: 4, paddingHorizontal: 12 },
  daysTight: { gap: 0, paddingHorizontal: 4 },
  day: {
    flex: 1,
    minHeight: 66,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
    borderRadius: 8,
  },
  number: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  repeats: { flexWrap: "wrap" },
  repeat: {
    flexGrow: 1,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    backgroundColor: colors.sand,
    borderRadius: 8,
  },
  repeatWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  foot: { paddingTop: 10, paddingHorizontal: 16 },
  save: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: colors.ink,
    borderRadius: 8,
  },
  saveWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onInk },
});
