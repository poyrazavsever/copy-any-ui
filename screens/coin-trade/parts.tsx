import { Pressable, StyleSheet, Text } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { CoinId } from "./data";
import { colors, fonts, tight } from "./theme";

/** The signs of the three coins, drawn on a 44 grid. */
export function CoinSign({ coin, size }: { coin: CoinId; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      {coin === "lumen" && <Circle cx={22} cy={22} r={22} fill={colors.lime} />}
      {coin === "lumen" && <Circle cx={22} cy={22} r={8} fill={colors.plum} />}
      {coin === "tarn" && <Circle cx={22} cy={22} r={22} fill={colors.dotFilled} />}
      {coin === "tarn" && <Path d="M0 22a22 22 0 0 0 44 0Z" fill={colors.words} />}
      {coin === "oriel" && <Circle cx={22} cy={22} r={22} fill={colors.rose} />}
      {coin === "oriel" && (
        <Rect
          x={14}
          y={14}
          width={16}
          height={16}
          fill={colors.plum}
          transform="rotate(45 22 22)"
        />
      )}
    </Svg>
  );
}

type Props = { word: string; dark?: boolean; off?: boolean; onPress: () => void };

/** The one big button of a page: lime on plum, or plum on lime. */
export function BigButton({ word, dark = false, off = false, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        dark && { backgroundColor: colors.onLime },
        off && { backgroundColor: colors.limeDeep },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.word, dark && !off && { color: colors.lime }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.lime,
    borderRadius: 30,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onLime },
});
