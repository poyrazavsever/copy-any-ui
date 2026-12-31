import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import type { Kind } from "./data";
import { day, fonts, night, tight } from "./theme";

const MARKS: Record<Kind | "awake", string> = {
  sleep: "M18 4A12 12 0 1 0 26 19A10 10 0 0 1 18 4Z",
  feed: "M12 2H18L19 7H20Q23 9 23 13V25Q23 28 20 28H10Q7 28 7 25V13Q7 9 10 7H11Z",
  nappy:
    "M2 6H28V14C23 14 21 17 21 21Q21 25 17 25H13Q9 25 9 21C9 17 7 14 2 14ZM5 9V11H9V9ZM21 9V11H25V9Z",
  awake: "M15 1V5M15 25V29M1 15H5M25 15H29M5 5L8 8M22 22L25 25M5 25L8 22M22 8L25 5",
};

/** Moon, bottle, nappy, and a sun for waking up. */
export function Mark({ kind, size, color }: { kind: Kind | "awake"; size: number; color: string }) {
  const sun = kind === "awake";
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30" aria-hidden>
      {sun && <Circle cx={15} cy={15} r={7} fill={color} />}
      <Path
        d={MARKS[kind]}
        fill={sun ? "none" : color}
        stroke={color}
        strokeWidth={sun ? 3 : 0.5}
        fillRule="evenodd"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const TABS = [
  { page: "now", word: "Now" },
  { page: "day", word: "Day" },
  { page: "week", word: "Week" },
] as const;

type Name = (typeof TABS)[number]["page"];

export function Tabs({ page, onOpen }: { page: Name; onOpen: (page: Name) => void }) {
  const insets = useSafeAreaInsets();
  const dark = page === "now";
  return (
    <View role="tablist" style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 8, 8) }]}>
      {TABS.map((tab) => {
        const on = tab.page === page;
        return (
          <Pressable
            key={tab.page}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(tab.page)}
            style={[styles.tab, on && { backgroundColor: dark ? night.bar : day.band }]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[
                styles.word,
                { color: dark ? night.quiet : day.quiet },
                on && { color: dark ? night.text : day.ink },
              ]}
            >
              {tab.word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", gap: 6, paddingHorizontal: 16, paddingTop: 8 },
  tab: {
    flex: 1,
    minHeight: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18 },
});
