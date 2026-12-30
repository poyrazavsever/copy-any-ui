import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

export function Button({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.8 }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={styles.buttonWord}>
        {word}
      </Text>
    </Pressable>
  );
}

type LengthsProps = {
  lengths: readonly number[];
  chosen: number;
  onChoose: (minutes: number) => void;
};

export function Lengths({ lengths, chosen, onChoose }: LengthsProps) {
  return (
    <View role="radiogroup" aria-label="How long" style={styles.lengths}>
      {lengths.map((minutes) => {
        const on = minutes === chosen;
        return (
          <Pressable
            key={minutes}
            role="radio"
            aria-checked={on}
            aria-label={minutes === 1 ? "1 minute" : `${minutes} minutes`}
            onPress={() => onChoose(minutes)}
            style={({ pressed }) => [
              styles.length,
              on && { borderColor: colors.petal },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.lengthWord}>
              {minutes}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    backgroundColor: colors.petal,
    borderRadius: 32,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.ground },
  lengths: { flexDirection: "row", gap: 6, marginLeft: -14 },
  length: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: "transparent",
    borderRadius: 26,
  },
  lengthWord: { ...tight, fontFamily: fonts.bold, fontSize: 23, color: colors.petal },
});
