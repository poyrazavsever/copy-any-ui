import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

type ButtonProps = {
  label: string;
  says?: string;
  color: string;
  onPress: () => void;
};

/** A flat block with square corners. */
export function BlockButton({ label, says, color, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={says ?? label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.block,
        { backgroundColor: color },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {label}
      </Text>
    </Pressable>
  );
}

/** One square for every set; the ones behind you are orange. */
export function Squares({ sets, done, size = 14 }: { sets: number; done: number; size?: number }) {
  return (
    <View aria-hidden style={styles.squares}>
      {Array.from({ length: sets }, (_, index) => `set ${index + 1}`).map((name, index) => (
        <View
          key={name}
          style={{
            width: size,
            height: size,
            backgroundColor: index < done ? colors.orange : colors.square,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { minHeight: 64, alignItems: "center", justifyContent: "center", paddingHorizontal: 12 },
  word: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 24,
    letterSpacing: 0.2,
    color: colors.ink,
  },
  squares: { flexDirection: "row", gap: 5 },
});
