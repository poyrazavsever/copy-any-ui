import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import type { Book } from "./data";
import { fonts, tight } from "./theme";

type Props = {
  book: Book;
  width: number;
  height: number;
  /** How far the chosen book is pulled out of the row. */
  pull: number;
  out: boolean;
  onPress: () => void;
};

/** The back of one book: thicker with more pages. The chosen one slides up out of the row. */
export function Spine({ book, width, height, pull, out, onPress }: Props) {
  const still = useReducedMotion();
  const up = useSharedValue(out ? 1 : 0);

  useEffect(() => {
    const to = out ? 1 : 0;
    up.set(still ? to : withSpring(to, { stiffness: 210, damping: 19 }));
  }, [out, still, up]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateY: -pull * up.get() }] }));
  // Long titles are set smaller, so every title fits its spine.
  const size = Math.max(13, Math.min(22, (height - 62) / (book.title.length * 0.585)));
  const band = { backgroundColor: book.word };

  return (
    <Animated.View style={move}>
      <Pressable
        role="radio"
        aria-checked={out}
        aria-label={`${book.title} by ${book.writer}`}
        onPress={onPress}
        style={[styles.spine, { width, height, backgroundColor: book.cover }]}
      >
        <View style={[styles.band, { top: 16 }, band]} />
        <View style={[styles.band, { bottom: 22 }, band]} />
        <View style={[styles.band, { bottom: 16 }, band]} />
        {/* As wide as the book is tall, then turned: the title runs down the spine. */}
        <View
          style={[
            styles.title,
            { width: height, height: width, left: (width - height) / 2, top: (height - width) / 2 },
          ]}
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1}
            style={[styles.word, { fontSize: size, color: book.word }]}
          >
            {book.title}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  spine: { overflow: "hidden", borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  band: { position: "absolute", left: 0, right: 0, height: 2 },
  title: {
    position: "absolute",
    justifyContent: "center",
    paddingLeft: 28,
    paddingRight: 30,
    transform: [{ rotate: "90deg" }],
  },
  word: { ...tight, fontFamily: fonts.title },
});
