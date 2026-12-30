import { Check, X } from "lucide-react-native";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, tight } from "./theme";

/** One possible answer. After the pick it shows right, wrong, or steps back. */
export function Choice({
  label,
  state,
  short,
  onPress,
}: {
  label: string;
  state: "open" | "right" | "wrong" | "rest";
  short: boolean;
  onPress: () => void;
}) {
  const filled = state === "right" || state === "wrong";
  const Icon = state === "right" ? Check : X;
  return (
    <Pressable
      role="button"
      aria-label={filled ? `${label}, ${state}` : label}
      aria-disabled={state !== "open"}
      disabled={state !== "open"}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        { minHeight: short ? 50 : 76 },
        state === "right" && { backgroundColor: colors.ink },
        state === "wrong" && { backgroundColor: colors.wrong },
        state === "rest" && { backgroundColor: "transparent" },
        pressed && { backgroundColor: colors.paper },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.choiceWord, filled && { color: colors.paper }]}
      >
        {label}
      </Text>
      {filled && <Icon size={20} strokeWidth={3} color={colors.paper} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    flexGrow: 1,
    flexBasis: "46%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.sunLight,
    borderRadius: 14,
  },
  choiceWord: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  },
});
