import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, type Draft, SHAPES, TIMES } from "./data";
import { Back, DayMark, Foot, Main, Pill } from "./parts";
import { colors, fonts, PILLS, tight } from "./theme";

type Props = { first: Draft; onAdd: (draft: Draft) => void; onBack: () => void };

/** Adds or removes one entry, and keeps at least one. */
const flip = <Item,>(list: Item[], item: Item) => {
  if (!list.includes(item)) return [...list, item];
  return list.length > 1 ? list.filter((one) => one !== item) : list;
};

export function Add({ first, onAdd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [draft, setDraft] = useState(first);
  const change = (part: Partial<Draft>) => setDraft({ ...draft, ...part });

  return (
    <KeyboardAvoidingView
      style={styles.page}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 4 }]}
      >
        <Back onPress={onBack} />
        <TextInput
          aria-label="Name of the medicine"
          value={draft.name}
          onChangeText={(name) => change({ name })}
          placeholder="Name on the pack"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          returnKeyType="done"
          maxFontSizeMultiplier={1.2}
          style={styles.name}
        />

        <Text role="heading" style={styles.heading}>
          Looks like
        </Text>
        <View role="radiogroup" aria-label="Looks like" style={styles.shapes}>
          {SHAPES.map((shape) => {
            const on = draft.shape === shape.id;
            return (
              <Pressable
                key={shape.id}
                role="radio"
                aria-checked={on}
                onPress={() => change({ shape: shape.id })}
                style={({ pressed }) => [styles.shape, on && styles.on, pressed && styles.pressed]}
              >
                <Pill shape={shape.id} color={draft.color} size={52} />
                <Text maxFontSizeMultiplier={1.2} style={styles.word}>
                  {shape.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View role="radiogroup" aria-label="Colour" style={styles.inks}>
          {PILLS.map((ink) => (
            <Pressable
              key={ink.name}
              role="radio"
              aria-label={ink.name}
              aria-checked={draft.color === ink.hex}
              onPress={() => change({ color: ink.hex })}
              style={[styles.ink, draft.color === ink.hex && { borderColor: colors.navy }]}
            >
              <View style={[styles.dot, { backgroundColor: ink.hex }]} />
            </Pressable>
          ))}
        </View>

        <Text role="heading" style={styles.heading}>
          Days
        </Text>
        {/* On narrow phones the row runs almost to the edges, so seven full-size buttons fit. */}
        <View style={[styles.days, width < 350 && { marginHorizontal: -16 }]}>
          {DAYS.map((name, day) => {
            const on = draft.days.includes(day);
            return (
              <Pressable
                key={name}
                role="checkbox"
                aria-label={name}
                aria-checked={on}
                onPress={() => change({ days: flip(draft.days, day) })}
                style={styles.day}
              >
                <View style={[styles.disc, on && { backgroundColor: colors.navy }]}>
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.letter, on && { color: colors.white }]}
                  >
                    {name[0]}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text role="heading" style={styles.heading}>
          Times
        </Text>
        <View style={styles.shapes}>
          {TIMES.map((time) => {
            const on = draft.times.includes(time.id);
            return (
              <Pressable
                key={time.id}
                role="checkbox"
                aria-checked={on}
                aria-label={`${time.name}, ${time.clock}`}
                onPress={() => change({ times: flip(draft.times, time.id) })}
                style={({ pressed }) => [
                  styles.time,
                  on && { backgroundColor: colors.navy },
                  pressed && styles.pressed,
                ]}
              >
                <DayMark time={time.id} size={26} color={on ? colors.white : colors.navy} />
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.word, on && { color: colors.white }]}
                >
                  {time.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Foot bottom={insets.bottom}>
        <Main
          label="Add to my days"
          off={!draft.name.trim()}
          onPress={() => onAdd({ ...draft, name: draft.name.trim() })}
        />
      </Foot>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 12 },
  name: {
    ...tight,
    minHeight: 60,
    paddingVertical: 4,
    paddingHorizontal: 0,
    fontFamily: fonts.bold,
    fontSize: 34,
    letterSpacing: -0.6,
    color: colors.navy,
    borderBottomWidth: 3,
    borderBottomColor: colors.navy,
  },
  heading: {
    ...tight,
    marginTop: 24,
    marginBottom: 10,
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.navy,
  },
  shapes: { flexDirection: "row", gap: 8 },
  shape: {
    flex: 1,
    minHeight: 112,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 3,
    borderColor: "transparent",
    borderRadius: 22,
  },
  on: { backgroundColor: colors.white, borderColor: colors.navy },
  pressed: { opacity: 0.7 },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.navy },
  inks: { flexDirection: "row", justifyContent: "center", gap: 14, marginTop: 14 },
  ink: { padding: 6, borderWidth: 3, borderColor: "transparent", borderRadius: 24 },
  dot: { width: 30, height: 30, borderRadius: 15 },
  days: { flexDirection: "row" },
  day: { flex: 1, minHeight: 46, alignItems: "center", justifyContent: "center" },
  disc: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 21,
  },
  letter: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.navy },
  time: {
    flex: 1,
    minHeight: 84,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: colors.white,
    borderRadius: 22,
  },
});
