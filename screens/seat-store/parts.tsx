import { Armchair, Heart, Minus, Plus } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type TabsProps = { at: "shop" | "saved"; saved: number; onGo: (page: "shop" | "saved") => void };

/** Shop and saved list, always one tap apart. */
export function Tabs({ at, saved, onGo }: TabsProps) {
  const insets = useSafeAreaInsets();
  const tabs = [
    { id: "shop" as const, name: "Shop", Icon: Armchair },
    { id: "saved" as const, name: saved ? `Saved ${saved}` : "Saved", Icon: Heart },
  ];
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 6) }]}>
      {tabs.map(({ id, name, Icon }) => {
        const color = id === at ? colors.ink : colors.muted;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={id === at}
            onPress={() => onGo(id)}
            style={styles.tab}
          >
            <Icon size={24} strokeWidth={id === at ? 2.4 : 1.8} color={color} />
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.tabText, { color }, id === at && { fontFamily: fonts.bold }]}
            >
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function RoundButton({
  label,
  onPress,
  children,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, pressed && { opacity: 0.6 }]}
    >
      {children}
    </Pressable>
  );
}

type StepperProps = { name: string; count: number; least: number; onCount: (n: number) => void };

export function Stepper({ name, count, least, onCount }: StepperProps) {
  return (
    <View style={styles.stepper}>
      <RoundButton
        label={count > 1 ? `One ${name} less` : `Remove ${name}`}
        onPress={() => onCount(Math.max(count - 1, least))}
      >
        <Minus size={20} color={count > least ? colors.ink : colors.muted} />
      </RoundButton>
      <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
        {count}
      </Text>
      <RoundButton label={`One ${name} more`} onPress={() => onCount(Math.min(count + 1, 12))}>
        <Plus size={20} color={colors.ink} />
      </RoundButton>
    </View>
  );
}

export function MainButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [styles.main, pressed && { backgroundColor: "#3C4D43" }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.mainText}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: "row",
    paddingTop: 6,
    borderTopWidth: 1,
    borderColor: colors.bar,
    backgroundColor: colors.page,
  },
  tab: {
    flex: 1,
    minHeight: 48,
    flexDirection: "row",
    gap: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: { ...tight, fontFamily: fonts.body, fontSize: 17 },
  round: { width: 46, height: 48, alignItems: "center", justifyContent: "center" },
  stepper: { flexDirection: "row", alignItems: "center" },
  count: {
    ...tight,
    minWidth: 22,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.ink,
  },
  main: {
    minHeight: 58,
    paddingHorizontal: 22,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  mainText: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onInk },
});
