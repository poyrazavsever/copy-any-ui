import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, WISH } from "./data";
import { Kite } from "./kite";
import { Places } from "./places";
import { colors, fonts, tight } from "./theme";

type Props = { saved: number; purse: number; onSave: () => void; onUnsave: () => void };

/** One wish. Every euro is a coin in its place, and the kite climbs with each. */
export function Wish({ saved, purse, onSave, onUnsave }: Props) {
  const insets = useSafeAreaInsets();
  const gap = WISH.euros - saved;
  const weeks = Math.ceil(gap / WISH.weekly);
  /** Where the words below the kite begin. */
  const [room, setRoom] = useState(0);
  const can = gap > 0 && purse >= 100;

  return (
    <ScrollView
      style={styles.ground}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}
    >
      {room > 0 && <Kite part={saved / WISH.euros} room={room} />}
      <Text role="heading" maxFontSizeMultiplier={1} style={styles.name}>
        {WISH.name}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.price}>
        costs {euros(WISH.euros * 100)}
      </Text>
      <View style={styles.space} />

      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.1}
        onLayout={(event) => setRoom(event.nativeEvent.layout.y)}
        style={styles.gap}
      >
        {gap > 0 ? `${euros(gap * 100)} to go` : "You have it all"}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={styles.weeks}>
        {gap > 0
          ? `${weeks} more ${weeks === 1 ? "Saturday" : "Saturdays"} at ${euros(WISH.weekly * 100)}`
          : "Ask a grown-up to come to the shop."}
      </Text>
      <Places count={WISH.euros} filled={saved} />

      <Pressable
        role="button"
        aria-disabled={!can}
        disabled={!can}
        onPress={onSave}
        style={({ pressed }) => [
          styles.button,
          !can && styles.off,
          pressed && { transform: [{ scale: 0.98 }] },
        ]}
      >
        <Text maxFontSizeMultiplier={1.2} style={[styles.word, !can && { color: colors.white }]}>
          {gap === 0 ? "Every place is full" : can ? "Put one euro in" : "No euro in the purse"}
        </Text>
      </Pressable>
      <View style={styles.under}>
        <Text maxFontSizeMultiplier={1.2} style={styles.left}>
          {euros(purse)} in your purse
        </Text>
        {saved > WISH.saved && (
          <Pressable role="button" onPress={onUnsave} style={styles.undo}>
            <Text maxFontSizeMultiplier={1.2} style={[styles.left, styles.line]}>
              Take one back
            </Text>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ground: { backgroundColor: colors.green },
  page: { flexGrow: 1, paddingHorizontal: 20 },
  name: {
    ...tight,
    fontFamily: fonts.head,
    fontSize: 54,
    lineHeight: 60,
    letterSpacing: -1,
    color: colors.white,
  },
  price: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.white },
  space: { flex: 1, minHeight: 84 },
  gap: { ...tight, fontFamily: fonts.head, fontSize: 32, lineHeight: 40, color: colors.white },
  weeks: {
    ...tight,
    paddingBottom: 12,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    color: colors.white,
  },
  button: {
    minHeight: 60,
    marginTop: 16,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 30,
    backgroundColor: colors.white,
  },
  off: { backgroundColor: colors.greenDeep },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.ink },
  under: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  left: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.white },
  undo: { minHeight: 44, justifyContent: "center" },
  line: { textDecorationLine: "underline" },
});
