import { DMSans_500Medium } from "@expo-google-fonts/dm-sans/500Medium";
import { DMSans_600SemiBold } from "@expo-google-fonts/dm-sans/600SemiBold";
import { DMSerifDisplay_400Regular } from "@expo-google-fonts/dm-serif-display/400Regular";
import { useFonts } from "expo-font";
import { ArrowRight, Droplet } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import {
  cancelAnimation,
  Easing,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { PLANTS, sentence } from "./garden";
import { Plants } from "./plants";
import { colors, fonts, tight } from "./theme";
import { Water } from "./water";

/** Your plants, and what they say, are in garden.ts. */
const PICTURES = PLANTS.map((plant) => plant.picture);
/** One tap, in ml. Holding the button pours this fast, in ml a second. */
const TAP = 50;
const FLOW = 95;
/** The can runs dry at this many times what the plant needs. */
const MOST = 1.5;

export default function PlantCare() {
  const [ready] = useFonts({ DMSans_500Medium, DMSans_600SemiBold, DMSerifDisplay_400Regular });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [at, setAt] = useState(0);
  const [poured, setPoured] = useState(PLANTS.map(() => 0));
  const [watering, setWatering] = useState(false);
  // Known at once, also when the finger lifts before the next render.
  const pouring = useRef(false);
  const [nods, setNods] = useState(0);
  // Water given, as a share of what this plant needs.
  const level = useSharedValue(0);
  const holding = useSharedValue(false);

  const index = ((at % PLANTS.length) + PLANTS.length) % PLANTS.length;
  const plant = PLANTS[index] ?? PLANTS[0];
  const ml = poured[index] ?? 0;
  const { needs } = plant;
  const most = Math.round((needs * MOST) / 5) * 5;

  const write = (which: number, amount: number) =>
    setPoured((now) => now.map((old, other) => (other === which ? amount : old)));

  // While the button is held the number follows the water, in steps of 5 ml.
  useAnimatedReaction(
    () => (holding.get() ? Math.round((level.get() * needs) / 5) * 5 : -1),
    (now, before) => {
      if (now >= 0 && now !== before) scheduleOnRN(write, index, now);
    },
  );

  const settle = (share: number) =>
    level.set(
      still ? share : withTiming(share, { duration: 700, easing: Easing.out(Easing.cubic) }),
    );

  const add = () => {
    const next = Math.min(ml + TAP, most);
    write(index, next);
    settle(next / needs);
    setNods((now) => now + 1);
  };

  const hold = () => {
    // Without movement holding is the same as a tap.
    if (still) return add();
    pouring.current = true;
    setWatering(true);
    holding.set(true);
    level.set(
      withTiming(MOST, {
        duration: ((MOST * needs - ml) / FLOW) * 1000,
        easing: Easing.linear,
      }),
    );
  };

  const letGo = () => {
    if (!pouring.current) return;
    pouring.current = false;
    holding.set(false);
    cancelAnimation(level);
    setWatering(false);
  };

  const show = (next: number) => {
    const other = ((next % PLANTS.length) + PLANTS.length) % PLANTS.length;
    letGo();
    setAt(next);
    settle((poured[other] ?? 0) / (PLANTS[other]?.needs ?? 1));
  };

  if (!ready) return <View style={styles.screen} />;

  return (
    <GestureHandlerRootView style={styles.screen}>
      <Water level={level} running={watering} width={width} height={height} />
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.page, { paddingTop: insets.top + 10 }]}
      >
        <View style={styles.top}>
          <View aria-live="polite" style={styles.words}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.15}
              style={[styles.name, { fontSize: width * 0.138, lineHeight: width * 0.155 }]}
            >
              {plant.name}
            </Text>
            <Text maxFontSizeMultiplier={1.5} style={styles.says}>
              {sentence(plant, ml)}
            </Text>
          </View>
          <Pressable
            role="button"
            aria-label="Next plant"
            onPress={() => show(at + 1)}
            style={({ pressed }) => [styles.next, pressed && styles.pressed]}
          >
            <ArrowRight size={28} color={colors.ink} />
          </Pressable>
        </View>
        <Plants
          pictures={PICTURES}
          at={at}
          onChange={show}
          watering={watering}
          nods={nods}
          width={width}
        />
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View aria-label={`${ml} of ${needs} millilitres`} style={styles.words}>
          <Text maxFontSizeMultiplier={1.15} style={styles.amount}>
            {ml}
            <Text style={styles.unit}> of {needs} ml</Text>
          </Text>
        </View>
        <Pressable
          role="button"
          aria-label={`Water the ${plant.name}. Hold to pour, tap for ${TAP} millilitres`}
          delayLongPress={220}
          onLongPress={hold}
          onPressOut={letGo}
          onPress={add}
          style={({ pressed }) => [styles.water, pressed && styles.down]}
        >
          <Droplet size={30} color={colors.onButton} fill={colors.onButton} />
          <Text maxFontSizeMultiplier={1.15} style={styles.hold}>
            Hold
          </Text>
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  page: { flexGrow: 1, overflow: "hidden" },
  top: { flexDirection: "row", paddingLeft: 24, paddingRight: 14 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -0.8, color: colors.ink },
  says: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  next: { width: 48, height: 48, marginTop: 6, alignItems: "center", justifyContent: "center" },
  foot: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 24, paddingTop: 12 },
  amount: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 64,
    lineHeight: 72,
    color: colors.ink,
  },
  unit: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  water: {
    width: 96,
    height: 96,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: colors.button,
    borderRadius: 48,
  },
  down: { transform: [{ scale: 0.94 }] },
  hold: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 19,
    color: colors.onButton,
  },
  pressed: { opacity: 0.6 },
});
