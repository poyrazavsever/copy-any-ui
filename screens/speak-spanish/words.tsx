import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { LinearTransition } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { PictureName } from "./data";
import { Tabs } from "./parts";
import { articleColor, colors, fonts, tight } from "./theme";
import { WordRow } from "./word-row";
import { GROUPS, type Level, WORDS } from "./words-data";

type Props = {
  done: PictureName[];
  levels: Record<string, Level>;
  onSit: (word: string, level: Level) => void;
  onTrip: () => void;
};

/** Your words, the shaky ones first and largest. */
export function Words({ done, levels, onSit, onTrip }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const mine = WORDS.filter((word) => done.includes(word.scene));
  const big = Math.min(width * 0.13, 56);
  const sizes: Record<Level, number> = { 0: big, 1: big * 0.64, 2: big * 0.45 };

  return (
    <View style={styles.page}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 22 }]}
      >
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {mine.length} words so far
        </Text>
        <Text style={styles.hint}>
          <Text style={{ color: articleColor.el }}>el</Text> is blue,{" "}
          <Text style={{ color: articleColor.la }}>la</Text> is red. Tap a word to turn it.
        </Text>
        {/* One flat list, so a word can glide from one group to the next. */}
        {GROUPS.flatMap(({ level, name }) => {
          const group = mine.filter((word) => (levels[word.es] ?? 0) === level);
          if (!group.length) return [];
          return [
            <Animated.View key={name} layout={LinearTransition.duration(320)}>
              <Text role="heading" aria-level={2} style={styles.group}>
                {name}
              </Text>
            </Animated.View>,
            ...group.map((word) => (
              <WordRow
                key={word.es}
                word={word}
                level={level}
                size={sizes[level]}
                onSit={(next) => onSit(word.es, next)}
              />
            )),
          ];
        })}
      </ScrollView>
      <Tabs open="words" onOther={onTrip} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingHorizontal: 24, paddingBottom: 28 },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  hint: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  group: {
    ...tight,
    marginTop: 26,
    marginBottom: 4,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 22,
    color: colors.muted,
  },
});
