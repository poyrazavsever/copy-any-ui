import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { type Item, NAMES, type Who } from "./data";
import { Letter } from "./parts";
import { colors, fonts, tight } from "./theme";

const TWO: Who[] = ["nell", "otto"];
const euros = (cents: number) => (cents / 100).toFixed(2);

type Props = { item: Item; onEdit: (part: Partial<Item>) => void };

/** One bought thing: its price can be corrected, and the letters say who pays for it. */
export function Receipt({ item, onEdit }: Props) {
  // What is being typed, until the field is left.
  const [typed, setTyped] = useState<string | null>(null);

  const save = () => {
    const cents = Math.round(Number((typed ?? "").replace(",", ".")) * 100);
    if (typed?.trim() && Number.isFinite(cents) && cents >= 0) onEdit({ cents });
    setTyped(null);
  };
  /** Someone always pays: taking away the only one hands it to the other. */
  const toggle = (who: Who) => {
    const other: Who = who === "nell" ? "otto" : "nell";
    onEdit({ pays: item.pays === "both" || item.pays === who ? other : "both" });
  };

  return (
    <View style={styles.row}>
      <Text maxFontSizeMultiplier={1.25} style={styles.name}>
        {item.name}
        {item.count > 1 && <Text style={styles.count}> {item.count}</Text>}
      </Text>
      <TextInput
        aria-label={`Price of ${item.name} in euros`}
        value={typed ?? euros(item.cents)}
        onFocus={() => setTyped(item.cents ? euros(item.cents) : "")}
        onChangeText={setTyped}
        onBlur={save}
        keyboardType="decimal-pad"
        returnKeyType="done"
        selectTextOnFocus
        maxLength={7}
        maxFontSizeMultiplier={1.15}
        style={styles.price}
      />
      <View style={styles.letters}>
        {TWO.map((who) => {
          const on = item.pays === "both" || item.pays === who;
          return (
            <Pressable
              key={who}
              role="checkbox"
              aria-checked={on}
              aria-label={`${item.name}, for ${NAMES[who]}`}
              onPress={() => toggle(who)}
              style={({ pressed }) => [styles.letter, pressed && { opacity: 0.6 }]}
            >
              <Letter who={who} size={36} on={on} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  name: {
    ...tight,
    flex: 1,
    paddingVertical: 10,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 25,
    color: colors.ink,
  },
  count: { fontFamily: fonts.body, color: colors.muted },
  price: {
    ...tight,
    width: 72,
    height: 48,
    paddingHorizontal: 4,
    textAlign: "right",
    fontFamily: fonts.body,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  letters: { flexDirection: "row", marginLeft: 8, marginRight: -4 },
  letter: { width: 44, height: 48, alignItems: "center", justifyContent: "center" },
});
