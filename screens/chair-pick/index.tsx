import { HankenGrotesk_500Medium } from "@expo-google-fonts/hanken-grotesk/500Medium";
import { HankenGrotesk_600SemiBold } from "@expo-google-fonts/hanken-grotesk/600SemiBold";
import { HankenGrotesk_700Bold } from "@expo-google-fonts/hanken-grotesk/700Bold";
import { useFonts } from "expo-font";
import { Check } from "lucide-react-native";
import { useCallback, useState } from "react";
import {
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { APART, type Chair, type Fabric, Room } from "./room";
import { colors, fonts, tight } from "./theme";
import { useSwipe } from "./use-swipe";

const CHAIRS: Chair[] = [
  {
    id: "pod",
    name: "Pod",
    price: "€740",
    about: "Deep, on four oak legs",
    picture: require("./pictures/pod.webp"),
    mask: require("./pictures/pod-mask.webp"),
    shadow: require("./pictures/pod-shadow.webp"),
    zoom: 1.18,
  },
  {
    id: "ring",
    name: "Ring",
    price: "€590",
    about: "Open, on three oak posts",
    picture: require("./pictures/ring.webp"),
    mask: require("./pictures/ring-mask.webp"),
    shadow: require("./pictures/ring-shadow.webp"),
    zoom: 1.5,
  },
  {
    id: "pebble",
    name: "Pebble",
    price: "€680",
    about: "Low, on one round oak foot",
    picture: require("./pictures/pebble.webp"),
    mask: require("./pictures/pebble-mask.webp"),
    shadow: require("./pictures/pebble-shadow.webp"),
    zoom: 1.36,
  },
];

/** Each fabric brings the wall and floor it looks good in front of. */
const FABRICS: Fabric[] = [
  { id: "rust", name: "Rust", color: "#CF5A38", wall: "#EFC6B2", floor: "#E3AE95" },
  { id: "moss", name: "Moss", color: "#7C8A46", wall: "#D3D9B6", floor: "#BDC698" },
  { id: "denim", name: "Denim", color: "#48699B", wall: "#C1D0E2", floor: "#A8BBD3" },
  { id: "butter", name: "Butter", color: "#F0BC4E", wall: "#F8E5B8", floor: "#EDD193" },
  { id: "chalk", name: "Chalk", color: "#F7F2E8", wall: "#DAD3C6", floor: "#C7BEAE" },
];

export default function ChairPick() {
  const [ready] = useFonts({
    HankenGrotesk_500Medium,
    HankenGrotesk_600SemiBold,
    HankenGrotesk_700Bold,
  });
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [stage, setStage] = useState({ y: 0, width, height: 0 });
  const [at, setAt] = useState(0);
  const [basket, setBasket] = useState<string[]>([]);
  // The last room is the picked fabric; the ones below it go once it has covered them.
  const [rooms, setRooms] = useState([{ key: 0, fabric: FABRICS[0] }]);
  const { page, pan } = useSwipe(at, CHAIRS.length, stage.width * APART, setAt);
  const covered = useCallback(() => setRooms((now) => now.slice(-1)), []);

  const chair = CHAIRS[at];
  const top = rooms[rooms.length - 1];
  const fabric = top.fabric;
  const choice = `${chair.id} ${fabric.id}`;
  const inBasket = basket.includes(choice);

  if (!ready) return <View style={[styles.screen, { backgroundColor: fabric.wall }]} />;

  const pick = (next: Fabric) => {
    if (next.id !== fabric.id) setRooms([...rooms, { key: top.key + 1, fabric: next }]);
  };
  const size = { width: stage.width, height: stage.height, foot: stage.y + stage.height * 0.92 };

  return (
    <GestureHandlerRootView style={[styles.screen, { backgroundColor: fabric.wall }]}>
      <View aria-hidden style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
        {stage.height > 0 &&
          rooms.map((room) => (
            <Room
              key={room.key}
              chairs={CHAIRS}
              fabric={room.fabric}
              page={page}
              size={size}
              wipes={room.key > 0}
              onCovered={covered}
            />
          ))}
      </View>

      <View role="tablist" style={[styles.names, { paddingTop: insets.top + 8 }]}>
        {CHAIRS.map((option, index) => (
          <Pressable
            key={option.id}
            role="tab"
            aria-selected={index === at}
            onPress={() => setAt(index)}
            style={styles.name}
          >
            <Text
              maxFontSizeMultiplier={1}
              style={[
                styles.nameText,
                { fontSize: Math.min(width * 0.106, 46), lineHeight: Math.min(width * 0.13, 56) },
                index !== at && { color: colors.quiet },
              ]}
            >
              {option.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <GestureDetector gesture={pan}>
        <View
          style={styles.stage}
          onLayout={(event: LayoutChangeEvent) => setStage(event.nativeEvent.layout)}
        />
      </GestureDetector>

      <View style={[styles.shop, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <View aria-live="polite" style={styles.facts}>
          <Text maxFontSizeMultiplier={1.3} style={styles.about}>
            {`${chair.about}.\n${fabric.name} wool.`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.price}>
            {chair.price}
          </Text>
        </View>
        <View role="radiogroup" aria-label="Fabric" style={styles.fabrics}>
          {FABRICS.map((option) => {
            const chosen = option.id === fabric.id;
            const pale = option.id === "butter" || option.id === "chalk";
            return (
              <Pressable
                key={option.id}
                role="radio"
                aria-checked={chosen}
                aria-label={option.name}
                onPress={() => pick(option)}
                style={({ pressed }) => [
                  styles.fabric,
                  { backgroundColor: option.color },
                  pressed && { opacity: 0.8 },
                ]}
              >
                {chosen && (
                  <Check size={26} strokeWidth={3} color={pale ? colors.ink : colors.tick} />
                )}
              </Pressable>
            );
          })}
        </View>
        <Pressable
          role="button"
          onPress={() =>
            setBasket(inBasket ? basket.filter((id) => id !== choice) : [...basket, choice])
          }
          style={({ pressed }) => [styles.add, pressed && { opacity: 0.85 }]}
        >
          <Text aria-live="polite" maxFontSizeMultiplier={1.4} style={styles.addText}>
            {inBasket ? "In your basket" : "Add to basket"}
          </Text>
        </Pressable>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden" },
  names: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 24 },
  name: { minHeight: 48, justifyContent: "center" },
  nameText: { ...tight, fontFamily: fonts.display, letterSpacing: -1.6, color: colors.ink },
  stage: { flex: 1 },
  shop: { gap: 18, paddingHorizontal: 24 },
  facts: { flexDirection: "row", alignItems: "flex-end", gap: 16 },
  about: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  price: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1,
    color: colors.ink,
  },
  fabrics: { flexDirection: "row", gap: 8 },
  fabric: {
    flex: 1,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
  },
  add: {
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    backgroundColor: colors.ink,
  },
  addText: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.onInk },
});
