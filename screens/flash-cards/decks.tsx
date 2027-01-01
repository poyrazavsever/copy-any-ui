import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Answers, DECKS, due } from "./data";
import { Pile, RADIUS, TONES } from "./pile";
import { colors, fonts, tight } from "./theme";

type Props = { answers: Answers; onOpen: (id: string) => void };

/** What is due today. Each pile is as thick as the cards still in it. */
export function Decks({ answers, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const all = DECKS.reduce((sum, deck) => sum + due(deck, answers), 0);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.scroll,
        { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
      ]}
    >
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        {all === 0 ? "All done for today" : `${all} cards for today`}
      </Text>
      <View style={styles.piles}>
        {DECKS.map((deck) => {
          const left = due(deck, answers);
          const tone = TONES[deck.tone];
          return (
            <Pile key={deck.id} tone={deck.tone} count={left}>
              <Pressable
                role="button"
                aria-label={left ? `${deck.name}, ${left} cards due` : `${deck.name}, done`}
                onPress={() => onOpen(deck.id)}
                style={({ pressed }) => [
                  styles.face,
                  { backgroundColor: tone.face },
                  pressed && { transform: [{ translateY: 3 }] },
                ]}
              >
                <Text style={[styles.name, { color: tone.words }]}>{deck.name}</Text>
                {left ? (
                  <Text maxFontSizeMultiplier={1.1} style={[styles.count, { color: tone.words }]}>
                    {left}
                  </Text>
                ) : (
                  <Check size={40} strokeWidth={2.6} color={tone.words} />
                )}
              </Pressable>
            </Pile>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 42,
    lineHeight: 47,
    letterSpacing: -0.8,
    maxWidth: 220,
    color: colors.ink,
  },
  piles: { flexGrow: 1, justifyContent: "space-evenly", gap: 20, paddingTop: 24 },
  face: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    minHeight: 116,
    paddingHorizontal: 24,
    paddingVertical: 18,
    borderRadius: RADIUS,
  },
  name: { ...tight, flex: 1, maxWidth: 180, fontFamily: fonts.bold, fontSize: 23, lineHeight: 29 },
  count: { ...tight, fontFamily: fonts.bold, fontSize: 56, lineHeight: 64 },
});
