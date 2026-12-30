import { Pressable, StyleSheet, Text, View } from "react-native";
import { clock } from "./data";
import { colors, fonts, tight } from "./theme";

export function MainButton({
  label,
  off = false,
  onPress,
}: {
  label: string;
  off?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        pressed && { backgroundColor: "#D9D9DC" },
        off && { backgroundColor: colors.line },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.mainText, off && { color: colors.white }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Every digit has its own place, so the time does not tremble as it runs. */
export function Clock({ seconds, size, label }: { seconds: number; size: number; label: string }) {
  const said = `${label} ${Math.floor(seconds / 60)} minutes ${seconds % 60} seconds`;
  return (
    <View role="timer" aria-label={said} style={styles.clock}>
      {[...clock(seconds)].map((sign, index) => (
        <Text
          // biome-ignore lint/suspicious/noArrayIndexKey: a digit is its place
          key={index}
          aria-hidden
          allowFontScaling={false}
          style={[
            styles.digit,
            {
              width: size * (sign === ":" ? 0.26 : 0.5),
              fontSize: size,
              lineHeight: size * 1.06,
            },
          ]}
        >
          {sign}
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  main: {
    minHeight: 60,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
  },
  mainText: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.black },
  clock: { flexDirection: "row" },
  digit: { ...tight, fontFamily: fonts.display, textAlign: "center", color: colors.white },
});
