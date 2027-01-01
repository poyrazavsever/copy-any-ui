import { X } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Deck, plan } from "./data";
import { Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  deck: Deck;
  said: boolean[];
  /** The pile to go on with, if one is left. */
  next?: Deck;
  onNext: () => void;
  onBack: () => void;
};

/** The end of a pile: which day each card comes back, and the ones you see tomorrow. */
export function Done({ deck, said, next, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const known = said.filter(Boolean).length;
  const again = deck.cards.filter((_, i) => said[i] === false);
  const days = plan(deck, said);
  // Every card is one line; the line gets thinner when a day is very full.
  const most = Math.max(...days.map((day) => day.planned + day.added));
  const line = Math.min(16, (height * 0.32) / most);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 4 }]}>
        <View style={styles.close}>
          <IconButton icon={X} label="Back to the piles" onPress={onBack} />
        </View>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {known} of {said.length} known
        </Text>

        <Text style={styles.small}>This is when they come back.</Text>

        <View style={styles.week}>
          {days.map(({ day, planned, added }) => (
            <View
              key={day}
              accessible
              role="img"
              aria-label={`${day}, ${planned + added} cards, ${added} from this pile`}
              style={styles.day}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.count}>
                {planned + added}
              </Text>
              {Array.from({ length: planned + added }, (_, i) => (
                <View
                  // biome-ignore lint/suspicious/noArrayIndexKey: the cards are all alike
                  key={i}
                  style={{
                    height: line - 2.5,
                    marginBottom: 2.5,
                    borderRadius: 3,
                    backgroundColor: i < added ? colors.blue : colors.cardEdge,
                  }}
                />
              ))}
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {day}
              </Text>
            </View>
          ))}
        </View>

        {again.length > 0 && (
          <View style={styles.again}>
            <Text style={styles.small}>Again tomorrow</Text>
            {again.map((card) => (
              <Text key={card.front} style={styles.word}>
                {card.back}
              </Text>
            ))}
          </View>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 16 }]}>
        <Button
          label={next ? `Next pile, ${next.cards.length} cards` : "Done for today"}
          onPress={next ? onNext : onBack}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 16 },
  close: { marginLeft: -12 },
  title: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    fontSize: 42,
    lineHeight: 47,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  week: { flexDirection: "row", alignItems: "flex-end", gap: 10, marginTop: 32 },
  day: { flex: 1 },
  count: {
    ...tight,
    marginBottom: 6,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.ink,
  },
  name: {
    ...tight,
    marginTop: 6,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 15,
    color: colors.muted,
  },
  again: { marginTop: 32, gap: 4 },
  small: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 24, color: colors.muted },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 26, lineHeight: 34, color: colors.ink },
  foot: { flexDirection: "row", paddingHorizontal: 20, paddingTop: 8 },
});
