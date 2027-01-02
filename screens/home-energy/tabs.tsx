import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { page: Page; word: string }[] = [
  { page: "now", word: "Now" },
  { page: "day", word: "Day" },
  { page: "month", word: "Month" },
];

/** The three pages as plain words at the top; the open one is the page's title. */
export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const dark = page === "now";
  return (
    <View role="tablist" style={[styles.row, { paddingTop: insets.top + 4 }]}>
      {TABS.map((tab) => {
        const open = tab.page === page;
        const color = open
          ? dark
            ? colors.onEvening
            : colors.ink
          : dark
            ? colors.onEveningSoft
            : colors.inkSoft;
        return (
          <Pressable
            key={tab.page}
            role="tab"
            aria-selected={open}
            onPress={() => onPage(tab.page)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.5 }]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.word, { color }, open && { fontFamily: fonts.strong }]}
            >
              {tab.word}
            </Text>
            <View style={[styles.under, open && { backgroundColor: color }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12, paddingHorizontal: 14 },
  tab: { minWidth: 48, minHeight: 48, justifyContent: "center", paddingHorizontal: 10 },
  word: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24 },
  under: { height: 3, marginTop: 3 },
});
