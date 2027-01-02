import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euro, PLACES, type PlaceId } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type HouseProps = { booked: PlaceId[]; onToggle: (id: PlaceId) => void };

/** Four places as four big names. Touch one to see it and book the one thing it offers. */
export function House({ booked, onToggle }: HouseProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [at, setAt] = useState<PlaceId>("lounge");
  const size = Math.min(width * 0.092, height * 0.046, 40);
  const row = Math.max(46, size * 1.4);
  const here = PLACES.find((place) => place.id === at) ?? PLACES[0];
  const mine = booked.includes(here.id);
  const price = here.offer.cents ? euro(here.offer.cents) : "Free";

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.grow} bounces={false}>
        <View
          role="radiogroup"
          aria-label="Places in the house"
          style={[styles.names, { paddingTop: insets.top + 12 }]}
        >
          {PLACES.map((place) => {
            const chosen = place.id === at;
            const taken = booked.includes(place.id);
            return (
              <Pressable
                key={place.id}
                role="radio"
                aria-checked={chosen}
                aria-label={`${place.name}, ${place.hours}${taken ? ", booked" : ""}`}
                onPress={() => setAt(place.id)}
                style={({ pressed }) => [
                  styles.row,
                  { minHeight: row },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[
                    styles.name,
                    { fontSize: size, lineHeight: size * 1.2 },
                    chosen && { color: colors.brass },
                  ]}
                >
                  {place.name}
                </Text>
                {taken && (
                  <View style={styles.taken}>
                    <Check size={20} strokeWidth={2.2} color={colors.brass} />
                  </View>
                )}
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.hours, chosen && { color: colors.onOlive }]}
                >
                  {place.hours}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.photo}>
          {PLACES.map((place) => (
            <Picture key={place.id} source={place.picture} shown={place.id === at} />
          ))}
        </View>
      </ScrollView>

      <View style={styles.offer}>
        <View style={styles.words} aria-live="polite">
          <Text maxFontSizeMultiplier={1.2} style={styles.what}>
            {here.offer.what}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.when}>
            {here.offer.when}
            {"\n"}
            {mine ? "Booked for you" : price}
          </Text>
        </View>
        <Button
          word={mine ? "Cancel" : "Book"}
          label={`${mine ? "Cancel" : "Book"}: ${here.offer.what}`}
          outline={mine}
          onPress={() => onToggle(here.id)}
        />
      </View>
    </View>
  );
}

/** All four pictures wait on top of each other, so changing never shows an empty frame. */
function Picture({
  source,
  shown,
}: {
  source: (typeof PLACES)[number]["picture"];
  shown: boolean;
}) {
  const still = useReducedMotion();
  const on = useSharedValue(shown ? 1 : 0);
  useEffect(() => {
    const to = shown ? 1 : 0;
    on.set(still ? to : withTiming(to, { duration: 380 }));
  }, [shown, still, on]);
  const look = useAnimatedStyle(() => ({
    opacity: on.get(),
    transform: [{ scale: interpolate(on.get(), [0, 1], [1.06, 1]) }],
  }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, look]}>
      <Image source={source} alt="" contentFit="cover" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.olive },
  grow: { flexGrow: 1 },
  names: { paddingHorizontal: 20, paddingBottom: 18 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  name: { ...tight, fontFamily: fonts.serif, letterSpacing: -0.8, color: colors.onOlive },
  taken: { flex: 1, paddingTop: 4 },
  hours: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.quiet },
  photo: { flexGrow: 1, minHeight: 170, overflow: "hidden", backgroundColor: colors.raised },
  offer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  words: { flex: 1, gap: 3 },
  what: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.onOlive },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.quiet },
});
