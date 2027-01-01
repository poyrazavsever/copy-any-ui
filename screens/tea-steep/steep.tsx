import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { interpolateColor, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, ORDER, type Tea } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";
import { useSteep } from "./use-steep";
import { Water } from "./water";

type Props = {
  tea: Tea;
  draw: number;
  from: number;
  onStart: () => void;
  onStop: () => void;
  onBack: () => void;
};

/** The screen is the glass. Watch the colour more than the clock, and stop when it looks right. */
export function Steep({ tea, draw, from, onStart, onStop, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [high, setHigh] = useState(height);
  const long = tea.draws[draw] ?? 60;
  const { second, running, drawn, run } = useSteep(from, long);
  const left = Math.max(0, long - second);
  const size = Math.min(width * 0.4, height * 0.22);
  const foot = Math.max(insets.bottom, 14);

  // The colour reaches the words late; then a dark tea turns them white.
  const words = useAnimatedStyle(() => ({
    color: tea.dark
      ? interpolateColor(drawn.get(), [0.67, 0.7], [colors.ink, colors.pure])
      : colors.ink,
  }));
  const how = () => {
    if (!running) return `Water at ${tea.heat}°, ${tea.dose} g of tea`;
    if (left === 0) return "Ready";
    return second < long * 0.6 ? "Still pale" : "Nearly there";
  };

  return (
    <View style={styles.page}>
      <View style={[styles.air, { paddingTop: insets.top + 4 }]}>
        <Back color={colors.ink} onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
          {tea.name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.draw}>
          {tea.draws.length > 1 ? ORDER[draw] : ""}
        </Text>
      </View>
      <View style={styles.glass} onLayout={(event) => setHigh(event.nativeEvent.layout.height)}>
        <Water tea={tea} drawn={drawn} strength={1 - draw * 0.2} high={high} leavesUp={foot + 72} />
        <ScrollView contentContainerStyle={styles.scroll}>
          <Animated.Text
            role="timer"
            allowFontScaling={false}
            style={[styles.time, { fontSize: size, lineHeight: size * 1.1 }, words]}
          >
            {clock(left)}
          </Animated.Text>
          <Animated.Text aria-live="polite" maxFontSizeMultiplier={1.2} style={[styles.how, words]}>
            {how()}
          </Animated.Text>
        </ScrollView>
        <View style={[styles.foot, { paddingBottom: foot }]}>
          <Button
            word={running ? "It looks right" : "Pour the water"}
            onPress={() => {
              if (running) return onStop();
              onStart();
              run();
            }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  air: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 24,
    lineHeight: 32,
    color: colors.ink,
  },
  draw: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 32, color: colors.muted },
  glass: { flex: 1 },
  scroll: { flexGrow: 1, paddingTop: 22, paddingHorizontal: 20 },
  time: {
    ...tight,
    marginLeft: -4,
    letterSpacing: -6,
    fontFamily: fonts.light,
    fontVariant: ["tabular-nums"],
  },
  how: { ...tight, fontFamily: fonts.body, fontSize: 22, lineHeight: 30 },
  foot: { paddingHorizontal: 20 },
});
