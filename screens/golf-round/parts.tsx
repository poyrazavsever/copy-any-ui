import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

const TABS = [
  { id: "hole", name: "Hole" },
  { id: "card", name: "Card" },
  { id: "round", name: "Round" },
] as const;

type Page = (typeof TABS)[number]["id"];

/** The three pages, along the top of each. */
export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const color = page === "hole" ? colors.white : colors.ink;
  return (
    <View role="tablist" style={[styles.tabs, { paddingTop: insets.top }]}>
      {TABS.map((tab) => (
        <Pressable
          key={tab.id}
          role="tab"
          aria-selected={tab.id === page}
          onPress={() => onPage(tab.id)}
          style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
        >
          <View>
            <Text maxFontSizeMultiplier={1.3} style={[styles.name, { color }]}>
              {tab.name}
            </Text>
            <View style={[styles.mark, tab.id === page && { backgroundColor: color }]} />
          </View>
        </Pressable>
      ))}
    </View>
  );
}

type ButtonProps = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      disabled={off}
      aria-disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.redDeep }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 24, paddingHorizontal: 20 },
  tab: { minWidth: 44, minHeight: 48, flexDirection: "row", alignItems: "center" },
  name: { ...tight, fontFamily: fonts.narrow, fontSize: 21, lineHeight: 26 },
  mark: { height: 3, marginTop: 2 },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.red,
    borderRadius: 6,
  },
  word: {
    ...tight,
    fontFamily: fonts.narrow,
    fontSize: 23,
    lineHeight: 28,
    textAlign: "center",
    color: colors.white,
  },
});
