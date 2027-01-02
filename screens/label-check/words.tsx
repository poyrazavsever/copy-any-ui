import { X } from "lucide-react-native";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import type { AllergenId } from "./allergens";
import { isMine, type Piece, type Word } from "./check";
import { colors, fonts, tight } from "./theme";

/** How long the reading takes: a little per word, never long enough to wait for. */
export const readingTime = (words: Word[]) => Math.min(500 + words.length * 32, 1900);

type Props = { words: Word[]; mine: AllergenId[]; reading: boolean; size: number };

/** The ingredients as running text. While reading, the words come up in turn and yours are marked. */
export function RunningText({ words, mine, reading, size }: Props) {
  const read = useSharedValue(reading ? 0 : words.length + 4);

  useEffect(() => {
    const end = words.length + 4;
    read.set(
      reading ? withTiming(end, { duration: readingTime(words), easing: Easing.linear }) : end,
    );
  }, [reading, words, read]);

  const letters = { fontSize: size, lineHeight: Math.round(size * 1.52) };
  const spoken = words.map((word) => word.map((piece) => piece.text).join("")).join(" ");
  return (
    <View role="img" aria-label={`Ingredients: ${spoken}`} accessible>
      <View aria-hidden style={styles.text}>
        {words.map((word, index) => (
          <OneWord
            // biome-ignore lint/suspicious/noArrayIndexKey: the words of a label never move
            key={index}
            word={word}
            index={index}
            mine={mine}
            read={read}
            letters={letters}
          />
        ))}
      </View>
    </View>
  );
}

type Letters = { fontSize: number; lineHeight: number };
type Shared = { index: number; read: SharedValue<number>; letters: Letters };
type WordProps = Shared & { word: Word; mine: AllergenId[] };

function OneWord({ word, index, mine, read, letters }: WordProps) {
  const rise = useAnimatedStyle(() => ({
    opacity: 0.25 + 0.75 * Math.min(1, Math.max(0, read.get() - index)),
  }));
  return (
    <Animated.View style={[styles.word, rise]}>
      {word.map((piece, at) =>
        isMine(piece, mine) ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: nor do the pieces of a word
          <Mark key={at} piece={piece} index={index} read={read} letters={letters} />
        ) : (
          <Text
            // biome-ignore lint/suspicious/noArrayIndexKey: nor do the pieces of a word
            key={at}
            style={[styles.letters, letters, piece.ids.length > 0 && styles.bold]}
          >
            {piece.text}
          </Text>
        ),
      )}
    </Animated.View>
  );
}

/** The mark is wiped over the word from the left: the cover moves in while what is on it stays put. */
function Mark({ piece, index, read, letters }: Shared & { piece: Piece }) {
  const left = (now: number) => {
    "worklet";
    return 100 * (1 - Math.min(1, Math.max(0, (now - index) / 4)));
  };
  const cover = useAnimatedStyle(() => ({ transform: [{ translateX: `${-left(read.get())}%` }] }));
  const held = useAnimatedStyle(() => ({ transform: [{ translateX: `${left(read.get())}%` }] }));
  const ink = piece.may ? colors.red : colors.paper;

  return (
    <View style={styles.mark}>
      <View style={styles.inside}>
        <View style={styles.cross} />
        <Text style={[styles.letters, letters, styles.bold]}>{piece.text}</Text>
      </View>
      <Animated.View style={[styles.cover, cover]}>
        <Animated.View
          style={[styles.cover, styles.inside, piece.may ? styles.maybe : styles.sure, held]}
        >
          <View style={styles.cross}>
            <X size={15} strokeWidth={3.8} color={ink} />
          </View>
          <Text style={[styles.letters, letters, styles.bold, { color: ink }]}>{piece.text}</Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  text: { flexDirection: "row", flexWrap: "wrap", rowGap: 3 },
  word: { flexDirection: "row", alignItems: "center", maxWidth: "100%", marginRight: 5 },
  letters: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.body,
    letterSpacing: -0.2,
    color: colors.ink,
  },
  bold: { fontFamily: fonts.strong },
  mark: { flexShrink: 1, overflow: "hidden", borderRadius: 5 },
  inside: { flexDirection: "row", alignItems: "center", paddingLeft: 5, paddingRight: 7 },
  cross: { width: 19 },
  cover: { position: "absolute", top: 0, bottom: 0, left: 0, right: 0, overflow: "hidden" },
  sure: { backgroundColor: colors.red },
  // An inner line instead of a border, so the letters do not shift.
  maybe: {
    backgroundColor: colors.paper,
    boxShadow: `inset 0 0 0 2px ${colors.red}`,
    borderRadius: 5,
  },
});
