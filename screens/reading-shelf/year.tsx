import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { count, MONTHS, type Read, YEAR } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";

const HALVES = [0, 6];

export function YearPage({ reads, onBack }: { reads: Read[]; onBack: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [month, setMonth] = useState(reads[reads.length - 1]?.month ?? 0);
  const size = Math.min(width * 0.36, height * 0.18, 150);

  const stacks = MONTHS.map((_, index) => reads.filter((read) => read.month === index));
  const pages = (stack: Read[]) => stack.reduce((sum, read) => sum + read.pages, 0);
  // The highest stack of the year fills its shelf; every other book is drawn to the same measure.
  const high = Math.min(height * 0.09, 82);
  const scale = high / Math.max(1, ...stacks.map(pages));
  const here = stacks[month] ?? [];

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + 4, paddingBottom: Math.max(insets.bottom, 16) + 8 },
      ]}
    >
      <Back color={colors.ink} onPress={onBack} />
      <View style={styles.sum}>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.number, { fontSize: size, lineHeight: size * 1.08 }]}
        >
          {reads.length}
        </Text>
        <Text role="heading" style={styles.head}>
          books in {YEAR}
          {"\n"}
          {pages(reads).toLocaleString("en-US")} pages
        </Text>
      </View>

      <View role="radiogroup" aria-label="Month">
        {HALVES.map((half) => (
          <View key={half} style={styles.shelf}>
            {stacks.slice(half, half + 6).map((stack, index) => {
              const at = half + index;
              const name = MONTHS[at] ?? "";
              const on = at === month;
              return (
                <Pressable
                  key={name}
                  role="radio"
                  aria-checked={on}
                  aria-label={`${name}, ${count(stack.length, "book")}`}
                  onPress={() => setMonth(at)}
                  style={({ pressed }) => [styles.month, pressed && { opacity: 0.7 }]}
                >
                  <View style={[styles.stack, { height: high }]}>
                    {stack.map((read, order) => (
                      <View
                        key={read.title}
                        style={[
                          styles.book,
                          { height: read.pages * scale, marginLeft: order % 2 === 0 ? 0 : 6 },
                          on && { backgroundColor: colors.paper },
                        ]}
                      >
                        <View style={styles.band} />
                      </View>
                    ))}
                  </View>
                  <View style={styles.board} />
                  <View style={[styles.tag, on && { backgroundColor: colors.ink }]}>
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.tagWord, on && { color: colors.paper }]}
                    >
                      {name.slice(0, 3)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View aria-live="polite" style={styles.list}>
        {here.map((read) => (
          <View key={read.title} style={styles.read}>
            <Text style={styles.title}>{read.title}</Text>
            <Text style={styles.writer}>
              {read.writer}, {read.pages} pages
            </Text>
          </View>
        ))}
        {here.length === 0 && (
          <Text style={styles.writer}>Nothing finished in {MONTHS[month]}.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.coral },
  content: { flexGrow: 1, paddingHorizontal: 24 },
  sum: { flexDirection: "row", alignItems: "flex-end", gap: 14 },
  number: { ...tight, fontFamily: fonts.title, letterSpacing: -5, color: colors.ink },
  head: {
    ...tight,
    flex: 1,
    paddingBottom: 14,
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 25,
    color: colors.ink,
  },
  shelf: { flexDirection: "row", marginTop: 26, marginHorizontal: -4 },
  month: { flex: 1, alignItems: "center" },
  stack: { alignSelf: "stretch", alignItems: "center", justifyContent: "flex-end", gap: 1.5 },
  book: { width: "76%", justifyContent: "center", backgroundColor: colors.ink, borderRadius: 2 },
  band: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 7,
    width: 2,
    backgroundColor: colors.coral,
  },
  board: { alignSelf: "stretch", height: 3, backgroundColor: colors.ink },
  tag: { marginTop: 6, paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4 },
  tagWord: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  list: { gap: 12, marginTop: 30 },
  read: { gap: 1 },
  title: { ...tight, fontFamily: fonts.title, fontSize: 23, lineHeight: 31, color: colors.ink },
  writer: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink },
});
