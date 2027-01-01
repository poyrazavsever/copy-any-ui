import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MOODS, type Mood } from "./data";
import { MoodMark } from "./marks";
import { colors, fonts, tight } from "./theme";

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} strokeWidth={1.9} color={colors.plum} />
    </Pressable>
  );
}

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.plumDeep }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.buttonText}>
        {label}
      </Text>
    </Pressable>
  );
}

type MoodsProps = { mood?: Mood; onPick: (mood: Mood | undefined) => void };

/** Four kinds of weather. Tap the picked one again to take it back. */
export function Moods({ mood, onPick }: MoodsProps) {
  return (
    <View style={styles.moods}>
      {MOODS.map((one) => {
        const on = one.id === mood;
        return (
          <Pressable
            key={one.id}
            role="button"
            aria-pressed={on}
            onPress={() => onPick(on ? undefined : one.id)}
            style={({ pressed }) => [styles.mood, on && styles.moodOn, pressed && { opacity: 0.6 }]}
          >
            <MoodMark mood={one.id} size={44} />
            <Text maxFontSizeMultiplier={1.15} style={[styles.word, on && styles.wordOn]}>
              {one.word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    borderRadius: 16,
    backgroundColor: colors.plum,
  },
  buttonText: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.cream },
  moods: { flexDirection: "row", gap: 4 },
  mood: {
    flex: 1,
    alignItems: "center",
    gap: 6,
    paddingTop: 12,
    paddingBottom: 10,
    borderRadius: 16,
  },
  moodOn: { backgroundColor: colors.blush },
  word: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  wordOn: { fontFamily: fonts.bold, color: colors.plum },
});
