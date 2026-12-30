import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bowls, DISHES, type Dish, type Line, money, READY_AT, totalOf } from "./data";
import { Plate, Stepper } from "./parts";
import { colors, fonts, tight } from "./theme";

const KINDS = ["All", "Cold", "Warm"] as const;

type Props = {
  basket: Line[];
  ordered: boolean;
  onOpen: (id: string) => void;
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onOrder: () => void;
};

export function Menu({ basket, ordered, onOpen, onAdd, onRemove, onOrder }: Props) {
  const insets = useSafeAreaInsets();
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const dishes = DISHES.filter((dish) => kind === "All" || dish.warm === (kind === "Warm"));
  const bottom = Math.max(insets.bottom, 14);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: 20 }}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {"Today’s bowls"}
        </Text>
        <View role="radiogroup" aria-label="Which bowls" style={styles.kinds}>
          {KINDS.map((one) => (
            <Pressable
              key={one}
              role="radio"
              aria-checked={one === kind}
              onPress={() => setKind(one)}
              style={[styles.kind, one === kind && { backgroundColor: colors.leaf }]}
            >
              <Text
                maxFontSizeMultiplier={1.3}
                style={[styles.kindWord, one === kind && { color: colors.onLeaf }]}
              >
                {one}
              </Text>
            </Pressable>
          ))}
        </View>
        {dishes.map((dish, at) => (
          <Row
            key={dish.id}
            dish={dish}
            flip={at % 2 === 1}
            count={ordered ? 0 : basket.filter((line) => line.dish === dish.id).length}
            onOpen={() => onOpen(dish.id)}
            onAdd={() => onAdd(dish.id)}
            onRemove={() => onRemove(dish.id)}
          />
        ))}
      </ScrollView>

      {basket.length > 0 && (
        <View style={[styles.foot, { paddingBottom: bottom }]}>
          {ordered ? (
            <View role="status" style={[styles.bar, styles.done]}>
              <Check size={22} strokeWidth={2.6} color={colors.leaf} />
              <Text maxFontSizeMultiplier={1.2} style={[styles.barWord, { color: colors.leaf }]}>
                {`${bowls(basket.length)} ordered, ready at ${READY_AT}`}
              </Text>
            </View>
          ) : (
            <Pressable
              role="button"
              onPress={onOrder}
              style={({ pressed }) => [styles.bar, pressed && { opacity: 0.9 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={[styles.barWord, { flex: 1 }]}>
                {`Order ${bowls(basket.length)}`}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.barWord}>
                {money(totalOf(basket))}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

type RowProps = {
  dish: Dish;
  flip: boolean;
  count: number;
  onOpen: () => void;
  onAdd: () => void;
  onRemove: () => void;
};

/** The plate leans out of one side of the screen, the words stand on the other. */
function Row({ dish, flip, count, onOpen, onAdd, onRemove }: RowProps) {
  const { width } = useWindowDimensions();
  const plate = Math.min(width * 0.6, 250);
  const out = -plate * 0.16;

  return (
    <View style={[styles.row, flip && { flexDirection: "row-reverse" }]}>
      <Pressable
        role="button"
        aria-label={`Open ${dish.name}`}
        onPress={onOpen}
        style={({ pressed }) => [StyleSheet.absoluteFill, pressed && styles.pressed]}
      />
      <View pointerEvents="none" style={flip ? { marginRight: out } : { marginLeft: out }}>
        <Plate dish={dish} size={plate} />
      </View>
      <View pointerEvents="box-none" style={[styles.words, flip ? styles.left : styles.right]}>
        <Text
          maxFontSizeMultiplier={1.2}
          style={[styles.name, { fontSize: width < 350 ? 22 : 25 }]}
        >
          {dish.name}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.note}>
          {dish.note}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.price}>
          {money(dish.cents)}
        </Text>
        <Stepper count={count} name={dish.name} onLess={onRemove} onMore={onAdd} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -0.6,
    color: colors.leaf,
  },
  kinds: { flexDirection: "row", gap: 6, marginTop: 12, marginBottom: 6, paddingHorizontal: 24 },
  kind: { minHeight: 44, justifyContent: "center", paddingHorizontal: 20, borderRadius: 22 },
  kindWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 14 },
  pressed: { backgroundColor: colors.tint },
  words: { flex: 1, alignItems: "flex-start" },
  left: { paddingLeft: 24, paddingRight: 14 },
  right: { paddingLeft: 20, paddingRight: 16 },
  name: { ...tight, fontFamily: fonts.display, lineHeight: 29, color: colors.ink },
  note: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  price: {
    ...tight,
    marginTop: 8,
    marginBottom: 10,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.ink,
  },
  foot: { paddingTop: 12, paddingHorizontal: 16, borderTopWidth: 1, borderTopColor: colors.line },
  bar: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 26,
    paddingVertical: 12,
    backgroundColor: colors.leaf,
    borderRadius: 30,
  },
  done: { backgroundColor: "#DCE7C6" },
  barWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.onLeaf },
});
