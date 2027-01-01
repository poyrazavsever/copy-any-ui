import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type PillProps = { word: string; icon?: LucideIcon; white?: boolean; onPress: () => void };

/** The filled button. Yellow is the answer to the bell, white ends something. */
export function Pill({ word, icon: Icon, white, onPress }: PillProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        white && { backgroundColor: colors.white },
        pressed && { opacity: 0.85 },
      ]}
    >
      {Icon && <Icon size={21} strokeWidth={2.2} color={colors.onPorch} />}
      <Text maxFontSizeMultiplier={1.2} style={styles.pillWord}>
        {word}
      </Text>
    </Pressable>
  );
}

export function Top({ title, onBack }: { title: string; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
      <Pressable
        role="button"
        aria-label="Back to the door"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
      >
        <ArrowLeft size={22} strokeWidth={2.2} color={colors.white} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flex: 1,
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.porch,
    borderRadius: 31,
  },
  pillWord: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.onPorch },
  top: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20 },
  back: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.raised,
    borderRadius: 23,
  },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 28, lineHeight: 36, color: colors.white },
});
