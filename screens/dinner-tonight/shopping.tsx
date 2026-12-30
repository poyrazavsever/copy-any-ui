import { ArrowLeft, Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Dish } from "./dishes";
import { colors, fonts, tight } from "./theme";

/** What to buy for one dish. */
export function Shopping({ dish, onBack }: { dish: Dish; onBack: () => void }) {
  const [bought, setBought] = useState<string[]>([]);
  const all = bought.length === dish.shop.length;

  return (
    <View>
      <View style={styles.top}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.3}
          style={[styles.title, styles.grow]}
        >
          {all ? "Time to cook" : "To buy, for two"}
        </Text>
        <Pressable
          role="button"
          aria-label="Back to the dishes"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <ArrowLeft size={24} strokeWidth={2.4} color={colors.onInk} />
        </Pressable>
      </View>
      {dish.shop.map(([item = "", amount]) => {
        const checked = bought.includes(item);
        return (
          <Pressable
            key={item}
            role="checkbox"
            aria-checked={checked}
            aria-label={`${item}, ${amount}`}
            onPress={() =>
              setBought((now) => (checked ? now.filter((other) => other !== item) : [...now, item]))
            }
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <View style={[styles.box, checked && styles.ticked]}>
              {checked && <Check size={16} strokeWidth={3.5} color={colors.onInk} />}
            </View>
            <Text style={[styles.item, styles.grow, checked && styles.gone]}>{item}</Text>
            <Text style={styles.amount}>{amount}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  top: { flexDirection: "row", alignItems: "center", gap: 12, paddingBottom: 6 },
  title: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  back: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
    borderRadius: 24,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  box: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 6,
  },
  ticked: { backgroundColor: colors.ink },
  item: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.ink },
  gone: { color: colors.muted, textDecorationLine: "line-through" },
  amount: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  pressed: { opacity: 0.6 },
});
