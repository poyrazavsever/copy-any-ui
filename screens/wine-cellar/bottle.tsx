import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bottles, timeLeft } from "./cellar";
import type { Wine } from "./data";
import { Bottle, SLIM } from "./glass";
import { Back, Foot, Main } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Years } from "./years";

type Props = {
  wine: Wine;
  /** How many of this wine still lie in the rack, this one counted until it is open. */
  same: number;
  open: boolean;
  onToggle: () => void;
  onBack: () => void;
};

export function BottlePage({ wine, same, open, onToggle, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const tall = Math.min(height * 0.48, width * 1.12);
  const size = Math.min(width * 0.215, height * 0.12, 92);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.page, { paddingTop: insets.top + 6 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.top, { minHeight: tall + 8 }]}>
          <View style={[styles.words, { paddingRight: tall * SLIM + 16 }]}>
            <Back color={colors.onCherry} onPress={onBack} />
            <View>
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.year, { fontSize: size, lineHeight: size * 1.02 }]}
              >
                {wine.year}
              </Text>
              <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.maker}>
                {wine.maker}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={styles.grape}>
                {wine.grape}
              </Text>
              <Text maxFontSizeMultiplier={1.4} style={styles.place}>
                {wine.place}
              </Text>
              <Text
                aria-live="polite"
                maxFontSizeMultiplier={1.4}
                style={[styles.place, styles.count]}
              >
                {open ? `Opened, ${same} left` : `${bottles(same)} in the rack`}
              </Text>
            </View>
          </View>
          <View style={styles.bottle}>
            <Bottle wine={wine} tall={tall} open={open} />
          </View>
        </View>

        <View>
          <Years wine={wine} />
          <Text maxFontSizeMultiplier={1.5} style={[styles.place, styles.time]}>
            {timeLeft(wine)}
          </Text>
        </View>

        <View>
          <Text maxFontSizeMultiplier={1.5} style={styles.place}>
            Goes with
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.eat}>
            {wine.eat}
          </Text>
        </View>
      </ScrollView>
      <Foot>
        <Main
          label={open ? "Put it back" : "Open this bottle"}
          tone={open ? "line" : "straw"}
          onPress={onToggle}
        />
      </Foot>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cherry },
  page: {
    flexGrow: 1,
    justifyContent: "space-between",
    gap: 16,
    paddingHorizontal: 24,
    paddingBottom: 6,
  },
  top: { justifyContent: "center" },
  words: { flex: 1, justifyContent: "space-between", gap: 20 },
  bottle: { position: "absolute", top: 8, right: 0 },
  year: {
    ...tight,
    fontFamily: fonts.thin,
    letterSpacing: -3,
    marginLeft: -3,
    color: colors.straw,
  },
  maker: {
    ...tight,
    marginTop: 10,
    marginBottom: 12,
    fontFamily: fonts.title,
    fontSize: 32,
    lineHeight: 36,
    color: colors.onCherry,
  },
  grape: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.onCherry },
  place: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.onCherryQuiet,
  },
  time: { marginTop: 6 },
  eat: { ...tight, fontFamily: fonts.title, fontSize: 23, lineHeight: 29, color: colors.onCherry },
  count: { marginTop: 10, color: colors.straw },
});
