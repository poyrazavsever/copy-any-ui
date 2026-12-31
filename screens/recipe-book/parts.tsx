import { Image } from "expo-image";
import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Dish } from "./data";
import { colors, fonts, tight } from "./theme";

/** A whole plate seen from above, with the light coming from the top. */
export function Plate({ dish, size }: { dish: Dish; size: number }) {
  return (
    <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2 }]}>
      <Image source={dish.picture} alt="" style={{ width: size, height: size }} />
    </View>
  );
}

type RoundProps = {
  icon: LucideIcon;
  label: string;
  off?: boolean;
  onPress: () => void;
};

export function RoundButton({ icon: Icon, label, off = false, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.round, off && { opacity: 0.35 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={24} strokeWidth={2.4} color={colors.olive} />
    </Pressable>
  );
}

type ButtonProps = { word: string; color: string; onPress: () => void };

export function BigButton({ word, color, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color },
        pressed && { opacity: 0.88 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plate: { boxShadow: "0px 18px 34px rgba(48, 52, 15, 0.26)" },
  round: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 22,
  },
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 22,
  },
  word: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    color: colors.onDark,
  },
});
