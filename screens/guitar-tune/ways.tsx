import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { standardNote, TUNINGS, type Tuning } from "./data";
import { Button, Head, Note, spoken } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  tuning: Tuning;
  done: boolean;
  onTune: (tuning: Tuning) => void;
  onBack: () => void;
};

/** Four tunings as broad bands. The notes that differ from standard are the coloured ones. */
export function Ways({ tuning, done, onTune, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [pick, setPick] = useState(tuning);
  const same = pick.id === tuning.id;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <Head title="Tunings" onBack={onBack} />
      <ScrollView role="radiogroup" contentContainerStyle={styles.list}>
        {TUNINGS.map((one) => {
          const on = one.id === pick.id;
          return (
            <Pressable
              key={one.id}
              role="radio"
              aria-checked={on}
              aria-label={`${one.name}. ${one.notes.map(spoken).join(", ")}. ${one.about}`}
              onPress={() => setPick(one)}
              style={({ pressed }) => [
                styles.band,
                on && { backgroundColor: colors.bone },
                pressed && !on && { backgroundColor: colors.moss },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.name, on && { color: colors.onBright }]}
              >
                {one.name}
              </Text>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.about, on && { color: colors.onBright }]}
              >
                {one.about}
              </Text>
              <View style={styles.notes}>
                {one.notes.map((note, index) => {
                  const other = note !== standardNote(index);
                  return (
                    // biome-ignore lint/suspicious/noArrayIndexKey: a string is its place.
                    <View key={index} style={styles.note}>
                      <Note
                        note={note}
                        size={24}
                        color={
                          other
                            ? on
                              ? colors.rust
                              : colors.orange
                            : on
                              ? colors.onBright
                              : colors.bone
                        }
                      />
                    </View>
                  );
                })}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={same ? (done ? "Your guitar is in it" : "Go on tuning") : `Tune to ${pick.name}`}
          orange
          onPress={() => onTune(pick)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  list: { flexGrow: 1, paddingTop: 8 },
  band: {
    flexGrow: 1,
    flexShrink: 0,
    minHeight: 122,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderColor: colors.line,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 26, color: colors.bone },
  about: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  notes: { flexDirection: "row", paddingTop: 12 },
  note: { flex: 1 },
  foot: { paddingHorizontal: 20, paddingTop: 14 },
});
