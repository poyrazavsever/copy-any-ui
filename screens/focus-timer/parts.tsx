import { Pressable, StyleSheet, Text } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { LONGEST, slice } from "./data";
import { colors, fonts, tight } from "./theme";

type Look = "blue" | "poppy" | "quiet";
type Props = { label: string; look: Look; onPress: () => void };

export function WideButton({ label, look, onPress }: Props) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[look], pressed && { opacity: 0.8 }]}
    >
      <Text
        maxFontSizeMultiplier={1.25}
        style={[
          styles.word,
          look !== "blue" && { color: look === "poppy" ? colors.onPoppy : colors.blue },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

/** The minutes of a task as a small disc; a full one is an hour. */
export function MiniDisc({
  minutes,
  size,
  ground,
}: {
  minutes: number;
  size: number;
  ground: string;
}) {
  const half = size / 2;
  return (
    <Svg aria-hidden width={size} height={size}>
      <Circle cx={half} cy={half} r={half} fill={ground} />
      <Path d={slice(half, half, minutes / LONGEST)} fill={colors.poppy} />
    </Svg>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 62,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  blue: { backgroundColor: colors.blue },
  poppy: { backgroundColor: colors.poppy },
  quiet: { backgroundColor: colors.shell },
  word: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.eggshell,
  },
});
