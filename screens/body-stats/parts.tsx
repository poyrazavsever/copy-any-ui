import { Activity, House, Moon } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type Name = "today" | "sleep" | "heart";
const TABS: { id: Name; label: string; Icon: typeof House }[] = [
  { id: "today", label: "Today", Icon: House },
  { id: "sleep", label: "Sleep", Icon: Moon },
  { id: "heart", label: "Heart", Icon: Activity },
];

export function TabBar({ page, onOpen }: { page: Name; onOpen: (page: Name) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 6, 8) }]}>
      {TABS.map(({ id, label, Icon }) => {
        const color = id === page ? colors.text : colors.muted;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-label={label}
            aria-selected={id === page}
            onPress={() => id !== page && onOpen(id)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Icon size={24} strokeWidth={id === page ? 2.4 : 1.8} color={color} />
            <Text maxFontSizeMultiplier={1.2} style={[styles.tabWord, { color }]}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A page that fills the phone and scrolls only when it has to. */
export function Sheet({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <ScrollView
      contentContainerStyle={[styles.sheet, { paddingTop: insets.top + (height < 640 ? 14 : 28) }]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", paddingTop: 8, backgroundColor: colors.bar },
  tab: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", gap: 4 },
  tabWord: { ...tight, fontFamily: fonts.medium, fontSize: 13 },
  sheet: { flexGrow: 1, paddingBottom: 20 },
});
