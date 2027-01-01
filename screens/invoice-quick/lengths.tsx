import { useEffect } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { add, euros, type Invoice, type State, stateOf } from "./data";
import { colors, fonts, tight } from "./theme";

const SPRING = { stiffness: 260, damping: 28 };
const STATES: { id: State; name: string; color: string }[] = [
  { id: "owed", name: "Owed", color: colors.owed },
  { id: "late", name: "Late", color: colors.ink },
  { id: "paid", name: "Paid", color: colors.green },
];
/** A short length still has room for its sum. */
const LEAST = 64;
const GAP = 3;

type Props = {
  invoices: Invoice[];
  picked: State | null;
  high: number;
  onPick: (state: State | null) => void;
};

/** All the month's money as one bar in three lengths. Touch one and the list shows only those. */
export function Lengths({ invoices, picked, high, onPick }: Props) {
  const { width } = useWindowDimensions();
  const total = add(invoices);
  const parts = STATES.map((state) => ({
    ...state,
    sum: add(invoices.filter((one) => stateOf(one) === state.id)),
  })).filter((part) => part.sum > 0);

  const room = width - 40 - GAP * (parts.length - 1);
  const small = parts.filter((part) => (part.sum / total) * room < LEAST);
  const rest = total - small.reduce((all, part) => all + part.sum, 0);

  return (
    <View style={styles.row}>
      {parts.map((part) => (
        <Length
          key={part.id}
          name={part.name}
          sum={part.sum}
          color={part.color}
          long={small.includes(part) ? LEAST : (part.sum / rest) * (room - LEAST * small.length)}
          high={high}
          level={picked === null ? 0.72 : picked === part.id ? 1 : 0.3}
          on={picked === part.id}
          onPress={() => onPick(picked === part.id ? null : part.id)}
        />
      ))}
    </View>
  );
}

type LengthProps = {
  name: string;
  sum: number;
  color: string;
  long: number;
  high: number;
  level: number;
  on: boolean;
  onPress: () => void;
};

function Length({ name, sum, color, long, high, level, on, onPress }: LengthProps) {
  const still = useReducedMotion();
  const wide = useSharedValue(long);
  const tall = useSharedValue(level);

  useEffect(() => {
    wide.set(still ? long : withSpring(long, SPRING));
    tall.set(still ? level : withSpring(level, SPRING));
  }, [long, level, still, wide, tall]);

  const box = useAnimatedStyle(() => ({ width: wide.get() }));
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleY: tall.get() }] }));

  return (
    <Animated.View style={box}>
      <Pressable
        role="button"
        aria-label={`${name}, ${euros(sum, true)}. ${on ? "Show all invoices" : "Show only these"}`}
        onPress={onPress}
      >
        <View style={{ height: high }}>
          <Animated.View style={[styles.fill, { backgroundColor: color }, fill]} />
        </View>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={[styles.name, on && { color: colors.ink }]}
        >
          {name}
        </Text>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.1} style={styles.sum}>
          {euros(sum, true)}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: GAP, paddingHorizontal: 20 },
  fill: { flex: 1, transformOrigin: "bottom" },
  name: {
    ...tight,
    paddingTop: 10,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  sum: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 22,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
