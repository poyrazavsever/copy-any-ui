import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PETS, type Pet, type PetId, type Visit } from "./data";
import { Button, Portrait } from "./parts";
import { colors, fonts, tight } from "./theme";

const BEHIND = 0.66;

type Props = {
  pet: Pet;
  visit?: Visit;
  onPet: (id: PetId) => void;
  onHealth: () => void;
  onVisit: () => void;
};

export function Pets({ pet, visit, onPet, onHealth, onVisit }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [stage, setStage] = useState(height * 0.42);
  const tall = Math.min(stage, width * 0.9);
  const next = pet.shots.find((shot) => shot.next);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 18 }}>
        <View aria-live="polite" style={styles.words}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: Math.min(width * 0.19, height * 0.095) }]}
          >
            {pet.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.about}>
            {pet.about}
          </Text>
        </View>
        <View
          role="radiogroup"
          aria-label="Your pets"
          onLayout={(event) => setStage(event.nativeEvent.layout.height)}
          style={styles.stage}
        >
          {PETS.map((one, side) => (
            <Standing
              key={one.id}
              pet={one}
              side={side === 0 ? "left" : "right"}
              height={tall}
              on={one.id === pet.id}
              onPress={() => onPet(one.id)}
            />
          ))}
        </View>
        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.next}>
            {visit
              ? `Visit on ${visit.day} at ${visit.hour}`
              : `${next?.name} vaccination on ${next?.date.replace(/ \d+$/, "")}`}
          </Text>
          <View style={styles.buttons}>
            <Button word="Health book" onPress={onHealth} />
            <Button word={visit ? "Change visit" : "Book a visit"} quiet onPress={onVisit} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

type StandingProps = {
  pet: Pet;
  side: "left" | "right";
  height: number;
  on: boolean;
  onPress: () => void;
};

/** Tapped, the pet comes a step forward and the other one makes room. */
function Standing({ pet, side, height, on, onPress }: StandingProps) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const near = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    const to = on ? 1 : 0;
    near.set(still ? to : withSpring(to, { stiffness: 170, damping: 19 }));
  }, [on, still, near]);

  const wide = height * pet.ratio;
  // In front, a pet leans a little out of the screen, so the face of the one behind stays free.
  const front = Math.min(0, width * 0.64 - wide);
  const back = -wide * (1 - BEHIND) * 0.5;
  const out = side === "left" ? 1 : -1;
  const step = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(near.get(), [0, 1], [back, front]) * out },
      { scale: interpolate(near.get(), [0, 1], [BEHIND, 1]) },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.standing,
        { [side]: 0, width: wide, height, zIndex: on ? 1 : 0, transformOrigin: "bottom" },
        step,
      ]}
    >
      <Pressable role="radio" aria-checked={on} aria-label={pet.name} onPress={onPress}>
        <Portrait pet={pet} height={height} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.lilac },
  words: { paddingHorizontal: 24 },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.5, color: colors.cocoa },
  about: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 19,
    lineHeight: 26,
    color: colors.onLilacMuted,
  },
  stage: { flex: 1, minHeight: 230, marginTop: 14 },
  standing: { position: "absolute", bottom: 0 },
  foot: { paddingTop: 20, paddingHorizontal: 16, backgroundColor: colors.cream },
  next: {
    ...tight,
    marginBottom: 16,
    paddingHorizontal: 8,
    fontFamily: fonts.medium,
    fontSize: 19,
    lineHeight: 25,
    color: colors.cocoa,
  },
  buttons: { flexDirection: "row", gap: 8 },
});
