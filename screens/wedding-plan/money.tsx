import { ChevronDown } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { euros, type Task, WEDDING } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { more: Task[]; onToggle: (open: boolean) => void };

/** What is spent of what was set. Tap it to see where it went. */
export function Money({ more, onToggle }: Props) {
  const still = useReducedMotion();
  const [open, setOpen] = useState(false);
  const lines = [
    ...WEDDING.paid,
    ...more.map((task) => ({ what: task.title.replace("Pay the ", "The "), sum: task.costs ?? 0 })),
  ];
  const spent = lines.reduce((sum, line) => sum + line.sum, 0);
  const part = spent / WEDDING.budget;
  const full = useSharedValue(part);
  useEffect(() => {
    full.set(still ? part : withTiming(part, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, [part, still, full]);
  const bar = useAnimatedStyle(() => ({ width: `${full.get() * 100}%` }));

  return (
    <Pressable
      role="button"
      aria-expanded={open}
      aria-label={`${euros(spent)} spent of ${euros(WEDDING.budget)}. Where it went`}
      onPress={() => {
        onToggle(!open);
        setOpen(!open);
      }}
      style={({ pressed }) => [styles.panel, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.row}>
        <Text maxFontSizeMultiplier={1.2} style={styles.spent}>
          {euros(spent)}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.of}>
          spent of {euros(WEDDING.budget)}
        </Text>
        <View style={open && { transform: [{ rotate: "180deg" }] }}>
          <ChevronDown size={22} color={colors.ink} />
        </View>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.bar, bar]} />
      </View>
      {open && (
        <View style={{ paddingTop: 12 }}>
          {[...lines, { what: "Still free", sum: WEDDING.budget - spent }].map((line, index) => (
            <View key={line.what} style={styles.line}>
              <Text style={[styles.what, index === lines.length && styles.strong]}>
                {line.what}
              </Text>
              <Text style={[styles.what, index === lines.length && styles.strong]}>
                {euros(line.sum)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: {
    marginHorizontal: 16,
    marginBottom: 6,
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 20,
    backgroundColor: colors.lilac,
    borderRadius: 24,
  },
  row: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  spent: { ...tight, fontFamily: fonts.serif, fontSize: 30, lineHeight: 38, color: colors.ink },
  of: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  track: { height: 8, marginTop: 8, backgroundColor: colors.cloth, borderRadius: 4 },
  bar: { height: 8, backgroundColor: colors.poppy, borderRadius: 4 },
  line: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 },
  what: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink },
  strong: { fontFamily: fonts.strong },
});
