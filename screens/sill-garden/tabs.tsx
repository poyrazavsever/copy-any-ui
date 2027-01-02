import { CalendarDays, Sprout } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

const TABS = [
  { page: "sill", word: "Sill", icon: Sprout },
  { page: "week", word: "Week", icon: CalendarDays },
] as const;

type Props = { page: "sill" | "week"; onGo: (page: "sill" | "week") => void };

export function Tabs({ page, onGo }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(bottom - 8, 4) }]}>
      {TABS.map(({ page: to, word, icon: Icon }) => {
        const here = to === page;
        const color = here ? colors.ink : colors.muted;
        return (
          <Pressable
            key={to}
            role="tab"
            aria-label={word}
            aria-selected={here}
            onPress={() => !here && onGo(to)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Icon size={24} strokeWidth={here ? 2.4 : 1.9} color={color} />
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.word, { color, fontFamily: here ? fonts.display : fonts.body }]}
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
  bar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.wall,
  },
  tab: {
    flex: 1,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  word: { ...tight, fontSize: 16 },
});
