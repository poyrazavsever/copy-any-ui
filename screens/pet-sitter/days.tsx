import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { DAYS } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { picked: number[]; off?: boolean; onPick: (day: number) => void };

/** The week in one strip. A piece of the lead ties together the days you ask for. */
export function Days({ picked, off, onPick }: Props) {
  const { width } = useWindowDimensions();
  return (
    <View role="group" aria-label="Days" style={{ paddingHorizontal: width < 360 ? 6 : 13 }}>
      <View style={styles.week}>
        {DAYS.map((day, index) => {
          const on = picked.includes(index);
          return (
            <Pressable
              key={day.name}
              role="checkbox"
              aria-checked={on}
              aria-disabled={!day.free || off}
              disabled={!day.free || off}
              aria-label={`${day.name} ${day.date}${day.free ? "" : ", not free"}`}
              onPress={() => onPick(index)}
              style={styles.day}
            >
              <Text
                allowFontScaling={false}
                style={[styles.name, day.free && { color: colors.chestnut }]}
              >
                {day.name}
              </Text>
              <View style={[styles.disc, day.free && styles.free, on && styles.on]}>
                <Text
                  allowFontScaling={false}
                  style={[
                    styles.date,
                    day.free && { color: colors.chestnut },
                    on && { color: colors.white },
                  ]}
                >
                  {day.date}
                </Text>
              </View>
              <Piece on={on} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function Piece({ on }: { on: boolean }) {
  const still = useReducedMotion();
  const long = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    long.set(still ? Number(on) : withSpring(Number(on), { stiffness: 300, damping: 30 }));
  }, [on, still, long]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scaleX: long.get() }] }));
  return <Animated.View style={[styles.piece, grow]} />;
}

const styles = StyleSheet.create({
  week: { flexDirection: "row" },
  day: { flex: 1, alignItems: "center" },
  name: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 20, color: colors.muted },
  disc: {
    width: 42,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    borderRadius: 16,
  },
  free: { backgroundColor: colors.skyPale },
  on: { backgroundColor: colors.chestnut },
  date: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.muted },
  piece: { alignSelf: "stretch", height: 6, marginTop: 8, backgroundColor: colors.lead },
});
