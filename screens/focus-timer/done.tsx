import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { length } from "./data";
import { WideButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  name: string;
  worked: number;
  total: number;
  onFinished: () => void;
  onMore: () => void;
};

/** The disc is full again, larger than the phone, with the minutes you gave it. */
export function Done({ name, worked, total, onFinished, onMore }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const size = Math.max(width * 1.24, height * 0.62);
  const shown = height * 0.54;
  const grown = useSharedValue(still ? 1 : 0.72);

  useEffect(() => {
    grown.set(withTiming(1, { duration: 560, easing: Easing.out(Easing.cubic) }));
  }, [grown]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: grown.get() }] }));
  const big = Math.min(width * 0.5, height * 0.25);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.top, { height: shown, paddingTop: insets.top }]}>
          <Animated.View
            style={[
              styles.disc,
              {
                width: size,
                height: size,
                left: (width - size) / 2,
                top: shown - size,
                borderRadius: size / 2,
              },
              grow,
            ]}
          />
          <Text
            allowFontScaling={false}
            style={[styles.minutes, { fontSize: big, lineHeight: big }]}
          >
            {worked}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.unit}>
            {worked === 1 ? "minute" : "minutes"} of focus
          </Text>
        </View>
        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {`${name}\nIs it finished?`}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.total}>
            {length(total)} today, all together
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <WideButton label="Not yet" look="quiet" onPress={onMore} />
        <WideButton label="Yes, finished" look="blue" onPress={onFinished} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.eggshell },
  content: { flexGrow: 1 },
  top: { alignItems: "center", justifyContent: "center" },
  disc: { position: "absolute", backgroundColor: colors.poppy },
  minutes: {
    ...tight,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    letterSpacing: -10,
    color: colors.onPoppy,
  },
  unit: { ...tight, fontFamily: fonts.medium, fontSize: 20, color: colors.onPoppy },
  words: { flexGrow: 1, justifyContent: "center", gap: 10, padding: 24 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 31,
    lineHeight: 38,
    letterSpacing: -1.2,
    color: colors.blue,
  },
  total: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  foot: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 10 },
});
