import { Fredoka_500Medium } from "@expo-google-fonts/fredoka/500Medium";
import { Fredoka_600SemiBold } from "@expo-google-fonts/fredoka/600SemiBold";
import { useFonts } from "expo-font";
import { Image } from "expo-image";
import { Undo2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Flavour, type Scoop, Stack } from "./stack";
import { colors, fonts, tight } from "./theme";

/** What is in the freezer today, in the order of the row. */
const FLAVOURS: Flavour[] = [
  { id: "raspberry", name: "raspberry", picture: require("./pictures/raspberry.webp") },
  { id: "cream", name: "cream", picture: require("./pictures/cream.webp"), sinks: 34 },
  { id: "blueberry", name: "blueberry", picture: require("./pictures/blueberry.webp") },
  { id: "apricot", name: "apricot", picture: require("./pictures/apricot.webp") },
  { id: "blackcurrant", name: "blackcurrant", picture: require("./pictures/blackcurrant.webp") },
  { id: "stracciatella", name: "stracciatella", picture: require("./pictures/stracciatella.webp") },
  { id: "cherry", name: "cherry", picture: require("./pictures/cherry.webp") },
];

/** The price of a cone with one, two and three scoops. */
const PRICES = ["€2.80", "€4.40", "€6.00"];

const START: Scoop[] = [
  { key: 0, flavour: FLAVOURS[2], falls: false },
  { key: 1, flavour: FLAVOURS[0], falls: false },
];

const TIMES = ["", "", "double ", "triple "];

/** "Double cream and cherry": the order in words, bottom scoop first. */
function sayOrder(scoops: Scoop[]) {
  const names = [...new Set(scoops.map((scoop) => scoop.flavour.name))].map((name) => {
    const count = scoops.filter((scoop) => scoop.flavour.name === name).length;
    return TIMES[count] + name;
  });
  const last = names.pop();
  if (!last) return "Pick a flavour";
  const words = names.length ? `${names.join(", ")} and ${last}` : last;
  return words[0].toUpperCase() + words.slice(1);
}

export default function ScoopStack() {
  const [ready] = useFonts({ Fredoka_500Medium, Fredoka_600SemiBold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [scoops, setScoops] = useState(START);
  const [ordered, setOrdered] = useState(false);
  const words = sayOrder(scoops);
  const count = scoops.length;
  // Long orders get a smaller size, and the room for them is always there, so the cone stays put.
  const large = Math.min(width * 0.118, height * 0.062, 50);
  const size = words.length > 27 ? large * 0.76 : large;

  if (!ready) return <View style={styles.screen} />;

  const add = (flavour: Flavour) => {
    setOrdered(false);
    setScoops((now) => {
      const key = (now.at(-1)?.key ?? 0) + 1;
      // A full cone swaps its top scoop.
      return [...now.slice(0, PRICES.length - 1), { key, flavour, falls: true }];
    });
  };
  const takeOff = () => {
    setOrdered(false);
    setScoops((now) => now.slice(0, -1));
  };

  return (
    <View style={styles.screen}>
      <View
        aria-live="polite"
        style={[
          styles.words,
          { paddingTop: insets.top + 12, minHeight: insets.top + 12 + large * 3.2 },
        ]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          {words}
          {count > 0 && <Text style={styles.price}>{`\n${PRICES[count - 1]}`}</Text>}
        </Text>
      </View>

      <View style={styles.stage}>
        <Stack scoops={scoops} onTakeOff={takeOff} />
        {count > 0 && (
          <Pressable
            role="button"
            aria-label="Undo the last scoop"
            onPress={takeOff}
            style={({ pressed }) => [styles.undo, pressed && { opacity: 0.5 }]}
          >
            <Undo2 size={26} strokeWidth={2.6} color={colors.ink} />
          </Pressable>
        )}
      </View>

      <View style={[styles.counter, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          {FLAVOURS.map((flavour) => (
            <Pressable
              key={flavour.id}
              role="button"
              aria-label={`Add ${flavour.name}`}
              onPress={() => add(flavour)}
              style={({ pressed }) => [styles.tub, pressed && { transform: [{ scale: 0.9 }] }]}
            >
              <Image alt="" source={flavour.picture} style={styles.small} />
            </Pressable>
          ))}
        </ScrollView>
        <Pressable
          role="button"
          aria-disabled={count === 0}
          disabled={count === 0}
          onPress={() => setOrdered(true)}
          style={({ pressed }) => [
            styles.order,
            pressed && { opacity: 0.85 },
            count === 0 && { opacity: 0.5 },
          ]}
        >
          <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.orderText}>
            {ordered ? "Coming right up" : "Order this cone"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  words: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -0.8, color: colors.ink },
  price: { color: colors.price },
  stage: { flex: 1 },
  undo: {
    position: "absolute",
    right: 14,
    bottom: 12,
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  counter: { gap: 14, paddingTop: 16, backgroundColor: colors.counter },
  row: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 14 },
  tub: { width: 68, height: 72, overflow: "hidden" },
  // The picture has air around the scoop; larger than its button, the scoop fills the button.
  small: { position: "absolute", left: -10, top: -4, width: 88, height: 92 },
  order: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 58,
    marginHorizontal: 20,
    borderRadius: 18,
    backgroundColor: colors.button,
  },
  orderText: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.onButton,
  },
});
