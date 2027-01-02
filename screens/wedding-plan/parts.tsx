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
import { colors, fonts, tight } from "./theme";

type TabsProps<Name extends string> = {
  tabs: { id: Name; word: string }[];
  open: Name;
  onRed: boolean;
  onWhite: boolean;
  onOpen: (tab: Name) => void;
};

/** Three words on the colour of the page; the open one lies on a petal. */
export function Tabs<Name extends string>({ tabs, open, onRed, onWhite, onOpen }: TabsProps<Name>) {
  const insets = useSafeAreaInsets();
  const petal = onWhite ? colors.lilac : colors.white;
  return (
    <View role="tablist" style={[styles.tabs, { paddingBottom: Math.max(insets.bottom - 6, 8) }]}>
      {tabs.map(({ id, word }) => {
        const here = id === open;
        return (
          <Pressable
            key={id}
            role="tab"
            aria-selected={here}
            onPress={() => onOpen(id)}
            style={({ pressed }) => [
              styles.tab,
              here && { backgroundColor: petal },
              pressed && { opacity: 0.6 },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[
                styles.tabWord,
                { color: here ? colors.poppy : onRed ? colors.onPoppy : colors.muted },
              ]}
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
  return <Animated.View style={[{ flex: 1 }, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 4, paddingHorizontal: 16, paddingTop: 8 },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  tabWord: { ...tight, fontFamily: fonts.strong, fontSize: 15 },
});
