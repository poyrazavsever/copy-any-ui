import { Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AISLES, GOODS, type Good, type Item, known, ME, make, read } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  list: Item[];
  open: boolean;
  /** Something is in the basket, so the till makes sense. */
  canPay: boolean;
  onOpen: () => void;
  onClose: () => void;
  onAdd: (item: Item) => void;
  onTill: () => void;
};

/** Type a thing or pick one; each pick says which aisle it will go to. */
export function AddBar({ list, open, canPay, onOpen, onClose, onAdd, onTill }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const { count, name } = read(text);

  const picks = open
    ? GOODS.filter(
        (good) =>
          good.name.toLowerCase().startsWith(name.toLowerCase()) &&
          // Typed on purpose, a thing from the basket can come back; it is not offered by itself.
          !list.some((one) => one.good === good.id && (!one.done || !name)),
      ).slice(0, 3)
    : [];

  const pick = (good: Good) => {
    onAdd(make(good, count, ME));
    setText("");
  };
  const add = () => {
    if (!name) return;
    const good = known(name);
    if (good) return pick(good);
    const word = name.charAt(0).toUpperCase() + name.slice(1);
    const mine = { key: word, name: word, count, cents: 0, by: ME, done: false };
    onAdd({ ...mine, aisle: "other", pays: "both" });
    setText("");
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {picks.map((good) => (
        <Pressable
          key={good.id}
          role="button"
          aria-label={`Add ${good.name}, ${aisleName(good)}`}
          onPress={() => pick(good)}
          style={({ pressed }) => [styles.pick, pressed && { opacity: 0.5 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.pickName}>
            {good.name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.pickAisle}>
            {aisleName(good)}
          </Text>
        </Pressable>
      ))}
      <View style={styles.row}>
        <View style={[styles.field, open && { borderColor: colors.spinach }]}>
          <Plus size={22} strokeWidth={2.6} color={colors.spinach} />
          <TextInput
            aria-label="Add to the list"
            value={text}
            onChangeText={setText}
            onFocus={onOpen}
            onSubmitEditing={add}
            submitBehavior="submit"
            returnKeyType="done"
            placeholder="Add something"
            placeholderTextColor={colors.muted}
            maxFontSizeMultiplier={1.2}
            style={styles.input}
          />
        </View>
        {open ? (
          <Button word={name ? "Add" : "Close"} quiet={!name} onPress={name ? add : onClose} />
        ) : (
          <Button word="Till" label="Go to the till" disabled={!canPay} onPress={onTill} />
        )}
      </View>
    </View>
  );
}

const aisleName = (good: Good) => AISLES.find((aisle) => aisle.id === good.aisle)?.name ?? "";

const styles = StyleSheet.create({
  bar: {
    paddingTop: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.white,
  },
  pick: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 8,
  },
  pickName: { ...tight, fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  pickAisle: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  row: { flexDirection: "row", gap: 10 },
  field: {
    flex: 1,
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 16,
    borderWidth: 2,
    borderColor: colors.pale,
    borderRadius: 29,
    backgroundColor: colors.pale,
  },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    height: 54,
    paddingRight: 16,
    fontFamily: fonts.body,
    fontSize: 20,
    color: colors.ink,
  },
});
