import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { page: Page; label: string }[] = [
  { page: "today", label: "Today" },
  { page: "week", label: "Week" },
];

/** The two pages, at the top where the title would be. */
export function Tabs({ page, onOpen }: { page: Page; onOpen: (page: Page) => void }) {
  return (
    <View role="tablist" style={styles.tabs}>
      {TABS.map(({ page: name, label }) => {
        const on = name === page;
        return (
          <Pressable
            key={name}
            role="tab"
            aria-label={label}
            aria-selected={on}
            onPress={() => !on && onOpen(name)}
            style={[styles.tab, on && { backgroundColor: colors.ink }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={[styles.label, on && { color: colors.white }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 4, paddingHorizontal: 20 },
  tab: { minHeight: 44, justifyContent: "center", paddingHorizontal: 18, borderRadius: 22 },
  label: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 23, color: colors.ink },
});
