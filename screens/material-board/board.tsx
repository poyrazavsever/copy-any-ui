import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, find, MATERIALS, PARTS, type Part, ROOM } from "./data";
import { Button } from "./parts";
import { Sample } from "./sample";
import { colors, EDGE, fonts, tight } from "./theme";

/** Where the samples lie at first, as parts of the free space, and how big each one is. */
const LAID: Record<Part, { x: number; y: number; size: number }> = {
  wall: { x: 0.02, y: 0, size: 1 },
  floor: { x: 1, y: 0.62, size: 1 },
  cloth: { x: 0.12, y: 1, size: 0.8 },
};

type Props = {
  picked: Record<Part, string>;
  total: number;
  onPick: (part: Part, id: string) => void;
  onOpen: (id: string) => void;
  onList: () => void;
};

export function Board({ picked, total, onPick, onOpen, onList }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  /** The last one lies on top. */
  const [order, setOrder] = useState<Part[]>(PARTS);
  const table = Math.max(height - insets.top - insets.bottom - 300, 270);
  const area = width - EDGE * 2;
  const size = Math.min(area * 0.66, table * 0.64);
  const chip = Math.min(56, (area - 60) / 6);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 10 }}>
        <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
          {ROOM.name}
        </Text>

        {/* A new size of the table lays the samples out again. */}
        <View key={`${area}x${table}`} style={[styles.table, { height: table }]}>
          {PARTS.map((part) => {
            const own = size * LAID[part].size;
            return (
              <Sample
                key={part}
                material={find(picked[part])}
                size={own}
                x={(area - own) * LAID[part].x}
                y={(table - own) * LAID[part].y}
                width={area}
                height={table}
                layer={order.indexOf(part) + 1}
                onFront={() => setOrder((now) => [...now.filter((other) => other !== part), part])}
                onOpen={() => onOpen(picked[part])}
              />
            );
          })}
        </View>

        <View style={styles.choices}>
          {PARTS.map((part) => (
            <View key={part} role="radiogroup" aria-label={part} style={styles.choice}>
              <View style={styles.pair}>
                {MATERIALS.filter((item) => item.part === part).map((item) => {
                  const on = item.id === picked[part];
                  return (
                    <Pressable
                      key={item.id}
                      role="radio"
                      aria-checked={on}
                      aria-label={`${item.name} for the ${part}`}
                      onPress={() => onPick(part, item.id)}
                      style={({ pressed }) => [
                        styles.chip,
                        { width: chip, height: chip },
                        on && styles.chipOn,
                        pressed && { opacity: 0.7 },
                      ]}
                    >
                      <Image alt="" source={item.photo} style={{ flex: 1 }} />
                    </Pressable>
                  );
                })}
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.part}>
                {part[0].toUpperCase() + part.slice(1)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Text
          aria-live="polite"
          aria-label={`Materials, ${euros(total)}`}
          maxFontSizeMultiplier={1.15}
          style={styles.total}
        >
          {euros(total)}
        </Text>
        <Button label="See the list" onPress={onList} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1.1,
    paddingBottom: 18,
    paddingHorizontal: EDGE,
    color: colors.ink,
  },
  table: { marginHorizontal: EDGE },
  choices: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 26,
    paddingBottom: 14,
    paddingHorizontal: EDGE - 3,
  },
  choice: { gap: 5 },
  pair: { flexDirection: "row", gap: 2 },
  chip: { minWidth: 44, minHeight: 44, padding: 3, borderWidth: 2, borderColor: "transparent" },
  chipOn: { borderColor: colors.ink },
  part: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    paddingLeft: 4,
    color: colors.muted,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 8,
    paddingHorizontal: EDGE,
  },
  total: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.8,
    color: colors.ink,
  },
});
