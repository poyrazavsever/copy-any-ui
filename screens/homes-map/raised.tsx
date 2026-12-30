import { Image } from "expo-image";
import { ArrowRight } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import type { Home } from "./data";
import { colors, fonts, RADIUS, tight } from "./theme";

const RISE = { stiffness: 150, damping: 21, mass: 1 };

type Props = { home: Home; bottom: number; onOpen: () => void };

/** The photo of the chosen home comes up from below and covers the one before it. */
export function Raised({ home, bottom, onOpen }: Props) {
  const [pair, setPair] = useState<{ now: Home; before: Home | null }>({ now: home, before: null });
  // Remember the last home while rendering, so the old card never blinks away.
  if (pair.now.id !== home.id) setPair({ now: home, before: pair.now });

  return (
    <View style={[styles.place, { bottom }]}>
      {pair.before && (
        <View key={pair.before.id} aria-hidden style={styles.under}>
          <Card home={pair.before} rises={false} onOpen={onOpen} />
        </View>
      )}
      <Card key={pair.now.id} home={pair.now} rises={pair.before !== null} onOpen={onOpen} />
    </View>
  );
}

function Card({ home, rises, onOpen }: { home: Home; rises: boolean; onOpen: () => void }) {
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [start] = useState(rises && !still ? 1 : 0);
  const below = useSharedValue(start);

  useEffect(() => {
    if (start) below.set(withSpring(0, RISE));
  }, [start, below]);
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: below.get() * 380 }] }));

  return (
    <Animated.View style={[styles.card, rise]}>
      <Pressable
        role="button"
        aria-label={`See ${home.name}`}
        onPress={onOpen}
        style={({ pressed }) => pressed && { opacity: 0.85 }}
      >
        <Image
          alt=""
          source={home.photo}
          contentPosition={{ left: "50%", top: home.ratio < 1 ? "86%" : "60%" }}
          style={{ height: Math.min((width - 28) / 1.5, height * 0.29) }}
        />
        <View style={styles.words}>
          <View style={{ flex: 1 }}>
            <Text maxFontSizeMultiplier={1.2} style={styles.name}>
              {home.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.line}>
              Sleeps {home.sleeps}, €{home.price} a night
            </Text>
          </View>
          <View style={styles.go}>
            <ArrowRight size={24} strokeWidth={2.2} color={colors.onTerracotta} />
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { position: "absolute", right: 14, left: 14 },
  under: { position: "absolute", right: 0, bottom: 0, left: 0, pointerEvents: "none" },
  card: {
    overflow: "hidden",
    backgroundColor: colors.cream,
    borderRadius: RADIUS,
    boxShadow: "0px 10px 28px rgba(90, 50, 25, 0.22)",
  },
  words: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    paddingLeft: 20,
    paddingRight: 16,
  },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.ink },
  line: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  go: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.terracotta,
    borderRadius: 26,
  },
});
