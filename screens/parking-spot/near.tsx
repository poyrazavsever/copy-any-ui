import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, freeIn, PARKS, type Park } from "./data";
import { CityMap } from "./map";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** What to say about your own car, with a way back to it while it is parked. */
  note?: { word: string; onPress?: () => void };
  onPark: (id: string) => void;
};

export function Near({ note, onPark }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [cheap, setCheap] = useState(false);
  const free = PARKS.reduce((sum, park) => sum + freeIn(park), 0);
  const size = Math.min(width * 0.128, 54);
  const parks = [...PARKS].sort((a, b) => (cheap ? a.price - b.price : a.walk - b.walk));

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: note ? 12 : Math.max(insets.bottom, 12) }}
      >
        <CityMap width={width} height={Math.max(210, height * 0.36)} onPark={onPark} />
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
          >
            {free} free bays nearby
          </Text>
          <View role="radiogroup" aria-label="Order" style={styles.order}>
            <Order word="Nearest" on={!cheap} onPress={() => setCheap(false)} />
            <Order word="Cheapest" on={cheap} onPress={() => setCheap(true)} />
          </View>
        </View>
        {parks.map((park) => (
          <Row key={park.id} park={park} onPress={() => onPark(park.id)} />
        ))}
      </ScrollView>
      {note && (
        <Pressable
          role={note.onPress ? "button" : undefined}
          disabled={!note.onPress}
          onPress={note.onPress}
          style={({ pressed }) => [
            styles.note,
            { paddingBottom: Math.max(insets.bottom, 14) },
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.noteWord}>
            {note.word}
          </Text>
          {note.onPress && (
            <Text maxFontSizeMultiplier={1.2} style={styles.open}>
              Open
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

function Order({ word, on, onPress }: { word: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable role="radio" aria-checked={on} onPress={onPress} style={styles.orderButton}>
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.orderWord, on && { fontFamily: fonts.strong, color: colors.ink }]}
      >
        {word}
      </Text>
      <View style={[styles.under, on && { backgroundColor: colors.yellow }]} />
    </Pressable>
  );
}

function Row({ park, onPress }: { park: Park; onPress: () => void }) {
  const free = freeIn(park);
  const full = free === 0;
  return (
    <Pressable
      role="button"
      aria-label={`${park.name}, ${full ? "full" : `${free} free`}, ${euros(park.price)} an hour, ${park.walk} minutes on foot`}
      aria-disabled={full}
      disabled={full}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.line }]}
    >
      <Text maxFontSizeMultiplier={1.1} style={[styles.free, full && styles.quiet]}>
        {free}
      </Text>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={[styles.name, full && { color: colors.muted }]}>
          {park.name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.walk}>
          {full ? "Full right now" : `${park.walk} min on foot`}
        </Text>
      </View>
      <Text maxFontSizeMultiplier={1.2} style={[styles.price, full && { color: colors.muted }]}>
        {euros(park.price)}
        <Text style={styles.per}>{" / h"}</Text>
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  head: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 4 },
  title: { ...tight, fontFamily: fonts.road, letterSpacing: -0.5, color: colors.ink },
  order: { flexDirection: "row", gap: 22, marginTop: 4 },
  orderButton: { minHeight: 46, justifyContent: "center" },
  orderWord: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  under: { height: 4, marginTop: 4, borderRadius: 2 },
  row: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  free: {
    ...tight,
    width: 62,
    fontFamily: fonts.road,
    fontSize: 50,
    lineHeight: 56,
    color: colors.ink,
  },
  quiet: { color: "#868C91" },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 24, color: colors.ink },
  walk: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  price: { ...tight, fontFamily: fonts.road, fontSize: 25, color: colors.ink },
  per: { fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 62,
    paddingTop: 14,
    paddingHorizontal: 20,
    backgroundColor: colors.yellow,
  },
  noteWord: { ...tight, flex: 1, fontFamily: fonts.road, fontSize: 24, color: colors.ink },
  open: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
});
