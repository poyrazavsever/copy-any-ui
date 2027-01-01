import { Undo2 } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Board, DIGITS } from "./logic";
import { colors, fonts, tight } from "./theme";

type Props = {
  board: Board;
  digit: number | null;
  high: number;
  canUndo: boolean;
  onDigit: (digit: number) => void;
  onUndo: () => void;
};

/** Nine large numbers under the thumb. One that stands nine times steps back. */
export function Pad({ board, digit, high, canUndo, onDigit, onUndo }: Props) {
  return (
    <View style={styles.pad}>
      {DIGITS.map((number) => {
        const left = 9 - board.filter((one) => one === number).length;
        const on = number === digit;
        return (
          <Pressable
            key={number}
            role="button"
            aria-label={`${number}, ${left > 0 ? `${left} left` : "all in"}${on ? ", in hand" : ""}`}
            onPress={() => onDigit(number)}
            style={({ pressed }) => [
              styles.key,
              { height: high },
              on && { backgroundColor: colors.coral },
              pressed && { backgroundColor: colors.near },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1}
              style={[
                styles.number,
                { fontSize: high * 0.7, lineHeight: high * 0.9 },
                left <= 0 && !on && { opacity: 0.25 },
              ]}
            >
              {number}
            </Text>
          </Pressable>
        );
      })}
      <Pressable
        role="button"
        aria-label="Undo"
        aria-disabled={!canUndo}
        disabled={!canUndo}
        onPress={onUndo}
        style={({ pressed }) => [
          styles.key,
          { height: high },
          pressed && { backgroundColor: colors.near },
        ]}
      >
        <Undo2
          size={high * 0.42}
          strokeWidth={1.6}
          color={colors.ink}
          opacity={canUndo ? 1 : 0.25}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { flexDirection: "row", flexWrap: "wrap" },
  key: { width: "20%", alignItems: "center", justifyContent: "center", borderRadius: 14 },
  number: { ...tight, fontFamily: fonts.slim, color: colors.ink },
});
