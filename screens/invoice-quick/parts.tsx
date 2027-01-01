import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type ButtonProps = {
  word: string;
  icon?: LucideIcon;
  green?: boolean;
  off?: boolean;
  onPress: () => void;
};

/** The wide button that ends every page. */
export function Foot({ word, icon: Icon, green, off, onPress }: ButtonProps) {
  const insets = useSafeAreaInsets();
  const color = green ? colors.ink : colors.paper;
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <Pressable
        role="button"
        aria-disabled={off}
        disabled={off}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          green && { backgroundColor: colors.green },
          off && { backgroundColor: colors.line },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text
          maxFontSizeMultiplier={1.3}
          style={[styles.word, { color: off ? colors.muted : color }]}
        >
          {word}
        </Text>
        {Icon && <Icon size={22} strokeWidth={2.2} color={off ? colors.muted : color} />}
      </Pressable>
    </View>
  );
}

export function Bar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.bar}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={24} strokeWidth={2} color={colors.ink} />
      </Pressable>
      <Text maxFontSizeMultiplier={1.3} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { paddingHorizontal: 20, paddingTop: 12 },
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    backgroundColor: colors.ink,
    borderRadius: 3,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18 },
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20 },
  back: { width: 44, height: 48, justifyContent: "center" },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
});
