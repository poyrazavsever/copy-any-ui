import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { length, MOODS, type Mood, SLEPT } from "./data";
import { MoodFace } from "./face";
import { NightShape } from "./night";
import { colors, fonts, tight } from "./theme";

export function MorningPage({ mood, onMood }: { mood: Mood; onMood: (mood: Mood) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const big = Math.min(84, width * 0.2, height * 0.1);

  return (
    <ScrollView
      alwaysBounceVertical={false}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}
    >
      <View role="heading" aria-label={`You slept ${length(SLEPT)}`}>
        <Text maxFontSizeMultiplier={1.2} style={styles.slept}>
          You slept
        </Text>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.length, { fontSize: big, lineHeight: big * 1.12 }]}
        >
          {length(SLEPT)}
        </Text>
      </View>
      <NightShape />
      <Text maxFontSizeMultiplier={1.2} style={styles.ask}>
        How do you feel?
      </Text>
      <View role="radiogroup" aria-label="How do you feel?" style={styles.faces}>
        {MOODS.map(({ id, word }) => (
          <MoodFace key={id} mood={id} word={word} on={id === mood} onPress={() => onMood(id)} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 8 },
  slept: { ...tight, fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: colors.ink },
  length: { ...tight, fontFamily: fonts.bold, letterSpacing: -2.5, color: colors.ink },
  ask: { ...tight, fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: colors.ink },
  faces: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
});
