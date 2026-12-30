import { Figtree_500Medium } from "@expo-google-fonts/figtree/500Medium";
import { Figtree_700Bold } from "@expo-google-fonts/figtree/700Bold";
import { Syne_700Bold } from "@expo-google-fonts/syne/700Bold";
import { useFonts } from "expo-font";
import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Drink } from "./drink";
import { OrderBar, type Size } from "./order-bar";
import { Stage } from "./stage";
import { colors, fonts, tight } from "./theme";

/** The menu. Text colours are dark on every background; keep that when you change them. */
const DRINKS: Drink[] = [
  {
    id: "cherry",
    name: ["Sour", "Cherry"],
    made: "Cherry, beet and oat milk",
    background: "#FFABBC",
    color: "#B00F38",
    cup: require("./pictures/cup-cherry.webp"),
    fruit: [
      {
        source: require("./pictures/cherry-1.webp"),
        ratio: 520 / 272,
        width: 0.44,
        x: 0.56,
        y: 0.98,
        speed: 1.5,
        turn: 70,
        tilt: 14,
        behind: true,
      },
      {
        source: require("./pictures/cherry-2.webp"),
        ratio: 393 / 620,
        width: 0.86,
        x: -0.38,
        y: 0.2,
        speed: 1.9,
        turn: -50,
        tilt: -6,
      },
    ],
  },
  {
    id: "mango",
    name: ["Ripe", "Mango"],
    made: "Mango, orange and yoghurt",
    background: "#FFD24A",
    color: "#B8400A",
    cup: require("./pictures/cup-mango.webp"),
    fruit: [
      {
        source: require("./pictures/mango-2.webp"),
        ratio: 408 / 460,
        width: 0.56,
        x: -0.56,
        y: 0.86,
        speed: 1.5,
        turn: 60,
        tilt: -12,
        behind: true,
      },
      {
        source: require("./pictures/mango-1.webp"),
        ratio: 387 / 560,
        width: 0.8,
        x: 0.4,
        y: 0.24,
        speed: 1.9,
        turn: -60,
        tilt: 8,
      },
    ],
  },
  {
    id: "kiwi",
    name: ["Sharp", "Kiwi"],
    made: "Kiwi, green apple and mint",
    background: "#D3EC7A",
    color: "#2F6B12",
    cup: require("./pictures/cup-kiwi.webp"),
    fruit: [
      {
        source: require("./pictures/kiwi-1.webp"),
        ratio: 378 / 365,
        width: 0.48,
        x: 0.54,
        y: 0.9,
        speed: 1.5,
        turn: 120,
        tilt: 10,
        behind: true,
      },
      {
        source: require("./pictures/kiwi-2.webp"),
        ratio: 433 / 420,
        width: 0.58,
        x: -0.42,
        y: 0.27,
        speed: 1.9,
        turn: -160,
        tilt: 0,
      },
    ],
  },
];

const SIZES: Size[] = [
  { id: "S", label: "Small", price: "€4.40", scale: 0.92 },
  { id: "M", label: "Medium", price: "€5.20", scale: 1 },
  { id: "L", label: "Large", price: "€6.00", scale: 1.07 },
];

export default function SmoothieOrder() {
  const [ready] = useFonts({ Figtree_500Medium, Figtree_700Bold, Syne_700Bold });
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(0);
  const [size, setSize] = useState(SIZES[1]);
  const [added, setAdded] = useState(false);

  // The button says it worked, then is ready for the next cup.
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2200);
    return () => clearTimeout(timer);
  }, [added]);

  if (!ready) return <View style={[styles.screen, { backgroundColor: DRINKS[0].background }]} />;

  const go = (next: number) => {
    setAt(next);
    setAdded(false);
  };
  const drink = DRINKS[at];

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Stage drinks={DRINKS} at={at} onChange={go} scale={size.scale} top={insets.top + 64}>
        <View style={[styles.top, { top: insets.top + 8 }]}>
          <Text
            role="heading"
            aria-live="polite"
            aria-label={`${drink.name.join(" ")}. ${drink.made}`}
            maxFontSizeMultiplier={1.3}
            style={styles.made}
          >
            {drink.made}
          </Text>
          <Arrow label="Previous drink" off={at === 0} onPress={() => go(at - 1)} />
          <Arrow label="Next drink" off={at === DRINKS.length - 1} onPress={() => go(at + 1)} />
        </View>

        <OrderBar
          sizes={SIZES}
          size={size}
          onSize={(next) => {
            setSize(next);
            setAdded(false);
          }}
          added={added}
          onAdd={() => setAdded(true)}
          bottom={Math.max(insets.bottom, 16) + 4}
        />
      </Stage>
    </GestureHandlerRootView>
  );
}

function Arrow({ label, off, onPress }: { label: string; off: boolean; onPress: () => void }) {
  const Icon = label.startsWith("Next") ? ArrowRight : ArrowLeft;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, { opacity: off ? 0.3 : pressed ? 0.6 : 1 }]}
    >
      <Icon size={26} strokeWidth={2.4} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  top: {
    position: "absolute",
    left: 24,
    right: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  made: {
    ...tight,
    // Narrow, so the lines stay clear of the straw in the middle.
    width: "34%",
    marginRight: "auto",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 21,
    color: colors.ink,
  },
  arrow: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
});
