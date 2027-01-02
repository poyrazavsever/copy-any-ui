import { type LucideIcon, Route, WholeWord } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type IconProps = { icon: LucideIcon; label: string; color: string; onPress: () => void };

export function IconButton({ icon: Icon, label, color, onPress }: IconProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.6 }]}
    >
      <Icon size={26} strokeWidth={2.3} color={color} />
    </Pressable>
  );
}

type ButtonProps = { label: string; fill: string; color: string; onPress: () => void };

export function Button({ label, fill, color, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: fill },
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const TABS = [
  { id: "trip", name: "Trip", icon: Route },
  { id: "words", name: "Words", icon: WholeWord },
] as const;

type TabsProps = { open: "trip" | "words"; onOther: () => void };

/** The two places of the app. A scene covers them while you are in it. */
export function Tabs({ open, onOther }: TabsProps) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {TABS.map(({ id, name, icon: Icon }) => {
        const on = id === open;
        const color = on ? colors.chilli : colors.muted;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={on}
            onPress={on ? undefined : onOther}
            style={({ pressed }) => [styles.tab, pressed && !on && { opacity: 0.6 }]}
          >
            <Icon size={24} strokeWidth={2.3} color={color} />
            <Text maxFontSizeMultiplier={1.3} style={[styles.tabName, { color }]}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 26,
    borderRadius: 14,
  },
  label: { ...tight, fontFamily: fonts.heavy, fontSize: 18, lineHeight: 24 },
  tabs: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.paper,
  },
  tab: {
    flex: 1,
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  tabName: { ...tight, fontFamily: fonts.bold, fontSize: 16 },
});
