import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; lemon?: boolean; onPress: () => void };

export function IconButton({ icon: Icon, label, lemon, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        lemon && { backgroundColor: colors.lemon },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icon size={25} strokeWidth={2.3} color={lemon ? colors.ink : colors.white} />
    </Pressable>
  );
}

export function Button({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A friend as a letter. */
export function Initial({ name, on }: { name: string; on?: boolean }) {
  return (
    <View aria-hidden style={[styles.initial, on && { backgroundColor: colors.lemon }]}>
      <Text maxFontSizeMultiplier={1} style={[styles.letter, on && { color: colors.ink }]}>
        {name[0]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.night,
  },
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    borderRadius: 30,
    backgroundColor: colors.lemon,
  },
  label: { ...tight, fontFamily: fonts.heavy, fontSize: 19, color: colors.ink },
  initial: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.night,
    backgroundColor: colors.line,
  },
  letter: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.white },
});
