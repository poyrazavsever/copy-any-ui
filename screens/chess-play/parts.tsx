import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { fonts, type Look, tight } from "./theme";

const TABS: { page: Page; word: string }[] = [
  { page: "board", word: "Board" },
  { page: "moves", word: "Moves" },
  { page: "learn", word: "Learn" },
];
export const TABS_HEIGHT = 58;

/** Three words along the bottom. The open page is the one with the bar over it. */
export function Tabs({
  page,
  look,
  onOpen,
}: {
  page: Page;
  look: Look;
  onOpen: (p: Page) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { marginBottom: insets.bottom }]}>
      {TABS.map((tab) => {
        const on = tab.page === page;
        return (
          <Pressable
            key={tab.page}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(tab.page)}
            style={({ pressed }) => [
              styles.tab,
              { borderTopColor: on ? look.ink : look.quiet },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.word, { color: on ? look.ink : look.soft }]}
            >
              {tab.word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type ButtonProps = {
  word: string;
  look: Look;
  quiet?: boolean;
  off?: boolean;
  icon?: ReactNode;
  onPress: () => void;
};

export function Button({ word, look, quiet, off, icon, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: quiet ? look.quiet : look.ink },
        (pressed || off) && { opacity: off ? 0.45 : 0.75 },
      ]}
    >
      {icon}
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.buttonWord, { color: quiet ? look.ink : look.onInk }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: { height: TABS_HEIGHT, flexDirection: "row", gap: 6, paddingHorizontal: 20 },
  tab: { flex: 1, justifyContent: "center", borderTopWidth: 2 },
  word: { ...tight, fontFamily: fonts.narrow, fontSize: 23, lineHeight: 28 },
  button: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  buttonWord: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
});
