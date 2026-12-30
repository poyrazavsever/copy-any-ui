import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useReducedMotion,
} from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

export type Person = { id: string; name: string; initials: string };

type Props = { people: Person[]; chosen: string; locked: boolean; onChoose: (id: string) => void };

/** One line of discs. The chosen one is filled and says its name; once `locked`, it is the only one. */
export function People({ people, chosen, locked, onChoose }: Props) {
  const still = useReducedMotion();
  const slide = still ? undefined : LinearTransition.springify().stiffness(260).damping(26);

  return (
    <View role="radiogroup" aria-label="Send to" style={styles.line}>
      {people.map((person) => {
        if (locked && person.id !== chosen) return null;
        const on = person.id === chosen;
        return (
          <Animated.View
            key={person.id}
            layout={slide}
            exiting={still ? undefined : FadeOut.duration(120)}
          >
            <Pressable
              role="radio"
              aria-checked={on}
              aria-label={person.name}
              aria-disabled={locked}
              disabled={locked}
              onPress={() => onChoose(person.id)}
              style={({ pressed }) => [styles.person, pressed && { opacity: 0.6 }]}
            >
              <View style={[styles.disc, on && styles.discOn]}>
                <Text allowFontScaling={false} style={[styles.initials, on && styles.initialsOn]}>
                  {person.initials}
                </Text>
              </View>
              {on && (
                <Animated.Text
                  entering={still ? undefined : FadeIn.duration(180)}
                  maxFontSizeMultiplier={1.2}
                  style={styles.name}
                >
                  {person.name}
                </Animated.Text>
              )}
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: "row", alignItems: "center", gap: 8 },
  person: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 },
  disc: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 24,
  },
  discOn: { backgroundColor: colors.ink },
  initials: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  initialsOn: { color: colors.onInk },
  name: {
    ...tight,
    marginRight: 10,
    fontFamily: fonts.bold,
    fontSize: 24,
    letterSpacing: -0.6,
    color: colors.ink,
  },
});
