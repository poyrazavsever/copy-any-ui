import { Nfc } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, pieces, sum } from "./data";
import { Button, Head, Money } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  cents: number;
  /** What the customer has already put down, in cents. */
  put: number[];
  onPaid: (cash: boolean) => void;
  onBack: () => void;
};

const NOTES = [500, 1000, 2000, 5000];
const COINS = [50, 100, 200];

/** Card or cash. Tap what you were given; the change lies there as you hand it out. */
export function Pay({ cents, put, onPaid, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [cash, setCash] = useState(true);
  const [given, setGiven] = useState(put);
  const got = sum(given);
  const rest = got - cents;
  const big = Math.min(76, width * 0.19, height * 0.1);
  const note = Math.min(1, (width - 40 - 24) / 400);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 2 }}>
        <Head title="To pay" onBack={onBack} />
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.sum, { fontSize: big, lineHeight: big * 1.1 }]}
        >
          {euros(cents)}
        </Text>
        <View role="radiogroup" aria-label="How" style={styles.ways}>
          {["Cash", "Card"].map((word) => {
            const on = (word === "Cash") === cash;
            return (
              <Pressable
                key={word}
                role="radio"
                aria-checked={on}
                onPress={() => setCash(word === "Cash")}
                style={[styles.way, on && { backgroundColor: colors.green }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.wayWord, on && { color: colors.white }]}
                >
                  {word}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {cash && (
          <View style={styles.given}>
            {[NOTES, COINS].map((row) => (
              <View key={row[0]} style={styles.row}>
                {row.map((value) => (
                  <Pressable
                    key={value}
                    role="button"
                    aria-label={`Given ${euros(value)}`}
                    onPress={() => setGiven([...given, value])}
                    style={({ pressed }) => [
                      styles.tap,
                      pressed && { transform: [{ scale: 0.92 }] },
                    ]}
                  >
                    <Money value={value} scale={value >= 500 ? note : 0.94} />
                  </Pressable>
                ))}
                {row === COINS && (
                  <Pressable
                    role="button"
                    onPress={() => setGiven(got ? [] : [cents])}
                    style={({ pressed }) => [styles.exact, pressed && { opacity: 0.6 }]}
                  >
                    <Text maxFontSizeMultiplier={1.1} style={styles.exactWord}>
                      {got ? "Start again" : "Exactly right"}
                    </Text>
                  </Pressable>
                )}
              </View>
            ))}
          </View>
        )}
        <View style={styles.back}>
          {cash ? (
            <>
              <Text maxFontSizeMultiplier={1.15} style={styles.got}>
                {got ? `You got ${euros(got)}` : "Tap what you are given"}
              </Text>
              <Text aria-live="polite" maxFontSizeMultiplier={1.05} style={styles.change}>
                {rest < 0
                  ? `${euros(-rest)} to come`
                  : rest
                    ? `Give back ${euros(rest)}`
                    : "Nothing to give back"}
              </Text>
              {rest > 0 && (
                <View aria-hidden style={styles.pieces}>
                  {pieces(rest).map((piece, index) => (
                    <Animated.View
                      // A new sum lays the change out afresh.
                      key={`${rest}-${piece.key}`}
                      entering={
                        still
                          ? undefined
                          : ZoomIn.delay(index * 70)
                              .springify()
                              .stiffness(260)
                              .damping(17)
                      }
                    >
                      <Money value={piece.value} scale={width < 380 ? 0.9 : 1.1} />
                    </Animated.View>
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.card}>
              <Nfc size={72} strokeWidth={2} color={colors.bright} />
              <Text maxFontSizeMultiplier={1.1} style={[styles.change, styles.hold]}>
                Hold the card to the reader
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          word={cash ? "Paid, next one" : "Card went through"}
          off={cash && rest < 0}
          onPress={() => onPaid(cash)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  sum: {
    ...tight,
    paddingHorizontal: 18,
    fontFamily: fonts.heavy,
    letterSpacing: -3.5,
    color: colors.ink,
  },
  ways: {
    flexDirection: "row",
    marginTop: 12,
    marginBottom: 16,
    marginHorizontal: 20,
    backgroundColor: colors.leaf,
    borderRadius: 10,
  },
  way: { flex: 1, minHeight: 50, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  wayWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  given: { gap: 8, paddingBottom: 16, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  tap: { minHeight: 48, minWidth: 48, alignItems: "center", justifyContent: "center" },
  exact: { flex: 1, minHeight: 48, alignItems: "flex-end", justifyContent: "center" },
  exactWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.pink },
  back: {
    flexGrow: 1,
    paddingTop: 20,
    paddingBottom: 12,
    paddingHorizontal: 20,
    backgroundColor: colors.green,
  },
  got: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.onGreen },
  change: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.8,
    color: colors.white,
  },
  pieces: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10, paddingTop: 18 },
  card: { flex: 1, minHeight: 180, justifyContent: "center", gap: 18 },
  hold: { maxWidth: 260, fontSize: 32, lineHeight: 38 },
  foot: {
    paddingTop: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.green,
  },
});
