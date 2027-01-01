import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import type { Question } from "./data";
import { colors, fonts, tight } from "./theme";
import { Told } from "./told";

const TILES = [colors.white, colors.navy, colors.yellow, colors.sky];

type Props = {
  question: Question;
  picked: number | null;
  /** The time ran out. */
  late: boolean;
  then: string;
  onPick: (answer: number) => void;
  onNext: () => void;
};

/** Four quarters. When the answer is out, the right one grows over the other three. */
export function Answers({ question, picked, late, then, onPick, onNext }: Props) {
  const still = useReducedMotion();
  const [box, setBox] = useState({ width: 0, height: 0 });
  const over = picked !== null || late;
  const wrong = picked !== null && picked !== question.right;
  const grow = useSharedValue(0);

  useEffect(() => {
    if (!over) return;
    // A wrong pick is seen for a moment before it is covered.
    const spring = withSpring(1, { stiffness: 130, damping: 20, mass: 1 });
    grow.set(still ? 1 : withDelay(wrong ? 450 : 0, spring));
  }, [over, wrong, still, grow]);

  return (
    <View style={styles.box} onLayout={(event) => setBox(event.nativeEvent.layout)}>
      {question.answers.map((answer, index) => (
        <Tile
          key={answer}
          answer={answer}
          index={index}
          box={box}
          wins={over && index === question.right}
          missed={index === picked && wrong}
          over={over}
          grow={grow}
          onPress={() => onPick(index)}
        >
          {over && index === question.right && (
            <Told
              answer={answer}
              verdict={
                late
                  ? "Time is up, no point."
                  : wrong
                    ? "Not this time, no point."
                    : "Right, one point."
              }
              fact={question.fact}
              then={then}
              dark={TILES[index] === colors.navy}
              wait={wrong ? 750 : 300}
              onNext={onNext}
            />
          )}
        </Tile>
      ))}
    </View>
  );
}

type TileProps = {
  answer: string;
  index: number;
  box: { width: number; height: number };
  wins: boolean;
  missed: boolean;
  over: boolean;
  grow: { get: () => number };
  onPress: () => void;
  children: React.ReactNode;
};

function Tile({ answer, index, box, wins, missed, over, grow, onPress, children }: TileProps) {
  const { width: screen } = useWindowDimensions();
  const color = TILES[index] ?? colors.white;
  const right = index % 2 === 1;
  const low = index > 1;
  const edge = wins ? 1 : 0.25;

  const place = useAnimatedStyle(() => {
    const part = wins ? grow.get() : 0;
    const width = (box.width / 2) * (1 + part);
    const height = (box.height / 2) * (1 + part);
    return {
      // A little more on every side, so nothing shows through between two tiles.
      width: width + edge * 2,
      height: height + edge * 2,
      left: (right ? box.width - width : 0) - edge,
      top: (low ? box.height - height : 0) - edge,
    };
  });

  return (
    <Animated.View style={[styles.tile, { backgroundColor: color, zIndex: wins ? 1 : 0 }, place]}>
      {wins ? (
        children
      ) : (
        <Pressable
          role="button"
          disabled={over}
          onPress={onPress}
          style={({ pressed }) => [styles.press, pressed && { opacity: 0.6 }]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            style={[
              styles.answer,
              { fontSize: Math.min(screen * 0.08, 34) },
              color === colors.navy && { color: colors.white },
              missed && { textDecorationLine: "line-through" },
            ]}
          >
            {answer}
          </Text>
        </Pressable>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1 },
  tile: { position: "absolute", overflow: "hidden" },
  press: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 8 },
  answer: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.fat,
    letterSpacing: -0.6,
    color: colors.navy,
  },
});
