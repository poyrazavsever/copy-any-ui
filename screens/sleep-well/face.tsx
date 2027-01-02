import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useReducedMotion } from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import type { Mood } from "./data";
import { colors, fonts, tight } from "./theme";

const WIDE = 84;
const TALL = 72;

/** The more tired, the lower the head; eyes and mouth are lines on it. */
const FACES: Record<Mood, { head: number; lines: string }> = {
  rested: { head: 72, lines: "M27 27V32M57 27V32M29 46Q42 58 55 46" },
  soso: { head: 60, lines: "M27 36V39M57 36V39M33 54H51" },
  tired: { head: 46, lines: "M21 43Q27 49 33 43M51 43Q57 49 63 43M38 59H46" },
};

type Props = { mood: Mood; word: string; on: boolean; onPress: () => void };

export function MoodFace({ mood, word, on, onPress }: Props) {
  const still = useReducedMotion();
  const { head, lines } = FACES[mood];
  // A low head is also a wide one, so all three weigh about the same.
  const width = Math.min(WIDE, 72 + (72 - head) * 0.5);
  return (
    <Pressable role="radio" aria-checked={on} aria-label={word} onPress={onPress}>
      {({ pressed }) => (
        <View style={styles.face}>
          <Animated.View
            style={[
              styles.head,
              {
                transform: [{ scaleY: pressed ? 0.88 : 1 }],
                transitionProperty: "transform",
                transitionDuration: still ? 0 : 160,
              },
            ]}
          >
            <Svg
              aria-hidden
              width={width}
              height={TALL}
              viewBox={`${(WIDE - width) / 2} 0 ${width} ${TALL}`}
            >
              <Rect
                x={(WIDE - width) / 2}
                y={TALL - head}
                width={width}
                height={head}
                rx={Math.min(head / 2, 36)}
                fill={on ? colors.ink : colors.morningDeep}
              />
              <Path
                d={lines}
                fill="none"
                stroke={on ? colors.moon : colors.ink}
                strokeWidth={5}
                strokeLinecap="round"
              />
            </Svg>
          </Animated.View>
          <Text
            maxFontSizeMultiplier={1.2}
            style={[styles.word, on && { fontFamily: fonts.bold, color: colors.ink }]}
          >
            {word}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { minWidth: 72, alignItems: "center", gap: 4 },
  head: { transformOrigin: "bottom" },
  word: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.inkSoft },
});
