import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, tight } from "./theme";

/** How a note is said: "E♭" is "E flat". */
export const spoken = (note: string) => note.replace("♭", " flat");

type NoteProps = { note: string; size: number; color: string };

/** A note name. Hardly any typeface has the flat sign, so it is drawn. */
export function Note({ note, size, color }: NoteProps) {
  const flat = note.endsWith("♭");
  return (
    <View aria-label={spoken(note)} style={styles.note}>
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.letter, { fontSize: size, lineHeight: size * 1.16, color }]}
      >
        {note.slice(0, 1)}
      </Text>
      {flat && (
        <Svg
          width={size * 0.25}
          height={size * 0.52}
          viewBox="0 0 30 62"
          style={{ marginTop: size * 0.12 }}
        >
          <Path
            d="M7 2V56C18 49 25 42 25 35C25 27 14 27 7 35"
            fill="none"
            stroke={color}
            strokeWidth={7}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </Svg>
      )}
    </View>
  );
}

type ButtonProps = { word: string; orange?: boolean; onPress: () => void };

export function Button({ word, orange, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        orange && { backgroundColor: colors.orange },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.buttonWord}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Head({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.head}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={26} strokeWidth={2} color={colors.bone} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { flexDirection: "row", alignItems: "flex-start" },
  letter: { ...tight, fontFamily: fonts.wide, letterSpacing: -1 },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.bone,
  },
  buttonWord: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 17,
    color: colors.onBright,
  },
  head: { minHeight: 52, flexDirection: "row", alignItems: "center", paddingHorizontal: 8 },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.wide, fontSize: 24, color: colors.bone },
});
