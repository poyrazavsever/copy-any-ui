import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { goodOf, type Item, ME, make, USUAL, type Usual, WEEK } from "./data";
import { Lane } from "./lane";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  list: Item[];
  onAdd: (items: Item[]) => void;
  onRemove: (good: string) => void;
  onBack: () => void;
};

/** What you buy every week, and how far it gets you towards the next shop. */
export function UsualPage({ list, onAdd, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const lineOf = (one: Usual) => list.find((item) => item.good === one.id);
  const isShort = (one: Usual) => one.left < WEEK && !lineOf(one);
  // What is missing comes first. The order holds while you add, so nothing jumps.
  const [order] = useState(() => [...USUAL].sort((a, b) => +isShort(b) - +isShort(a)));
  const missing = order.filter(isShort);
  const size = Math.min(width * 0.108, height * 0.056, 44);
  const fresh = (one: Usual) => make(goodOf(one.id), one.count, ME);

  return (
    <View style={styles.page}>
      <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
        <Back onPress={onBack} />
      </View>
      <ScrollView style={styles.fill} contentContainerStyle={styles.content}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.06 }]}
        >
          {missing.length
            ? `${missing.length} won't last\nuntil Saturday`
            : "All good\nuntil Saturday"}
        </Text>
        <View style={styles.ends}>
          <Text style={styles.end}>Today</Text>
          <Text style={styles.end}>Saturday</Text>
        </View>
        {order.map((one, index) => {
          const line = lineOf(one);
          return (
            <Lane
              key={one.id}
              one={one}
              index={index}
              state={line ? (line.done ? "basket" : "list") : "off"}
              onPress={() => (line ? onRemove(one.id) : onAdd([fresh(one)]))}
            />
          );
        })}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {missing.length ? (
          <Button
            word={missing.length > 1 ? `Add all ${missing.length}` : "Add it"}
            onPress={() => onAdd(missing.map(fresh))}
          />
        ) : (
          <Button word="Back to the list" onPress={onBack} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  fill: { flex: 1 },
  top: { paddingHorizontal: 24 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 20 },
  title: {
    ...tight,
    paddingTop: 6,
    fontFamily: fonts.bold,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  ends: {
    flexDirection: "row",
    justifyContent: "space-between",
    // The days end where the lanes end, before the buttons.
    paddingRight: 60,
    paddingTop: 22,
    paddingBottom: 10,
  },
  end: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  foot: { paddingTop: 12, paddingHorizontal: 16, backgroundColor: colors.white },
});
