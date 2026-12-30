import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { SmallFace } from "./face";
import { fonts, ink, MOODS, tight } from "./theme";

type Props = { days: { day: string; mood: number }[]; size: number };

/** Seven days side by side. They pop in from Monday on, and today, the last one, lands hardest. */
export function Week({ days, size }: Props) {
  return (
    <View style={styles.week}>
      {days.map(({ day, mood }, index) => (
        <View
          key={day}
          role="img"
          aria-label={`${day}: ${MOODS[mood]?.word}`}
          style={[styles.day, { width: size }]}
        >
          <Pop wait={index * 40} strong={index === days.length - 1}>
            <SmallFace mood={mood} size={size} />
          </Pop>
          <Text
            aria-hidden
            maxFontSizeMultiplier={1.2}
            style={[styles.letter, index === days.length - 1 && styles.today]}
          >
            {day[0]}
          </Text>
        </View>
      ))}
    </View>
  );
}

function Pop(props: { wait: number; strong: boolean; children: React.ReactNode }) {
  const { wait, strong, children } = props;
  const still = useReducedMotion();
  const scale = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    const spring = { stiffness: 320, damping: strong ? 11 : 19 };
    scale.set(still ? 1 : withDelay(wait + (strong ? 120 : 0), withSpring(1, spring)));
  }, [wait, strong, still, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return <Animated.View style={pop}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  week: { flexDirection: "row", justifyContent: "space-between" },
  day: { alignItems: "center", gap: 4 },
  letter: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: ink },
  today: { fontFamily: fonts.display },
});
