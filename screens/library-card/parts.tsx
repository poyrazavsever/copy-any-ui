import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type Props = { word: string; icon?: ReactNode; light?: boolean; onPress: () => void };

/** The one button at the foot of a page. */
export function Foot({ word, icon, light, onPress }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
      <Pressable
        role="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          light && { backgroundColor: colors.white },
          pressed && { opacity: 0.85 },
        ]}
      >
        {icon}
        <Text maxFontSizeMultiplier={1.3} style={[styles.word, light && { color: colors.oxblood }]}>
          {word}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  foot: { paddingHorizontal: 20, paddingTop: 10 },
  button: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 8,
    backgroundColor: colors.oxblood,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.white },
});
