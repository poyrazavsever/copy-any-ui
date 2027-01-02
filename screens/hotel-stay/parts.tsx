import { type ReactNode, useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, radius, tight } from "./theme";

type ButtonProps = { word: string; label?: string; outline?: boolean; onPress: () => void };

/** The brass button. The outline one takes something back. Both sit on olive. */
export function Button({ word, label, outline, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-label={label ?? word}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outline && styles.outline,
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.buttonWord, outline && { color: colors.onOlive }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

type TabsProps<Name extends string> = {
  tabs: { id: Name; word: string }[];
  open: Name;
  dark: boolean;
  onOpen: (tab: Name) => void;
};

/** Three words and a brass line over the open one. */
export function Tabs<Name extends string>({ tabs, open, dark, onOpen }: TabsProps<Name>) {
  const insets = useSafeAreaInsets();
  return (
    <View
      role="tablist"
      style={[
        styles.tabs,
        { paddingBottom: insets.bottom, borderTopColor: dark ? colors.edge : colors.line },
        { backgroundColor: dark ? colors.olive : colors.sand },
      ]}
    >
      {tabs.map(({ id, word }) => {
        const here = id === open;
        const strong = dark ? colors.onOlive : colors.ink;
        const quiet = dark ? colors.quiet : colors.muted;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={here}
            onPress={() => onOpen(id)}
            style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
          >
            {here && <View style={styles.mark} />}
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.tabWord, { color: here ? strong : quiet }]}
            >
              {word}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A page slides in a little from the side its tab is on. Give it the page name as `key`. */
export function PageTurn({ way, children }: { way: number; children: ReactNode }) {
  const still = useReducedMotion();
  const at = useSharedValue(way === 0 || still ? 1 : 0);
  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);
  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 36 }],
  }));
  return <Animated.View style={[styles.page, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  button: {
    minHeight: 54,
    minWidth: 96,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 22,
    backgroundColor: colors.brass,
    borderWidth: 1,
    borderColor: colors.brass,
    borderRadius: radius,
  },
  outline: { backgroundColor: "transparent", borderColor: colors.quiet },
  buttonWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.onBrass },
  tabs: { flexDirection: "row", paddingHorizontal: 12, borderTopWidth: 1 },
  tab: { flex: 1, height: 56, alignItems: "center", justifyContent: "center" },
  mark: { position: "absolute", top: -1, width: 44, height: 3, backgroundColor: colors.brass },
  tabWord: { ...tight, fontFamily: fonts.strong, fontSize: 15 },
});
