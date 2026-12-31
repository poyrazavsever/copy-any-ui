import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import type { Pet } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; quiet?: boolean; onPress: () => void };

export function Button({ word, quiet = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && { backgroundColor: colors.sand },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={27} strokeWidth={2.6} color={colors.cocoa} />
    </Pressable>
  );
}

/** The cut-out picture. Its lower edge is straight, so always stand it on something. */
export function Portrait({ pet, height }: { pet: Pet; height: number }) {
  return (
    <Image
      source={pet.picture}
      alt=""
      contentFit="contain"
      contentPosition="bottom"
      style={{ height, width: height * pet.ratio }}
    />
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: colors.orange,
    borderRadius: 30,
  },
  word: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    color: colors.cocoa,
  },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -10,
  },
});
