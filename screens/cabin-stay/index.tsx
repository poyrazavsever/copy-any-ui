import { InstrumentSans_500Medium } from "@expo-google-fonts/instrument-sans/500Medium";
import { InstrumentSans_600SemiBold } from "@expo-google-fonts/instrument-sans/600SemiBold";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  useAnimatedScrollHandler,
  useDerivedValue,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Calendar } from "./calendar";
import { Photo } from "./photo";
import { nights, nightsIn, type Stay } from "./stay";
import { colors, fonts, tight } from "./theme";

/** The cabin and one month of it. Prices are in euros. */
const CABIN = {
  name: "Larch Point",
  about: "A log cabin for four, right by the water",
  price: 118,
  cleaning: 45,
  /** February 2027 has 28 days and starts on a Monday, which is 0. */
  month: { name: "February", days: 28, starts: 0 },
  takenNights: [5, 6, 13, 14, 20],
};
const START: Stay = { from: 9, to: 12 };

export default function CabinStay() {
  const [ready] = useFonts({
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    Newsreader_500Medium,
  });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [stay, setStay] = useState(START);
  const [asked, setAsked] = useState(false);
  const from = useSharedValue(START.from);
  const to = useSharedValue(START.to);
  const scrolled = useSharedValue(0);
  const middle = useDerivedValue(() => (from.get() + to.get()) / 2 / CABIN.month.days - 0.5);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrolled.set(event.contentOffset.y);
  });

  if (!ready) return <View style={styles.screen} />;

  const choose = (next: Stay) => {
    setStay(next);
    setAsked(false);
    if (Platform.OS !== "web") Haptics.selectionAsync();
  };

  const count = nightsIn(stay);
  const rent = count * CABIN.price;
  const name = Math.min(width * 0.165, height * 0.09, 72);
  const row = Math.max(44, Math.min(height * 0.056, 52));
  const bottom = Math.max(insets.bottom, 12) + 4;
  // The photo takes what the month and the button leave, and never less than two fifths.
  const rows = Math.ceil((CABIN.month.starts + CABIN.month.days) / 7);
  const left = height - bottom - rows * row - 230;
  const photo = Math.round(Math.min(Math.max(left, height * 0.42), 480));

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 8 }}
      >
        <Photo width={width} height={photo} scrolled={scrolled} middle={middle} />
        <View style={[styles.words, { paddingTop: photo - name * 1.25 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: name, lineHeight: name * 1.08 }]}
          >
            {CABIN.name}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.about}>
            {CABIN.about}
          </Text>
        </View>
        <View style={styles.month}>
          <View style={styles.monthHead}>
            <Text maxFontSizeMultiplier={1.3} style={styles.strong}>
              {CABIN.month.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.strong}>
              €{CABIN.price} a night
            </Text>
          </View>
          <Calendar
            month={CABIN.month.name}
            days={CABIN.month.days}
            starts={CABIN.month.starts}
            taken={CABIN.takenNights}
            stay={stay}
            onChange={choose}
            from={from}
            to={to}
            row={row}
          />
        </View>
      </Animated.ScrollView>

      <View style={[styles.foot, { paddingBottom: bottom }]}>
        <View aria-live="polite" style={styles.sum}>
          <Text maxFontSizeMultiplier={1.2} style={styles.parts}>
            {nights(count)}, €{rent}
            {"\n"}
            Cleaning, €{CABIN.cleaning}
          </Text>
          <Text
            aria-label={`Total €${rent + CABIN.cleaning}`}
            maxFontSizeMultiplier={1.1}
            style={styles.total}
          >
            €{rent + CABIN.cleaning}
          </Text>
        </View>
        {asked ? (
          <View style={styles.asked}>
            <Check size={24} strokeWidth={2.6} color={colors.words} />
            <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.askedWord}>
              Asked for {stay.from} to {stay.to} {CABIN.month.name}
            </Text>
            <Pressable
              role="button"
              aria-label="Undo the request"
              onPress={() => setAsked(false)}
              style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.undoWord}>
                Undo
              </Text>
            </Pressable>
          </View>
        ) : (
          <Pressable
            role="button"
            onPress={() => setAsked(true)}
            style={({ pressed }) => [styles.ask, pressed && { opacity: 0.8 }]}
          >
            <Text maxFontSizeMultiplier={1.3} style={styles.askWord}>
              {count === 1 ? "Ask for this night" : `Ask for these ${count} nights`}
            </Text>
          </Pressable>
        )}
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground },
  words: { paddingHorizontal: 22, gap: 2 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -1.8, color: colors.words },
  about: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.words },
  month: { gap: 6, paddingTop: 20 },
  monthHead: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 22 },
  strong: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.words },
  foot: { gap: 10, paddingTop: 8, paddingHorizontal: 22, backgroundColor: colors.ground },
  sum: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  parts: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  total: { ...tight, fontFamily: fonts.display, fontSize: 42, lineHeight: 48, color: colors.words },
  ask: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.range,
    borderRadius: 30,
  },
  askWord: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.onRange },
  asked: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 60 },
  askedWord: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.words,
  },
  undo: { minWidth: 56, minHeight: 48, alignItems: "flex-end", justifyContent: "center" },
  undoWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.words,
    textDecorationLine: "underline",
  },
});
