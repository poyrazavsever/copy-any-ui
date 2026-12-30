import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dollars, SEATS, type Seat } from "./data";
import { Tabs } from "./parts";
import { colors, fonts, rooms, tight } from "./theme";

const KINDS = ["All", "Chairs", "Stools"] as const;

type Props = { saved: number; onOpen: (id: string) => void; onSaved: () => void };

/** Seats on tiles of two heights, in two columns that do not line up. */
export function Shop({ saved, onOpen, onSaved }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");
  const shown = SEATS.filter((seat) => kind === "All" || seat.kind === kind);
  const half = Math.ceil(shown.length / 2);
  const tile = (width - 16 * 2 - 10) / 2;
  const size = Math.min(width * 0.13, 54);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 20 }}
        style={{ flex: 1 }}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
        >
          Have a seat
        </Text>
        <View role="radiogroup" aria-label="What to show" style={styles.kinds}>
          {KINDS.map((name) => (
            <Pressable
              key={name}
              role="radio"
              aria-checked={name === kind}
              onPress={() => setKind(name)}
              style={[styles.kind, name === kind && { backgroundColor: colors.ink }]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.kindText, name === kind && { color: colors.onInk }]}
              >
                {name}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.columns}>
          {[shown.slice(0, half), shown.slice(half)].map((column, index) => (
            <View key={index === 0 ? "left" : "right"} style={styles.column}>
              {column.map((seat) => (
                <Tile key={seat.id} seat={seat} width={tile} onOpen={() => onOpen(seat.id)} />
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
      <Tabs at="shop" saved={saved} onGo={(page) => page === "saved" && onSaved()} />
    </View>
  );
}

function Tile({ seat, width, onOpen }: { seat: Seat; width: number; onOpen: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label={`${seat.name}, ${dollars(seat.price)}`}
      onPress={onOpen}
      style={({ pressed }) => [
        styles.tile,
        { height: width * seat.tile, backgroundColor: rooms[seat.room].tile },
        pressed && { transform: [{ scale: 0.97 }] },
      ]}
    >
      <Image
        source={seat.picture}
        alt=""
        contentFit="contain"
        contentPosition="bottom"
        style={styles.picture}
      />
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
          {seat.name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.price}>
          {dollars(seat.price)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  title: {
    ...tight,
    paddingHorizontal: 18,
    fontFamily: fonts.bold,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  kinds: { flexDirection: "row", gap: 4, paddingHorizontal: 16, marginTop: 14, marginBottom: 16 },
  kind: { minHeight: 44, paddingHorizontal: 18, borderRadius: 22, justifyContent: "center" },
  kindText: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.muted },
  columns: { flexDirection: "row", gap: 10, paddingHorizontal: 16 },
  column: { flex: 1, gap: 10 },
  tile: { borderRadius: 28, padding: 14, paddingTop: 18 },
  picture: { flex: 1 },
  words: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    paddingHorizontal: 4,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
});
