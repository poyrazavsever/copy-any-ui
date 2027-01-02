import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { page: Page; word: string }[] = [
  { page: "evening", word: "Evening" },
  { page: "morning", word: "Morning" },
  { page: "habits", word: "Habits" },
];

export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const light = page === "morning";
  return (
    <View role="tablist" style={[styles.row, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((tab) => {
        const open = tab.page === page;
        return (
          <Pressable
            key={tab.page}
            role="tab"
            aria-selected={open}
            onPress={() => onPage(tab.page)}
            style={({ pressed }) => [
              styles.tab,
              open && { backgroundColor: light ? colors.morningDeep : colors.face },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.word,
                { color: light ? colors.inkSoft : colors.paleSoft },
                open && { fontFamily: fonts.bold, color: light ? colors.ink : colors.pale },
              ]}
            >
              {tab.word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", paddingHorizontal: 24, paddingTop: 8 },
  tab: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 23,
  },
  word: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
});
