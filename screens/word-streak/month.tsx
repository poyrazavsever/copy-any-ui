import { useEffect } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
} from "react-native-reanimated";
import { MONTH } from "./data";
import { colors, fonts, tight } from "./theme";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The month as a grid. Days in a row run together into one yellow band. */
export function Month({ done }: { done: boolean }) {
  const { height } = useWindowDimensions();
  const tall = Math.min(46, Math.max(31, height * 0.053));
  const cells = Array.from({ length: 35 }, (_, index) => index - MONTH.blanks + 1);
  const studied = (day: number) =>
    MONTH.studied.includes(day) || (done && day === MONTH.today && day > 0);

  return (
    <View>
      <Text role="heading" style={styles.name}>
        {MONTH.name}
      </Text>
      <View aria-hidden style={styles.row}>
        {WEEK.map((name) => (
          <Text key={name} maxFontSizeMultiplier={1.2} style={styles.letter}>
            {name.slice(0, 1)}
          </Text>
        ))}
      </View>
      {[0, 7, 14, 21, 28].map((from) => (
        <View key={from} style={styles.row}>
          {cells.slice(from, from + 7).map((day, column) => {
            const real = day > 0 && day <= MONTH.days;
            const on = real && studied(day);
            return (
              <View
                key={day}
                role={real ? "img" : undefined}
                aria-label={real ? `${day}${on ? ", studied" : ""}` : undefined}
                style={[styles.cell, { height: tall }]}
              >
                {on && column > 0 && studied(day - 1) && (
                  <View style={[styles.band, { left: -1 }]} />
                )}
                {on && column < 6 && studied(day + 1) && (
                  <View style={[styles.band, { right: -1 }]} />
                )}
                {on && <Disc size={tall - 6} pops={day === MONTH.today} />}
                {real && !on && day === MONTH.today && (
                  <View style={[styles.today, { width: tall - 6, height: tall - 6 }]} />
                )}
                {real && (
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.day, (on || day === MONTH.today) && styles.dayOn]}
                  >
                    {day}
                  </Text>
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** A studied day. Today's springs in when the lesson is finished. */
function Disc({ size, pops }: { size: number; pops: boolean }) {
  const still = useReducedMotion();
  const big = useSharedValue(pops && !still ? 0 : 1);
  useEffect(() => {
    big.set(still ? 1 : withDelay(160, withSpring(1, { mass: 1, damping: 12, stiffness: 220 })));
  }, [still, big]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: big.get() }] }));
  return <Animated.View style={[styles.disc, { width: size, height: size }, pop]} />;
}

const styles = StyleSheet.create({
  name: { ...tight, marginBottom: 8, fontFamily: fonts.medium, fontSize: 20, color: colors.ink },
  row: { flexDirection: "row", marginHorizontal: -8 },
  letter: {
    ...tight,
    flex: 1,
    paddingBottom: 4,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 14,
    color: colors.inkSoft,
  },
  cell: { flex: 1, alignItems: "center", justifyContent: "center" },
  // Reaches a hair into the next cell, so rounding never leaves a gap.
  band: {
    position: "absolute",
    top: 3,
    bottom: 3,
    width: "51%",
    backgroundColor: colors.sun,
  },
  disc: { position: "absolute", backgroundColor: colors.sun, borderRadius: 30 },
  today: { position: "absolute", borderWidth: 2.5, borderColor: colors.ink, borderRadius: 30 },
  day: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.inkSoft,
  },
  dayOn: { fontFamily: fonts.medium, color: colors.ink },
});
