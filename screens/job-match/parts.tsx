import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type MainProps = { label: string; dark?: boolean; onPress: () => void };

export function Main({ label, dark, onPress }: MainProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.main,
        dark && { backgroundColor: colors.ink },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.mainWord, dark && { color: colors.white }]}>
        {label}
      </Text>
    </Pressable>
  );
}

type TabsProps = { page: "jobs" | "sent"; sent: number; onOpen: (page: "jobs" | "sent") => void };

/** Two words at the bottom, a green line above the one you are on. */
export function Tabs({ page, sent, onOpen }: TabsProps) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 6, 4) }]}>
      {(["jobs", "sent"] as const).map((name) => {
        const on = name === page;
        return (
          <Pressable
            key={name}
            role="tab"
            aria-selected={on}
            onPress={() => onOpen(name)}
            style={[styles.tab, on && { borderTopColor: colors.green }]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.tabWord, on && { color: colors.ink, fontFamily: fonts.bold }]}
            >
              {name === "jobs" ? "Jobs" : `Sent ${sent}`}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  main: {
    minHeight: 58,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  mainWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  tabs: { flexDirection: "row", backgroundColor: colors.white },
  tab: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    borderTopWidth: 4,
    borderTopColor: colors.white,
  },
  tabWord: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
});
