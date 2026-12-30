import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import type { Course } from "./data";
import { colors, fonts, tight } from "./theme";

/** The dish seen from above, or a clean plate when the kitchen has not decided yet. */
export function Plate({ course, size }: { course: Course; size: number }) {
  return (
    <View style={[styles.plate, { width: size, height: size, borderRadius: size / 2 }]}>
      {course.picture ? (
        <Image source={course.picture} alt="" contentFit="cover" style={StyleSheet.absoluteFill} />
      ) : (
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Circle cx={100} cy={100} r={100} fill="#D9CFBB" />
          <Circle cx={100} cy={100} r={98} fill={colors.bone} />
          <Circle cx={100} cy={100} r={67} fill="#DDD3C0" />
          <Circle cx={100} cy={101.5} r={65.5} fill="#F6F0E4" />
        </Svg>
      )}
    </View>
  );
}

type MainButtonProps = { word: string; quiet?: boolean; onPress: () => void };

export function MainButton({ word, quiet = false, onPress }: MainButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, quiet && styles.quiet, pressed && { opacity: 0.85 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={[styles.word, quiet && { color: colors.bone }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plate: { overflow: "hidden", boxShadow: "0px 18px 36px rgba(3, 14, 17, 0.45)" },
  main: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    paddingVertical: 12,
    backgroundColor: colors.vermilion,
    borderRadius: 3,
  },
  quiet: { backgroundColor: colors.raised },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onVermilion },
});
