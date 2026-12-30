import { ArrowLeft, ShoppingBag } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

export function IconButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <IconButton label="Back" onPress={onPress}>
      <ArrowLeft size={26} color={colors.ink} />
    </IconButton>
  );
}

/** The bag with the number of things in it. */
export function BagButton({ count, onPress }: { count: number; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={`Open bag, ${count} in it`}
      onPress={onPress}
      style={({ pressed }) => [styles.bag, pressed && styles.pressed]}
    >
      <ShoppingBag size={24} color={colors.ink} />
      <Text maxFontSizeMultiplier={1.2} style={styles.count}>
        {count}
      </Text>
    </Pressable>
  );
}

export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, pressed && { backgroundColor: colors.steelDeep }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={styles.mainText}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.5 },
  bag: { minWidth: 48, height: 48, flexDirection: "row", alignItems: "center", gap: 7 },
  count: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  main: {
    minHeight: 58,
    paddingHorizontal: 20,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.steel,
  },
  mainText: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.onSteel },
});
