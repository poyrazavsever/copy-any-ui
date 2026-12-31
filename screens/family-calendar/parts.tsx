import type { LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import type { Person } from "./data";
import { colors, fonts, tight } from "./theme";

type IconProps = {
  icon: LucideIcon;
  label: string;
  dark?: boolean;
  off?: boolean;
  onPress: () => void;
};

export function IconButton({ icon: Icon, label, dark = false, off = false, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.icon,
        dark && { backgroundColor: colors.ink },
        off && { opacity: 0.35 },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Icon size={25} strokeWidth={2.4} color={dark ? colors.onInk : colors.ink} />
    </Pressable>
  );
}

type PersonProps = {
  person: Person;
  /** Nobody chosen means everybody is, so all four keep their colour. */
  on: boolean;
  checked: boolean;
  onPress: () => void;
};

/** An initial on the colour of its person. */
export function PersonButton({ person, on, checked, onPress }: PersonProps) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={checked}
      aria-label={person.name}
      onPress={onPress}
      style={[styles.person, { backgroundColor: on ? person.ground : colors.sand }]}
    >
      <Text
        maxFontSizeMultiplier={1.1}
        style={[styles.initial, { color: on ? person.text : colors.muted }]}
      >
        {person.name.charAt(0)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
    borderRadius: 8,
  },
  person: {
    width: 52,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  initial: { ...tight, fontFamily: fonts.heavy, fontSize: 23 },
});
