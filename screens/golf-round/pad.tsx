import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

const STROKES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

type Props = { title: string; strokes?: number; onStrokes: (strokes: number) => void };

/** One tap writes the score. */
export function Pad({ title, strokes, onStrokes }: Props) {
  return (
    <View>
      <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
        {title}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {STROKES.map((count) => {
          const on = count === strokes;
          return (
            <Pressable
              key={count}
              role="button"
              aria-label={`${count} ${count === 1 ? "stroke" : "strokes"}`}
              aria-pressed={on}
              onPress={() => onStrokes(count)}
              style={({ pressed }) => [styles.key, (on || pressed) && styles.on]}
            >
              {({ pressed }) => (
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.count, (on || pressed) && { color: colors.white }]}
                >
                  {count}
                </Text>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    ...tight,
    paddingHorizontal: 20,
    paddingBottom: 8,
    fontFamily: fonts.narrow,
    fontSize: 21,
    lineHeight: 26,
    color: colors.ink,
  },
  list: { gap: 6, paddingHorizontal: 20 },
  key: {
    width: 50,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.paper,
    borderRadius: 6,
  },
  on: { backgroundColor: colors.ink },
  count: { ...tight, fontFamily: fonts.heavy, fontSize: 28, lineHeight: 34, color: colors.ink },
});
