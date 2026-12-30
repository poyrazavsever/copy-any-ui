import { ArrowLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, EDGE, fonts, tight } from "./theme";

type ButtonProps = { label: string; onPress: () => void };

/** The one main action of a page. */
export function Button({ label, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.buttonWord}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Back on the left, and room for something on the right. */
export function Bar({ back, onBack, children }: BarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 4 }]}>
      <Pressable
        role="button"
        aria-label={`Back to ${back}`}
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <ArrowLeft size={22} strokeWidth={1.5} color={colors.ink} />
        <Text maxFontSizeMultiplier={1.3} style={styles.backWord}>
          {back}
        </Text>
      </Pressable>
      {children}
    </View>
  );
}
type BarProps = { back: string; onBack: () => void; children?: ReactNode };

/** Holds the main button at the bottom, above the home bar. */
export function Foot({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.65 },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.ink,
  },
  buttonWord: { ...tight, fontFamily: fonts.body, fontSize: 20, color: colors.onInk },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 4,
    paddingHorizontal: EDGE,
  },
  back: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48, paddingRight: 12 },
  backWord: { ...tight, fontFamily: fonts.body, fontSize: 19, color: colors.ink },
  foot: { paddingTop: 12, paddingHorizontal: EDGE, backgroundColor: colors.paper },
});
