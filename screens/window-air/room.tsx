import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { advice, isStuffy, show } from "./air";
import type { Room } from "./data";
import { Sash } from "./sash";
import { colors, fonts, tight } from "./theme";

type Props = { room: Room; now: number; onOpen: (open: number) => void };

/** The window of one room. The wall around it turns orange while the air is bad. */
export function RoomPage({ room, now, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const stuffy = isStuffy(room);
  const bad = useSharedValue(stuffy ? 1 : 0);
  const [state, action] = advice(room, now);
  const big = Math.min(width * 0.265, height * 0.135);

  useEffect(() => {
    bad.set(still ? Number(stuffy) : withTiming(Number(stuffy), { duration: 900 }));
  }, [stuffy, still, bad]);
  const wall = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(bad.get(), [0, 1], [colors.wall, colors.bad]),
  }));

  return (
    <Animated.View style={[styles.page, wall]}>
      <ScrollView alwaysBounceVertical={false} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.top, { paddingTop: insets.top + (height < 640 ? 8 : 14) }]}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {room.name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.damp}>
            {Math.round(room.humidity)}% humidity
          </Text>
        </View>
        <View style={styles.frame}>
          <View style={styles.pane}>
            <View style={styles.reading}>
              <Text
                maxFontSizeMultiplier={1}
                style={[styles.ppm, { fontSize: big, lineHeight: big * 1.08 }]}
              >
                {show(room.ppm)}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.unit}>
                ppm
              </Text>
            </View>
            <View aria-live="polite">
              <Text maxFontSizeMultiplier={1.2} style={styles.state}>
                {state}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.action}>
                {action}
              </Text>
            </View>
          </View>
          <Sash open={room.open} onOpen={onOpen} />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 12,
    paddingHorizontal: 22,
    paddingBottom: 14,
  },
  title: { ...tight, fontFamily: fonts.strong, fontSize: 27, lineHeight: 34, color: colors.ink },
  damp: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  frame: {
    flexGrow: 1,
    marginHorizontal: 14,
    padding: 12,
    paddingBottom: 0,
    backgroundColor: colors.frame,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  /** The upper pane never moves. The sash goes up behind it. */
  pane: {
    zIndex: 1,
    flexGrow: 1,
    flexBasis: 0,
    minHeight: 190,
    justifyContent: "space-between",
    gap: 8,
    padding: 16,
    backgroundColor: colors.glass,
    borderRadius: 4,
  },
  reading: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  ppm: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  unit: { ...tight, fontFamily: fonts.body, fontSize: 20, color: colors.ink },
  state: { ...tight, fontFamily: fonts.strong, fontSize: 28, lineHeight: 34, color: colors.ink },
  action: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.ink },
});
