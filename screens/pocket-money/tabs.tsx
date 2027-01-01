import { BrushCleaning, type LucideIcon, Star, Wallet } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { id: Page; name: string; icon: LucideIcon }[] = [
  { id: "purse", name: "Purse", icon: Wallet },
  { id: "wish", name: "Wish", icon: Star },
  { id: "jobs", name: "Jobs", icon: BrushCleaning },
];

export function Tabs({ page, onOpen }: { page: Page; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 8, 8) }]}>
      {TABS.map(({ id, name, icon: Icon }) => {
        const on = id === page;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(id)}
            style={({ pressed }) => [styles.tab, on && styles.on, pressed && { opacity: 0.7 }]}
          >
            <Icon size={23} strokeWidth={2.6} color={on ? colors.white : colors.muted} />
            <Text maxFontSizeMultiplier={1.15} style={[styles.name, on && styles.nameOn]}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: colors.white,
  },
  tab: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 25,
  },
  on: { backgroundColor: colors.ink },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.muted },
  nameOn: { color: colors.white },
});
