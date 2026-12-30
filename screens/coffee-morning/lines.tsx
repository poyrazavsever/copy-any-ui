import { Image } from "expo-image";
import { Check, Plus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { CROISSANT, money } from "./data";
import { colors, fonts, tight } from "./theme";

/** Something warm to go with it. One tap puts it on the order, another takes it off. */
export function Offer({ on, onPress }: { on: boolean; onPress: () => void }) {
  const { width, height } = useWindowDimensions();
  const photo = Math.min(width * 0.42, height * 0.21);
  return (
    <View style={styles.offer}>
      <Image
        source={require("./pictures/sugar.webp")}
        alt=""
        contentFit="cover"
        contentPosition={{ left: "78%", top: "70%" }}
        style={{ width: photo, height: photo, borderRadius: 24 }}
      />
      <View style={styles.words}>
        <Text style={styles.name}>{CROISSANT.name}</Text>
        <Text style={styles.note}>{CROISSANT.note}</Text>
        <View style={styles.under}>
          <Text style={styles.name}>{money(CROISSANT.cents)}</Text>
          <Pressable
            role="checkbox"
            aria-checked={on}
            aria-label={`Add a ${CROISSANT.name.toLowerCase()}`}
            onPress={onPress}
            style={({ pressed }) => [
              styles.add,
              on && { backgroundColor: colors.coffee },
              pressed && { opacity: 0.7 },
            ]}
          >
            {on ? (
              <Check size={22} strokeWidth={2.6} color={colors.onCoffee} />
            ) : (
              <Plus size={22} strokeWidth={2.6} color={colors.coffee} />
            )}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

type LineProps = { name: string; note?: string; cents: number; last?: boolean };

/** What it is and what it costs. The last one is the sum. */
export function Line({ name, note, cents, last = false }: LineProps) {
  return (
    <View style={[styles.line, last && styles.last]}>
      <View style={styles.words}>
        <Text style={styles.name}>{name}</Text>
        {note && <Text style={styles.note}>{note}</Text>}
      </View>
      <Text style={styles.name}>{money(cents)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  offer: { flexDirection: "row", gap: 18 },
  words: { flex: 1, gap: 2 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.coffee },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  under: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  add: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sky,
    borderRadius: 24,
  },
  line: { flexDirection: "row", gap: 16 },
  last: { paddingTop: 16, borderTopWidth: 1, borderTopColor: colors.line },
});
