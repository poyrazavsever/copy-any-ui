import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import type { Story } from "./data";
import { Lamp } from "./lamp";
import { colors, fonts, tight } from "./theme";

type Props = { tomorrow: Story; onShelf: () => void };

/** The last light. A tap puts it out, or a slow pull down the page, as slow as you like. */
export function Night({ tomorrow, onShelf }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [on, setOn] = useState(true);
  /** 1 is a lit lamp, 0 is dark. */
  const light = useSharedValue(1);
  const from = useSharedValue(1);
  const held = useSharedValue(false);

  useEffect(() => {
    if (held.get()) return;
    const goal = on ? 1 : 0;
    light.set(
      still ? goal : withTiming(goal, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
    );
  }, [on, still, light, held]);

  const long = height * 0.4;
  const pull = usePanGesture({
    activeOffsetY: [-10, 10],
    onActivate: () => {
      held.set(true);
      from.set(light.get());
    },
    onUpdate: (event) => {
      light.set(Math.min(Math.max(from.get() - event.translationY / long, 0), 1));
    },
    onFinalize: () => {
      if (!held.get()) return;
      held.set(false);
      // More than half the way down counts as good night.
      const stays = light.get() > 0.5;
      light.set(withTiming(stays ? 1 : 0, { duration: still ? 0 : 500 }));
      scheduleOnRN(setOn, stays);
    },
  });

  const room = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(light.get(), [0, 1], [colors.night, colors.wall]),
  }));
  const tall = Math.min(height * 0.58, width * 1.3);

  return (
    <GestureDetector gesture={pull}>
      <Animated.View style={[styles.page, room]}>
        <View style={[styles.head, { paddingTop: insets.top + 24 }]}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, !on && { color: colors.quiet }]}
          >
            {on ? "One light is left" : "Good night"}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={[styles.line, !on && { color: colors.quiet }]}>
            {on ? "Tap the lamp, or pull down slowly." : `Tomorrow: ${tomorrow.title}`}
          </Text>
        </View>
        {!on && (
          <Pressable role="button" onPress={onShelf} style={styles.back}>
            <Text maxFontSizeMultiplier={1.2} style={styles.backText}>
              Back to the stories
            </Text>
          </Pressable>
        )}
        <View style={styles.lamp}>
          <Pressable
            role="button"
            aria-label={on ? "Put out the lamp" : "Light the lamp"}
            onPress={() => setOn(!on)}
          >
            <Lamp light={light} width={width} height={tall} />
          </Pressable>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { paddingHorizontal: 24 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.9,
    color: colors.cream,
  },
  line: {
    ...tight,
    paddingTop: 6,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.cream,
  },
  back: { alignSelf: "flex-start", minHeight: 48, justifyContent: "center", marginLeft: 24 },
  backText: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    textDecorationLine: "underline",
    color: colors.quiet,
  },
  lamp: { position: "absolute", left: 0, right: 0, bottom: 0 },
});
