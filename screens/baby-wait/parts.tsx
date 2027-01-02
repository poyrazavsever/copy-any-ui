import { Activity, Backpack, Ruler } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { page: Page; name: string; Icon: typeof Ruler }[] = [
  { page: "week", name: "Week", Icon: Ruler },
  { page: "plan", name: "Plan", Icon: Backpack },
  { page: "count", name: "Count", Icon: Activity },
];

export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {TABS.map(({ page: one, name, Icon }) => {
        const on = one === page;
        return (
          <Pressable
            key={one}
            role="tab"
            aria-selected={on}
            aria-label={name}
            onPress={() => onPage(one)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Icon size={23} strokeWidth={on ? 2.3 : 1.7} color={on ? colors.plum : colors.muted} />
            <Text maxFontSizeMultiplier={1.2} style={[styles.tabName, on && styles.tabOn]}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Title({ text }: { text: string }) {
  return (
    <Text role="heading" maxFontSizeMultiplier={1.25} style={styles.title}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.white,
  },
  tab: { flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", gap: 3 },
  tabName: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 17,
    color: colors.muted,
  },
  tabOn: { fontFamily: fonts.bold, color: colors.plum },
  title: {
    ...tight,
    fontFamily: fonts.title,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.6,
    color: colors.plum,
  },
});
