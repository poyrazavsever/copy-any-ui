import { Image } from "expo-image";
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
import { DROP, type Shell } from "./data";
import { Clock, MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import type { Phase } from "./use-line";

type Props = {
  phase: Phase;
  held: number;
  shell: Shell;
  size: string;
  onBuy: () => void;
  onAgain: () => void;
  onBack: () => void;
};

/** Red from the bottom to the top: the jacket is held for you, bought, or gone to the next one. */
export function Yours({ phase, held, shell, size, onBuy, onAgain, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const up = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    up.set(still ? 1 : withTiming(1, { duration: 620, easing: Easing.bezier(0.7, 0, 0.15, 1) }));
  }, [still, up]);
  const rise = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - up.get()) * height }],
  }));

  const big = Math.min((width - 40) / 4.6, height * 0.12);
  const what = `${DROP.word} shell, ${shell.name.toLowerCase()}, size ${size}.`;
  const words = {
    yours: ["Yours for", what],
    bought: ["All yours", `${what} It leaves on Friday.`],
    late: ["Too late", "The five minutes are over and the next person has it."],
  }[phase === "bought" || phase === "late" ? phase : "yours"];

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.page, rise]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 50 }]}>
        <Image
          source={shell.picture}
          alt=""
          contentFit="contain"
          style={[styles.picture, { height: Math.min(width * 0.8, height * 0.38) }]}
        />
        <View style={styles.words}>
          <Text
            role="heading"
            aria-live="polite"
            allowFontScaling={false}
            style={[styles.title, { fontSize: big, lineHeight: big * 1.04 }]}
          >
            {words[0]}
          </Text>
          {phase === "yours" && <Clock seconds={held} size={big * 1.6} label="Held for" />}
          <Text maxFontSizeMultiplier={1.4} style={styles.note}>
            {words[1]}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        {phase === "yours" && <MainButton label={`Pay ${DROP.price}`} onPress={onBuy} />}
        {phase === "bought" && <MainButton label="Done" onPress={onBack} />}
        {phase === "late" && <MainButton label="Join the line again" onPress={onAgain} />}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.red },
  scroll: { flexGrow: 1 },
  picture: { marginHorizontal: 8 },
  words: { flexGrow: 1, justifyContent: "flex-end", paddingHorizontal: 20, paddingVertical: 14 },
  title: {
    ...tight,
    fontFamily: fonts.display,
    textTransform: "uppercase",
    letterSpacing: -1,
    color: colors.white,
  },
  note: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 25,
    color: colors.white,
  },
  foot: { paddingHorizontal: 20, paddingTop: 6 },
});
