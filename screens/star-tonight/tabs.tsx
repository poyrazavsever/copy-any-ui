import { type LucideIcon, Moon, Route, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { fonts, tight, useLook } from "./theme";

const TABS: { page: Page; word: string; icon: LucideIcon }[] = [
  { page: "sky", word: "Sky", icon: Sparkles },
  { page: "find", word: "Find", icon: Route },
  { page: "night", word: "Night", icon: Moon },
];

export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const look = useLook();
  return (
    <View
      role="tablist"
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom - 6, 8), borderColor: look.raised },
      ]}
    >
      {TABS.map(({ page: to, word, icon: Icon }) => {
        const color = to === page ? look.ice : look.muted;
        return (
          <Pressable
            key={to}
            role="tab"
            aria-selected={to === page}
            onPress={() => onPage(to)}
            style={styles.tab}
          >
            <Icon size={22} strokeWidth={to === page ? 2 : 1.5} color={color} />
            <Text
              maxFontSizeMultiplier={1.15}
              style={[styles.word, { color }, to === page && { fontFamily: fonts.strong }]}
            >
              {word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", paddingTop: 6, borderTopWidth: 1 },
  tab: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", gap: 3 },
  word: { ...tight, fontFamily: fonts.body, fontSize: 14 },
});
