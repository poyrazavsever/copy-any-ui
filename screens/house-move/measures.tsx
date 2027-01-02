import { Minus, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MAX_KG, type Size } from "./data";
import { colors, fonts, tight } from "./theme";

const SIZES: { id: Size; word: string }[] = [
  { id: "small", word: "Small" },
  { id: "big", word: "Big" },
];
const MOST = 40;

type MeasuresProps = {
  kg: number;
  size: Size;
  onChange: (part: { kg?: number; size?: Size }) => void;
};

/** Box size on the left, its weight on the right. The weight turns dark when it is too much. */
export function Measures({ kg, size, onChange }: MeasuresProps) {
  const heavy = kg > MAX_KG;
  const color = heavy ? colors.yellow : colors.ink;
  const weigh = (by: number) => onChange({ kg: Math.min(MOST, Math.max(1, kg + by)) });
  return (
    <View style={styles.row}>
      <View role="radiogroup" aria-label="Box size" style={styles.group}>
        {SIZES.map(({ id, word }) => (
          <Pressable
            key={id}
            role="radio"
            aria-checked={id === size}
            onPress={() => onChange({ size: id })}
            style={[styles.size, id === size && styles.sizeOn]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.word}>
              {word}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={[styles.group, heavy && styles.heavy]}>
        <Pressable
          role="button"
          aria-label="One kilo less"
          onPress={() => weigh(-1)}
          style={({ pressed }) => [styles.tap, pressed && styles.pressed]}
        >
          <Minus size={20} color={color} strokeWidth={2.6} />
        </Pressable>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={[styles.kg, { color }]}>
          {kg} kg
        </Text>
        <Pressable
          role="button"
          aria-label="One kilo more"
          onPress={() => weigh(1)}
          style={({ pressed }) => [styles.tap, pressed && styles.pressed]}
        >
          <Plus size={20} color={color} strokeWidth={2.6} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", gap: 6 },
  group: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.ink,
    overflow: "hidden",
  },
  heavy: { backgroundColor: colors.ink },
  size: { minHeight: 44, minWidth: 58, alignItems: "center", justifyContent: "center" },
  sizeOn: { backgroundColor: colors.white },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  tap: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  kg: {
    ...tight,
    minWidth: 50,
    fontFamily: fonts.bold,
    fontSize: 18,
    textAlign: "center",
    fontVariant: ["tabular-nums"],
  },
  pressed: { opacity: 0.5 },
});
