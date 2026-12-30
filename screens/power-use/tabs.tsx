import { type LucideIcon, Plug, Sun } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { id: Page; name: string; Icon: LucideIcon }[] = [
  { id: "today", name: "Today", Icon: Sun },
  { id: "devices", name: "Devices", Icon: Plug },
];

export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 6, 6) }]}>
      {TABS.map(({ id, name, Icon }) => {
        const color = id === page ? colors.sun : colors.muted;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={id === page}
            aria-label={name}
            onPress={() => onPage(id)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Icon size={23} strokeWidth={2} color={color} />
            <Text maxFontSizeMultiplier={1.2} style={[styles.word, { color }]}>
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
    borderTopWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.night,
  },
  tab: {
    flex: 1,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 17 },
});
