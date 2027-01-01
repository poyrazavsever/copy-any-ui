import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { clock, GAP } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  stops: string[];
  from: number;
  /** How many stops you have already passed. */
  behind: number;
  goal: number;
  onGoal: (goal: number) => void;
};

/** All stops of the ride. Tap the one where you want to get off. */
export function StopList({ stops, from, behind, goal, onGoal }: Props) {
  const { height } = useWindowDimensions();
  const high = Math.min(54, Math.max(44, height * 0.056));
  return (
    <View role="radiogroup" aria-label="Where you get off" style={styles.list}>
      {stops.map((name, index) => {
        const past = index < behind;
        const mine = index === goal;
        const color = past ? colors.muted : colors.ink;
        return (
          <Pressable
            key={name}
            role="radio"
            aria-checked={mine}
            aria-disabled={past}
            disabled={past}
            onPress={() => onGoal(index)}
            style={({ pressed }) => [
              styles.stop,
              { minHeight: high },
              pressed && { opacity: 0.55 },
            ]}
          >
            <View aria-hidden style={styles.rail}>
              <View style={[styles.half, index === 0 && styles.none]} />
              <View style={[styles.half, index === stops.length - 1 && styles.none]} />
              <View style={[styles.dot, past && styles.past, mine && styles.mine]} />
            </View>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.name, { color }, mine && { fontFamily: fonts.strong }]}
            >
              {name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[styles.time, { color }]}>
              {clock(from + (index + 1) * GAP)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 20, paddingVertical: 8, backgroundColor: colors.paper },
  stop: { flexDirection: "row", alignItems: "center", gap: 14 },
  rail: { width: 22, alignSelf: "stretch", alignItems: "center" },
  half: { width: 3, flex: 1, backgroundColor: colors.ink },
  none: { backgroundColor: "transparent" },
  dot: {
    position: "absolute",
    top: "50%",
    width: 14,
    height: 14,
    marginTop: -7,
    backgroundColor: colors.paper,
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: 7,
  },
  past: { backgroundColor: colors.ink },
  mine: {
    width: 22,
    height: 22,
    marginTop: -11,
    borderWidth: 6,
    borderColor: colors.red,
    borderRadius: 11,
  },
  name: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 19 },
  time: { ...tight, fontFamily: fonts.body, fontSize: 17, fontVariant: ["tabular-nums"] },
});
