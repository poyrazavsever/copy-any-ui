import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { PLACES } from "./data";
import { colors, fonts, tight } from "./theme";

const ACROSS = 4;
const GAP = 12;
const SPRING = { stiffness: 260, damping: 24 };

type Props = {
  wide: number;
  /** About how deep one mat may be. */
  tall: number;
  taken: number[];
  place: number | null;
  onPlace: (place: number) => void;
};

/** Twelve mats in front of the mirror. The mint one slides to the place you tap. */
export function Floor({ wide, tall, taken, place, onPlace }: Props) {
  const still = useReducedMotion();
  const inner = wide - 40 - 2 * 16;
  const matWide = (inner - GAP * (ACROSS - 1)) / ACROSS;
  const matTall = Math.max(Math.min(tall, matWide * 1.5), 48);
  const spotOf = (one: number) => ({
    x: ((one - 1) % ACROSS) * (matWide + GAP),
    y: Math.floor((one - 1) / ACROSS) * (matTall + GAP),
  });
  const target = place ? spotOf(place) : null;
  const x = useSharedValue(target?.x ?? 0);
  const y = useSharedValue(target?.y ?? 0);
  const seen = useSharedValue(target ? 1 : 0);
  const toX = target?.x;
  const toY = target?.y;

  useEffect(() => {
    if (toX === undefined || toY === undefined) {
      seen.set(still ? 0 : withSpring(0, SPRING));
      return;
    }
    // The first choice grows where you tap; later ones slide over from the last.
    const jump = still || seen.get() < 0.5;
    x.set(jump ? toX : withSpring(toX, SPRING));
    y.set(jump ? toY : withSpring(toY, SPRING));
    seen.set(still ? 1 : withSpring(1, SPRING));
  }, [toX, toY, still, x, y, seen]);

  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { scale: Math.max(seen.get(), 0) },
    ],
  }));

  return (
    <View style={[styles.room, { width: wide - 40 }]}>
      <View aria-hidden style={styles.mirror} />
      <Text maxFontSizeMultiplier={1.1} style={styles.wall}>
        Mirror
      </Text>
      <View style={{ width: inner, height: matTall * 3 + GAP * 2 }}>
        <Animated.View
          aria-hidden
          style={[styles.you, { width: matWide, height: matTall }, move]}
        />
        {Array.from({ length: PLACES }, (_, index) => {
          const one = index + 1;
          const gone = taken.includes(one);
          const at = spotOf(one);
          return (
            <Pressable
              key={one}
              role="button"
              aria-label={gone ? `Place ${one}, taken` : `Place ${one}`}
              aria-pressed={place === one}
              aria-disabled={gone}
              disabled={gone}
              onPress={() => onPlace(one)}
              style={[
                styles.mat,
                { left: at.x, top: at.y, width: matWide, height: matTall },
                gone ? styles.gone : place !== one && styles.free,
              ]}
            >
              {!gone && (
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.number, place === one && { color: colors.night }]}
                >
                  {one}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.back}>
        <Text maxFontSizeMultiplier={1.1} style={styles.wall}>
          Window
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={styles.wall}>
          Door
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: {
    alignSelf: "center",
    marginTop: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: colors.line,
  },
  mirror: {
    height: 5,
    marginHorizontal: -16,
    backgroundColor: colors.white,
  },
  wall: {
    ...tight,
    paddingVertical: 11,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.muted,
  },
  back: { flexDirection: "row", justifyContent: "space-between" },
  you: { position: "absolute", left: 0, top: 0, backgroundColor: colors.mint },
  mat: { position: "absolute", alignItems: "center", justifyContent: "center" },
  gone: { backgroundColor: colors.plum },
  free: { borderWidth: 1.5, borderColor: colors.white },
  number: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.white },
});
