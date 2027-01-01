import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { euros, type Good } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  good: Good;
  many: number;
  width: number;
  height: number;
  onAdd: () => void;
  /** Held down: choose how many at the foot. */
  onHold: () => void;
};

/** One thing to sell. Turns pink as soon as one of it lies on the counter. */
export function Field({ good, many, width, height, onAdd, onHold }: Props) {
  const on = many > 0;
  const words = { color: on ? colors.white : colors.ink };
  return (
    <Pressable
      role="button"
      aria-label={`${good.name}, ${euros(good.cents)}${on ? `, ${many} taken` : ""}`}
      onPress={onAdd}
      onLongPress={onHold}
      delayLongPress={320}
      accessibilityActions={[{ name: "longpress", label: "Choose how many" }]}
      onAccessibilityAction={onHold}
      style={({ pressed }) => [
        styles.field,
        { width, height, backgroundColor: good.plant ? colors.leaf : colors.petal },
        on && { backgroundColor: colors.pink },
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      <Image source={good.picture} alt="" contentFit="contain" style={styles.picture} />
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1} style={[styles.name, words]}>
          {good.name}
        </Text>
        <Text maxFontSizeMultiplier={1} style={[styles.price, words]}>
          {euros(good.cents)}
        </Text>
      </View>
      {on && (
        <View style={styles.badge}>
          <Text maxFontSizeMultiplier={1} style={styles.many}>
            {many}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { paddingTop: 8, paddingBottom: 8, paddingHorizontal: 9, borderRadius: 10 },
  picture: { flex: 1, marginBottom: 6 },
  words: {},
  name: { ...tight, fontFamily: fonts.strong, fontSize: 14, lineHeight: 17 },
  price: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18 },
  badge: {
    position: "absolute",
    top: 6,
    right: 6,
    minWidth: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.white,
    borderRadius: 16,
  },
  many: { ...tight, fontFamily: fonts.heavy, fontSize: 18, color: colors.pink },
});
