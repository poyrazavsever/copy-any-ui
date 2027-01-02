import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import type { Page } from "./index";
import { colors, fonts, tight } from "./theme";

/** A tennis ball with its white seam. */
export function TennisBall({ size }: { size: number }) {
  return (
    <Svg aria-hidden width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={12} fill={colors.ball} />
      <Path
        d="M4.2 3.5C9 7.5 9 16.5 4.2 20.5M19.8 3.5C15 7.5 15 16.5 19.8 20.5"
        fill="none"
        stroke={colors.seam}
        strokeWidth={2}
      />
    </Svg>
  );
}

const TABS: { id: Page; name: string }[] = [
  { id: "point", name: "Court" },
  { id: "match", name: "Match" },
  { id: "season", name: "Season" },
];

/** The ball rolls to the page you are on. */
export function Tabs({ page, onPage }: { page: Page; onPage: (page: Page) => void }) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const index = TABS.findIndex((tab) => tab.id === page);
  const [width, setWidth] = useState(0);
  const at = useSharedValue(index);

  useEffect(() => {
    at.set(still ? index : withTiming(index, { duration: 320 }));
  }, [at, index, still]);

  const third = width / TABS.length;
  const roll = useAnimatedStyle(() => ({
    transform: [{ translateX: third * (at.get() + 0.5) - 6 }, { rotate: `${at.get() * 360}deg` }],
  }));
  return (
    <View
      role="tablist"
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.tabs, { paddingBottom: insets.bottom }]}
    >
      {TABS.map((tab) => (
        <Pressable
          key={tab.id}
          role="tab"
          aria-selected={tab.id === page}
          onPress={() => onPage(tab.id)}
          style={({ pressed }) => [styles.tab, pressed && { opacity: 0.6 }]}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.tabName, tab.id === page && { color: colors.white }]}
          >
            {tab.name}
          </Text>
        </Pressable>
      ))}
      {width > 0 && (
        <Animated.View style={[styles.roll, roll]}>
          <TennisBall size={12} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: "row", backgroundColor: colors.deep },
  tab: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingTop: 24,
    paddingBottom: 10,
  },
  tabName: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 21,
    color: colors.onGreenMuted,
  },
  roll: { position: "absolute", left: 0, top: 9, pointerEvents: "none" },
});
