import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { id: Page; name: string }[] = [
  { id: "today", name: "Today" },
  { id: "week", name: "Week" },
  { id: "homework", name: "Homework" },
];

type Props = { page: Page; left: number; onOpen: (page: Page) => void };

/** Three words are enough to find your way. */
export function Tabs({ page, left, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {TABS.map(({ id, name }) => {
        const on = id === page;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={on}
            aria-label={id === "homework" ? `Homework, ${left} to do` : name}
            onPress={() => onOpen(id)}
            style={({ pressed }) => [styles.tab, on && styles.on, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={[styles.name, on && styles.nameOn]}>
              {name}
              {id === "homework" && left > 0 ? ` ${left}` : ""}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", gap: 28, paddingHorizontal: 20 },
  tab: {
    minWidth: 48,
    minHeight: 52,
    justifyContent: "center",
    borderTopWidth: 4,
    borderTopColor: "transparent",
  },
  on: { borderTopColor: colors.ink },
  name: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.muted },
  nameOn: { fontFamily: fonts.strong, color: colors.ink },
});
