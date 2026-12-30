import { FamiljenGrotesk_500Medium } from "@expo-google-fonts/familjen-grotesk/500Medium";
import { FamiljenGrotesk_700Bold } from "@expo-google-fonts/familjen-grotesk/700Bold";
import { useFonts } from "expo-font";
import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PastryTray, type Placed } from "./box";
import { fit, PASTRIES } from "./pastries";
import { Shelf } from "./shelf";
import { colors, fonts, tight } from "./theme";

/** The offer. The pastries themselves are in pastries.ts. */
const OFFER = { title: "Any six for €15", price: "€15", day: "Saturday" };
const EMPTY: (Placed | null)[] = [null, null, null, null, null, null];
const COUNT = PASTRIES.length;
/** Between the words and the box. */
const TRAY_GAP = 14;

export default function PastryBox() {
  const [ready] = useFonts({ FamiljenGrotesk_500Medium, FamiljenGrotesk_700Bold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState(0);
  const [places, setPlaces] = useState(EMPTY);
  const [opened, setOpened] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [shelf, setShelf] = useState({ y: 0, height: 0 });
  const [boxTop, setBoxTop] = useState(0);
  const sent = useRef(0);

  if (!ready) return <View style={styles.screen} />;

  const pastry = PASTRIES[((at % COUNT) + COUNT) % COUNT] ?? PASTRIES[0];
  const free = places.indexOf(null);
  const full = free === -1;
  const boxWidth = width - 40;
  const boxHeight = Math.min(boxWidth * 0.56, height * 0.235);

  const put = () => {
    sent.current += 1;
    const key = sent.current;
    setPlaces((now) => now.map((placed, index) => (index === free ? { key, pastry } : placed)));
    setOpened(false);
  };
  const order = () => setOrdered(true);
  const startAgain = () => {
    setPlaces(EMPTY);
    setOrdered(false);
    setOpened(false);
  };

  let label = "Put one in";
  let act = put;
  if (ordered) [label, act] = ["Fill another box", startAgain];
  else if (full) [label, act] = [`Order for ${OFFER.day}, ${OFFER.price}`, order];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.page, { paddingTop: insets.top + 14 }]}
      >
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: width * 0.118, lineHeight: width * 0.13 }]}
        >
          {ordered ? `See you ${OFFER.day}` : OFFER.title}
        </Text>

        <View style={styles.shelf} onLayout={(event) => setShelf(event.nativeEvent.layout)}>
          {shelf.height > 0 && (
            <Shelf
              at={at}
              onChange={setAt}
              sent={sent.current}
              width={width}
              height={shelf.height}
            />
          )}
        </View>

        <View style={styles.row}>
          <View aria-live="polite" style={styles.words}>
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.name, { fontSize: Math.min(width * 0.062, 25) }]}
            >
              {pastry.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.line}>
              {pastry.line}
            </Text>
          </View>
          <Pressable
            role="button"
            aria-label="Previous pastry"
            onPress={() => setAt(at - 1)}
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
          >
            <ArrowLeft size={24} color={colors.text} />
          </Pressable>
          <Pressable
            role="button"
            aria-label="Next pastry"
            onPress={() => setAt(at + 1)}
            style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}
          >
            <ArrowRight size={24} color={colors.text} />
          </Pressable>
        </View>

        <View style={styles.tray} onLayout={(event) => setBoxTop(event.nativeEvent.layout.y)}>
          <PastryTray
            places={places}
            width={boxWidth}
            height={boxHeight}
            start={{
              x: boxWidth / 2,
              y: shelf.y + shelf.height / 2 - boxTop - TRAY_GAP,
              width: fit(pastry.ratio, width - 32, shelf.height * 0.94),
            }}
            shut={full && !opened}
            lid={ordered ? "Packed for you" : "That makes six"}
            onOpen={ordered ? undefined : () => setOpened(true)}
            onTake={(taken) =>
              setPlaces((now) => now.map((placed, index) => (index === taken ? null : placed)))
            }
          />
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Pressable
          role="button"
          onPress={act}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text maxFontSizeMultiplier={1.4} style={styles.buttonText}>
            {label}
          </Text>
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { flexGrow: 1, overflow: "hidden" },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.bold,
    letterSpacing: -1.8,
    color: colors.text,
  },
  shelf: { flex: 1, minHeight: 130 },
  row: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 20 },
  words: { flex: 1, minHeight: 60 },
  name: { ...tight, fontFamily: fonts.bold, lineHeight: 30, color: colors.text },
  line: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.soft },
  arrow: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.deep,
    borderRadius: 24,
  },
  tray: { paddingTop: TRAY_GAP, paddingHorizontal: 20 },
  foot: { paddingTop: 14, paddingHorizontal: 20 },
  button: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: colors.button,
    borderRadius: 12,
  },
  pressed: { opacity: 0.75 },
  buttonText: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 25,
    color: colors.onButton,
  },
});
