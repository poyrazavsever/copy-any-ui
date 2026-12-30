import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

/** `scale` is how large the cup is drawn. */
export type Size = { id: string; label: string; price: string; scale: number };

type Props = {
  sizes: Size[];
  size: Size;
  onSize: (size: Size) => void;
  added: boolean;
  onAdd: () => void;
  /** Room for the home bar. */
  bottom: number;
};

/** Sizes and the button share a line, and take two where the phone is narrow. */
export function OrderBar({ sizes, size, onSize, added, onAdd, bottom }: Props) {
  return (
    <View style={[styles.order, { paddingBottom: bottom }]}>
      <View role="radiogroup" aria-label="Cup size" style={styles.sizes}>
        {sizes.map((option) => {
          const chosen = option.id === size.id;
          return (
            <Pressable
              key={option.id}
              role="radio"
              aria-checked={chosen}
              aria-label={`${option.label}, ${option.price}`}
              onPress={() => onSize(option)}
              style={[styles.size, chosen && styles.chosen]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.letter}>
                {option.id}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        role="button"
        onPress={onAdd}
        style={({ pressed }) => [styles.add, pressed && { opacity: 0.85 }]}
      >
        {added && <Check size={20} strokeWidth={3} color={colors.onInk} />}
        <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.addText}>
          {added ? "Added" : `Add for ${size.price}`}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  order: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 22,
  },
  sizes: { flexDirection: "row", gap: 2 },
  size: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
    borderRadius: 24,
  },
  chosen: { borderColor: colors.ink },
  letter: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  add: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minWidth: 164,
    minHeight: 58,
    paddingHorizontal: 18,
    borderRadius: 29,
    backgroundColor: colors.ink,
  },
  addText: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.onInk },
});
