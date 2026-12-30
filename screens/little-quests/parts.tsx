import { Flag, type LucideIcon, Star, Trophy, UsersRound } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

const TABS: { page: Page; label: string; Icon: LucideIcon }[] = [
  { page: "quests", label: "Quest", Icon: Flag },
  { page: "crew", label: "Crew", Icon: UsersRound },
  { page: "ranks", label: "Ranks", Icon: Trophy },
];

export function TabBar({ page, onOpen }: { page: Page; onOpen: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 8, 6) }]}>
      {TABS.map(({ page: name, label, Icon }) => {
        const on = name === page;
        return (
          <Pressable
            key={name}
            role="tab"
            aria-label={label}
            aria-selected={on}
            onPress={() => !on && onOpen(name)}
            style={styles.tab}
          >
            <Icon size={23} strokeWidth={2} color={on ? colors.orange : colors.muted} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.label, { color: on ? colors.orange : colors.muted }]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stars({ count, size = 17 }: { count: number; size?: number }) {
  return (
    <View aria-label={`${count} stars`} style={styles.stars}>
      <Star size={size + 1} color={colors.orange} fill={colors.orange} />
      <Text maxFontSizeMultiplier={1.3} style={[styles.count, { fontSize: size }]}>
        {count}
      </Text>
    </View>
  );
}

export function MainButton({
  label,
  off = false,
  onPress,
}: {
  label: string;
  off?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        off && styles.quiet,
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text maxFontSizeMultiplier={1.4} style={[styles.word, off && { color: colors.cream }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", paddingTop: 6, backgroundColor: colors.bar },
  tab: { flex: 1, minHeight: 52, alignItems: "center", justifyContent: "center", gap: 4 },
  label: { ...tight, fontFamily: fonts.medium, fontSize: 13 },
  stars: { flexDirection: "row", alignItems: "center", gap: 6 },
  count: {
    ...tight,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
  button: {
    minHeight: 58,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
    borderRadius: 18,
  },
  quiet: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.cream },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.onOrange },
});
