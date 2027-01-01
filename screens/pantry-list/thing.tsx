import { type ReactNode, useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Amount } from "./amount";
import { daysLeft, SHELVES, type Shelf, type Thing } from "./data";
import { Item } from "./item";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  thing: Thing;
  onLeft: (left: number) => void;
  onMove: (shelf: Shelf) => void;
  /** Eaten or thrown away: either way it leaves the kitchen. */
  onGone: () => void;
  onBack: () => void;
};

export function ThingPage({ thing, onLeft, onMove, onGone, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.125, 52);
  const columns = thing.total > 4 ? 3 : 2;
  const rows = Math.ceil(thing.total / columns);
  // The field in the middle takes what the words and buttons leave.
  const field = Math.max(150, height - insets.top - Math.max(insets.bottom, 14) - title - 382);
  const size = Math.min((width - 40 - 16 * (columns - 1)) / columns, field / rows - 12, 168);
  const places = Array.from({ length: thing.total }, (_, place) => `${thing.id}-${place}`);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
          >
            {thing.name}
          </Text>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.2}
            style={[styles.days, thing.days < 3 && { color: colors.red }]}
          >
            {`${daysLeft(thing.days)} left`}
          </Text>
        </View>

        <View aria-hidden style={[styles.field, { minHeight: field }]}>
          <View style={[styles.grid, { width: columns * size + (columns - 1) * 16 }]}>
            {places.map((place, index) => (
              <Piece key={place} here={index < thing.left} size={size}>
                <Item thing={thing} size={size} />
              </Piece>
            ))}
          </View>
        </View>

        <View style={styles.side}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.label}>
            {`${thing.left} of ${thing.total} left`}
          </Text>
          <Amount name={thing.name} left={thing.left} total={thing.total} onLeft={onLeft} />
          <View role="radiogroup" aria-label="Where it is" style={styles.shelves}>
            {SHELVES.map((shelf) => {
              const on = shelf.id === thing.shelf;
              return (
                <Pressable
                  key={shelf.id}
                  role="radio"
                  aria-checked={on}
                  onPress={() => onMove(shelf.id)}
                  style={[styles.shelf, on && styles.shelfOn]}
                >
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.shelfWord, on && { color: colors.white }]}
                  >
                    {shelf.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button quiet word="Thrown away" onPress={onGone} />
        <Button word="All eaten" onPress={onGone} />
      </View>
    </View>
  );
}

type PieceProps = { here: boolean; size: number; children: ReactNode };

/** Shrinks to a small dot when it is used up, so you see how many there were. */
function Piece({ here, size, children }: PieceProps) {
  const still = useReducedMotion();
  const on = useSharedValue(here ? 1 : 0);
  useEffect(() => {
    const to = here ? 1 : 0;
    on.set(still ? to : withSpring(to, { stiffness: 260, damping: here ? 15 : 28 }));
  }, [here, still, on]);
  const thing = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, on.get() * 3)),
    transform: [{ scale: Math.max(0, on.get()) }],
  }));
  return (
    <View style={[styles.piece, { width: size, height: size }]}>
      <View style={styles.dot} />
      <Animated.View style={[StyleSheet.absoluteFill, thing]}>{children}</Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  side: { paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -1.2, color: colors.ink },
  days: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 27, color: colors.muted },
  field: { flex: 1, alignItems: "center", justifyContent: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 16, rowGap: 12 },
  piece: { alignItems: "center", justifyContent: "center" },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.glass },
  label: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  shelves: { flexDirection: "row", gap: 8, marginTop: 12, marginBottom: 8 },
  shelf: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cold,
    borderRadius: 8,
  },
  shelfOn: { backgroundColor: colors.ink },
  shelfWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
  foot: { flexDirection: "row", gap: 8, paddingTop: 10, paddingHorizontal: 20 },
});
