import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dollars, find, type Kind, SHELF } from "./data";
import { BagButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const TABS: ("All" | Kind)[] = ["All", "Jackets", "Coats", "Vests"];

type Props = { count: number; onOpen: (model: string, look: string) => void; onBag: () => void };

/** Everything the shop has, two in a row. The tiles touch, so the jackets can be as wide as they go. */
export function Shop({ count, onOpen, onBag }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const shown = SHELF.filter((item) => tab === "All" || find(item.model, "").model.kind === tab);
  const size = Math.min(width * 0.108, 46);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: insets.bottom + 24 }}
    >
      <View style={styles.top}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
        >
          {"Down for\nthe cold"}
        </Text>
        <BagButton count={count} onPress={onBag} />
      </View>

      <View role="tablist" style={styles.tabs}>
        {TABS.map((name) => (
          <Pressable
            key={name}
            role="tab"
            aria-selected={name === tab}
            onPress={() => setTab(name)}
            style={styles.tab}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.tabText, name === tab && { color: colors.ink }]}
            >
              {name}
            </Text>
            {name === tab && <View style={styles.under} />}
          </Pressable>
        ))}
      </View>

      <View style={styles.grid}>
        {shown.map((item) => {
          const { model, look } = find(item.model, item.look);
          return (
            <Pressable
              key={model.id + look.id}
              role="button"
              aria-label={`${model.name}, ${look.color}, ${dollars(model.price)}`}
              onPress={() => onOpen(model.id, look.id)}
              style={({ pressed }) => [styles.item, pressed && { opacity: 0.75 }]}
            >
              <View style={[styles.tile, { backgroundColor: look.ground }]}>
                <Image source={look.picture} alt="" contentFit="contain" style={styles.picture} />
              </View>
              <View style={styles.words}>
                <Text style={styles.name}>{model.name}</Text>
                <Text style={styles.price}>{dollars(model.price)}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -1.6, color: colors.ink },
  tabs: { flexDirection: "row", paddingHorizontal: 8, marginTop: 18, marginBottom: 14 },
  tab: { minHeight: 46, justifyContent: "center", paddingHorizontal: 12 },
  tabText: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
  under: {
    position: "absolute",
    left: 12,
    right: 12,
    bottom: 5,
    height: 3,
    backgroundColor: colors.ink,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", rowGap: 22 },
  item: { width: "50%" },
  tile: { aspectRatio: 0.9, justifyContent: "center", paddingHorizontal: "3%" },
  picture: { width: "100%", height: "86%" },
  words: { paddingHorizontal: 20, paddingTop: 11, gap: 3 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 21, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
});
