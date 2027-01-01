import { ArrowLeft, Minus, Plus, ShoppingBasket } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { amountOf, type Good, MOST, stepOf } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; value?: string; onPress: () => void };
export function Button({ word, value, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
      {value && (
        <Text maxFontSizeMultiplier={1.2} style={styles.word}>
          {value}
        </Text>
      )}
    </Pressable>
  );
}

export function Back({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.7 }]}
    >
      <ArrowLeft size={24} strokeWidth={2.4} color={colors.aubergine} />
    </Pressable>
  );
}

/** The basket with what it costs so far. */
export function Bag({ word, onPress }: { word: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={`Basket, ${word}`}
      onPress={onPress}
      style={({ pressed }) => [styles.bag, pressed && { opacity: 0.7 }]}
    >
      <ShoppingBasket size={22} strokeWidth={2.2} color={colors.aubergine} />
      <Text maxFontSizeMultiplier={1.2} style={styles.bagWord}>
        {word}
      </Text>
    </Pressable>
  );
}

type AmountProps = { one: Good; amount: number; onChange: (amount: number) => void };

/** Nothing taken yet is one button; after that, less and more. */
export function Amount({ one, amount, onChange }: AmountProps) {
  const step = stepOf(one);
  if (amount === 0)
    return (
      <Pressable
        role="button"
        aria-label={`Take ${amountOf(one, step)} of ${one.name}`}
        onPress={() => onChange(step)}
        style={({ pressed }) => [styles.take, pressed && { opacity: 0.7 }]}
      >
        <Text maxFontSizeMultiplier={1.1} style={styles.takeWord}>
          Take {amountOf(one, step)}
        </Text>
      </Pressable>
    );
  return (
    <View style={styles.amount}>
      <Pressable
        role="button"
        aria-label={`Less ${one.name}`}
        onPress={() => onChange(amount - step)}
        style={({ pressed }) => [styles.step, pressed && { opacity: 0.6 }]}
      >
        <Minus size={22} strokeWidth={2.6} color={colors.aubergine} />
      </Pressable>
      <Text aria-live="polite" maxFontSizeMultiplier={1.1} style={styles.count}>
        {one.unit === "kilo" ? `${amount} kg` : amount}
      </Text>
      <Pressable
        role="button"
        aria-label={`More ${one.name}`}
        aria-disabled={amount >= MOST}
        disabled={amount >= MOST}
        onPress={() => onChange(amount + step)}
        style={({ pressed }) => [styles.step, (pressed || amount >= MOST) && { opacity: 0.4 }]}
      >
        <Plus size={22} strokeWidth={2.6} color={colors.aubergine} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderRadius: 14,
    backgroundColor: colors.aubergine,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 19, color: colors.white },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: colors.white,
    boxShadow: "0 2px 8px rgba(61, 21, 72, 0.28)",
  },
  bag: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.lemon,
  },
  bagWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.aubergine,
  },
  take: {
    minWidth: 136,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.lemon,
  },
  takeWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.aubergine },
  amount: {
    minWidth: 136,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    backgroundColor: colors.stone,
  },
  step: { width: 46, height: 48, alignItems: "center", justifyContent: "center" },
  count: {
    ...tight,
    minWidth: 44,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.aubergine,
  },
});
