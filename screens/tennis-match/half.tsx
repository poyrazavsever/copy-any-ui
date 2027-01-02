import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { ALLEY, type Court, SERVICE } from "./court";
import { NAMES } from "./data";
import { type Score, type Side, shown } from "./score";
import { colors, fonts, tight } from "./theme";

type Props = {
  side: Side;
  far: boolean;
  score: Score;
  court: Court;
  height: number;
  onPress: () => void;
  onHold: (held: boolean) => void;
};

/** One player's half: all of it is the button. Mount it anew when the players change ends. */
export function Half({ side, far, score, court, height, onPress, onHold }: Props) {
  const still = useReducedMotion();
  // After a change of ends the players walk in from the net.
  const at = useSharedValue(score.changed && !still ? 0 : 1);
  useEffect(() => {
    at.set(
      still
        ? 1
        : withDelay(350, withTiming(1, { duration: 450, easing: Easing.out(Easing.cubic) })),
    );
  }, [at, still]);
  const walk = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateY: (1 - at.get()) * (far ? 70 : -70) }],
  }));

  const net = court.y + court.height / 2;
  const back = (court.height / 2) * (1 - SERVICE);
  const size = Math.min(back * 0.86, court.width * 0.28, 124);
  const games = score.sets.map((set) => set[side]);
  const points = shown(score, side);
  const over = score.winner !== undefined;
  return (
    <Pressable
      role="button"
      disabled={over}
      aria-disabled={over}
      aria-label={`Point to ${NAMES[side]}, now ${points}, games ${games.join(", ")}`}
      onPress={onPress}
      onPressIn={() => onHold(true)}
      onPressOut={() => onHold(false)}
      style={[styles.half, far ? { top: 0, height: net } : { top: net, height: height - net }]}
    >
      <Animated.View
        style={[
          styles.back,
          {
            height: back,
            left: court.x + court.width * ALLEY,
            right: court.x + court.width * ALLEY,
          },
          far ? { top: court.y } : { bottom: height - court.y - court.height },
          walk,
        ]}
      >
        <View style={styles.who}>
          <Text maxFontSizeMultiplier={1.1} style={styles.name}>
            {NAMES[side]}
          </Text>
          <View style={styles.games}>
            {games.map((count, set) => (
              <Text
                // biome-ignore lint/suspicious/noArrayIndexKey: sets never change places
                key={set}
                maxFontSizeMultiplier={1.1}
                style={[styles.count, set === games.length - 1 && styles.now]}
              >
                {count}
              </Text>
            ))}
          </View>
        </View>
        {!over && (
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.points, { fontSize: size, lineHeight: size * 1.06 }]}
          >
            {points}
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  half: { position: "absolute", left: 0, right: 0 },
  back: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
  },
  who: { gap: 2 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 22, lineHeight: 28, color: colors.white },
  games: { flexDirection: "row", gap: 11 },
  count: { ...tight, fontFamily: fonts.body, fontSize: 20, lineHeight: 26, color: colors.white },
  now: { fontFamily: fonts.heavy, color: colors.ball },
  points: {
    ...tight,
    fontFamily: fonts.heavy,
    letterSpacing: -3,
    fontVariant: ["lining-nums"],
    color: colors.white,
  },
});
