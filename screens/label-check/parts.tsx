import { Check, type LucideIcon, Package, ReceiptText, UserRound, X } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; off?: boolean; onPress: () => void };

export function Button({ word, off = false, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.button, off && styles.off, pressed && { opacity: 0.8 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, off && { color: colors.muted }]}>
        {word}
      </Text>
    </Pressable>
  );
}

type IconButtonProps = { icon: LucideIcon; label: string; colour?: string; onPress: () => void };

export function IconButton({ icon: Icon, label, colour, onPress }: IconButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.icon, pressed && { opacity: 0.5 }]}
    >
      <Icon size={24} strokeWidth={2.2} color={colour ?? colors.ink} />
    </Pressable>
  );
}

/** The cross or the tick that always stands beside red and green. */
export function Sign({ fine, size }: { fine: boolean; size: number }) {
  const Icon = fine ? Check : X;
  return (
    <View
      aria-hidden
      style={[
        styles.sign,
        { width: size, height: size, borderRadius: size / 2 },
        { backgroundColor: fine ? colors.green : colors.red },
      ]}
    >
      <Icon size={size * 0.64} strokeWidth={3.6} color={colors.paper} />
    </View>
  );
}

const TABS = [
  { page: "label", word: "Label", icon: ReceiptText },
  { page: "mine", word: "Mine", icon: UserRound },
  { page: "shelf", word: "Shelf", icon: Package },
] as const;

type TabPage = (typeof TABS)[number]["page"];

export function Tabs({ page, onPage }: { page: string; onPage: (page: TabPage) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 8, 4) }]}>
      {TABS.map(({ page: name, word, icon: Icon }) => {
        const on = name === page;
        return (
          <Pressable
            key={name}
            role="tab"
            aria-selected={on}
            aria-label={word}
            onPress={() => onPage(name)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            <Icon size={23} strokeWidth={on ? 2.6 : 2} color={on ? colors.currant : colors.muted} />
            <Text maxFontSizeMultiplier={1.2} style={[styles.tabWord, on && styles.tabOn]}>
              {word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.currant,
    borderRadius: 10,
  },
  off: { backgroundColor: colors.pale },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.paper },
  icon: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  sign: { alignItems: "center", justifyContent: "center" },
  tabs: {
    flexDirection: "row",
    paddingHorizontal: 12,
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  tab: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 4 },
  tabWord: { ...tight, fontFamily: fonts.body, fontSize: 13, color: colors.muted },
  tabOn: { fontFamily: fonts.strong, color: colors.currant },
});
