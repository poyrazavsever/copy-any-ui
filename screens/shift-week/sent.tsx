import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Day, Hours, Person } from "./data";
import { BackButton, Face, RoundButton, ShiftPill } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: Day;
  shift: Hours;
  person: Person;
  onUndo: () => void;
  onBack: () => void;
};

/** The shift slides down to the one you asked and stays with them until they answer. */
export function Sent({ day, shift, person, onUndo, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const size = Math.min(width * 0.74, height * 0.36, 330);
  const face = useSharedValue(still ? 1 : 0);
  const pill = useSharedValue(still ? 1 : 0);

  useEffect(() => {
    if (still) return;
    face.set(withSpring(1, { mass: 1, stiffness: 210, damping: 24 }));
    pill.set(withDelay(140, withSpring(1, { mass: 1, stiffness: 150, damping: 21 })));
  }, [still, face, pill]);

  const grow = useAnimatedStyle(() => ({
    opacity: Math.min(1, face.get() * 1.6),
    transform: [{ scale: 0.72 + face.get() * 0.28 }],
  }));
  // Starts where it stood above the colleagues.
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (pill.get() - 1) * size * 0.78 }],
  }));

  return (
    <View style={[styles.page, { paddingTop: insets.top + (height < 640 ? 0 : 4) }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.back}>
          <BackButton onPress={onBack} />
        </View>
        <View style={styles.middle}>
          <Animated.View style={grow}>
            <Face person={person} size={size} ground={colors.onBlack} />
          </Animated.View>
          <Animated.View style={[styles.pill, slide]}>
            <ShiftPill day={day} shift={shift} />
          </Animated.View>
        </View>
        <View aria-live="polite" style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            You asked {person.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.text}>
            {day.name} stays yours until {person.name} says yes.
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={styles.half}>
          <RoundButton label="Take it back" quiet onPress={onUndo} />
        </View>
        <View style={styles.half}>
          <RoundButton label="Your week" onPress={onBack} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  content: { flexGrow: 1, paddingHorizontal: 12 },
  back: { marginLeft: -2 },
  middle: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 10 },
  pill: { alignSelf: "stretch", marginTop: -38 },
  words: { gap: 8, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 20 },
  title: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 38,
    lineHeight: 42,
    letterSpacing: -1.4,
    color: colors.onBlack,
  },
  text: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.onBlackMuted,
  },
  foot: { flexDirection: "row", gap: 8, paddingHorizontal: 12, paddingTop: 8 },
  half: { flex: 1 },
});
