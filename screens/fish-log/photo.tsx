import { Camera } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { KindId } from "./data";
import { Fish } from "./fish";
import { colors, fonts, tight } from "./theme";

type Props = { kind: KindId; on: boolean; onPress: () => void };

/** The place for a photo. Open your camera or image picker here; the sample shows a drawing. */
export function Photo({ kind, on, onPress }: Props) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.place, on && styles.filled, pressed && { opacity: 0.7 }]}
    >
      <View aria-hidden>
        {on ? (
          <Fish id={kind} long={150} faces="left" />
        ) : (
          <Camera size={26} strokeWidth={2} color={colors.ink} />
        )}
      </View>
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, on && { color: colors.white }]}>
        {on ? "Remove photo" : "Add a photo"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  /** Takes the room the page has left. */
  place: {
    flexGrow: 1,
    minHeight: 112,
    maxHeight: 190,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colors.sky,
    borderRadius: 6,
  },
  filled: { backgroundColor: colors.water[2] },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
});
