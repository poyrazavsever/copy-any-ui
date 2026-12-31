import { Minus, Plus } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type AmountProps = {
  name: string;
  value: string;
  /** What the two buttons do, for people who can't see them. */
  words: [string, string];
  less: boolean;
  more: boolean;
  onStep: (by: number) => void;
};

/** A name, a value, and half an hour less or more. */
export function Amount({ name, value, words, less, more, onStep }: AmountProps) {
  return (
    <View style={styles.amount}>
      <Text maxFontSizeMultiplier={1.2} style={styles.what}>
        {name}
      </Text>
      <IconButton icon={Minus} label={words[0]} off={!less} onPress={() => onStep(-0.5)} />
      <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.value}>
        {value}
      </Text>
      <IconButton icon={Plus} label={words[1]} off={!more} onPress={() => onStep(0.5)} />
    </View>
  );
}

const styles = StyleSheet.create({
  amount: { flexDirection: "row", alignItems: "center", marginTop: 14, paddingHorizontal: 16 },
  what: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 19, color: colors.ink },
  value: {
    ...tight,
    width: 92,
    fontFamily: fonts.heavy,
    fontSize: 24,
    letterSpacing: -0.6,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
