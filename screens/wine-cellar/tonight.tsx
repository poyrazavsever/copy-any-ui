import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Wine } from "./data";
import { DISHES } from "./dishes";
import { Back, Foot, Main } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Trio } from "./trio";

/** A wine from the rack and why it goes with the dish. */
export type Match = { wine: Wine; why: string };

type Props = {
  dish: number;
  matches: Match[];
  chosen: string;
  onDish: (dish: number) => void;
  onChoose: (wine: string) => void;
  onSee: (wine: string) => void;
  onBack: () => void;
};

/** What you cook, and up to three bottles you already have for it. */
export function Tonight({ dish, matches, chosen, onDish, onChoose, onSee, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // On a short phone the question fits on one line, so the answer stays in view.
  const size = height < 620 ? width * 0.088 : Math.min(width * 0.105, 44);
  const match = matches.find((one) => one.wine.id === chosen) ?? matches[0];

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.page, { paddingTop: insets.top + 6 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.side}>
          <Back color={colors.ink} onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            What are you cooking?
          </Text>
          <ScrollView
            horizontal
            role="radiogroup"
            aria-label="Dish"
            showsHorizontalScrollIndicator={false}
            style={styles.strip}
            contentContainerStyle={styles.dishes}
          >
            {DISHES.map(({ name }, index) => (
              <Pressable
                key={name}
                role="radio"
                aria-checked={index === dish}
                onPress={() => onDish(index)}
                style={({ pressed }) => [
                  styles.dish,
                  index === dish && styles.dishOn,
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.4}
                  style={[styles.dishName, index === dish && { color: colors.white }]}
                >
                  {name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {match ? (
          <View>
            <Trio matches={matches} chosen={match.wine.id} onChoose={onChoose} />
            <View aria-live="polite" style={[styles.side, styles.why]}>
              <Text maxFontSizeMultiplier={1.3} style={styles.maker}>
                {match.wine.maker}
              </Text>
              <Text maxFontSizeMultiplier={1.5} style={styles.grape}>
                {match.wine.grape}, {match.wine.year}
              </Text>
              <Text maxFontSizeMultiplier={1.5} style={styles.reason}>
                {match.why}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={[styles.side, styles.reason]}>
            Nothing in the rack fits this one. Water is fine too.
          </Text>
        )}
      </ScrollView>
      {match && (
        <Foot>
          <Main label="See this bottle" onPress={() => onSee(match.wine.id)} />
        </Foot>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.straw },
  page: { flexGrow: 1, justifyContent: "space-between", gap: 22 },
  side: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.title, letterSpacing: -0.8, color: colors.ink },
  strip: { marginTop: 14, marginHorizontal: -24 },
  dishes: { gap: 8, paddingHorizontal: 24 },
  dish: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: colors.strawDeep,
    borderRadius: 22,
  },
  dishOn: { borderColor: colors.cherry, backgroundColor: colors.cherry },
  dishName: { ...tight, fontFamily: fonts.bold, fontSize: 15.5, color: colors.ink },
  why: { marginTop: 16, minHeight: 112 },
  maker: { ...tight, fontFamily: fonts.title, fontSize: 27, lineHeight: 33, color: colors.ink },
  grape: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.onStrawQuiet,
  },
  reason: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
});
