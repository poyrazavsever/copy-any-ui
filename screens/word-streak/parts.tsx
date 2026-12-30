import { CalendarDays, GalleryVerticalEnd, type LucideIcon, Rabbit } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { page: Page; label: string; Icon: LucideIcon }[] = [
  { page: "lesson", label: "Words", Icon: GalleryVerticalEnd },
  { page: "streak", label: "Streak", Icon: CalendarDays },
  { page: "friends", label: "Friends", Icon: Rabbit },
];

export function TabBar({ page, onOpen }: { page: Page; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 8, 8) }]}>
      {TABS.map(({ page: name, label, Icon }) => {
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
            <Icon size={21} strokeWidth={2.1} color={on ? colors.paper : colors.inkSoft} />
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.label, { color: on ? colors.paper : colors.inkSoft }]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
    >
      <Text maxFontSizeMultiplier={1.4} style={styles.word}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    paddingTop: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.paper,
  },
  tab: {
    flex: 1,
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 12,
  },
  label: { ...tight, fontFamily: fonts.medium, fontSize: 14 },
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.ink,
    borderRadius: 14,
  },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.paper },
});
