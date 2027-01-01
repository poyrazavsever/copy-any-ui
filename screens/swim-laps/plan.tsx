import { Minus, Plus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Action } from "./action";
import { clock, guess, type Last, metres, type Part, total } from "./data";
import { colors, fonts, tight } from "./theme";

/** There and back, so you always end where your towel is. */
const STEP = 2;
const LEAST = 2;
const MOST = 60;
const SHORTEST = 92;

type Props = { plan: Part[]; last: Last; onChange: (plan: Part[]) => void; onStart: () => void };

/** The session as lanes: the longer you swim, the longer the lane. */
export function Plan({ plan, last, onChange, onStart }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState("main");
  const longest = Math.max(...plan.map((part) => part.lengths));

  const change = (id: string, by: number) =>
    onChange(plan.map((part) => (part.id === id ? { ...part, lengths: part.lengths + by } : part)));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 16 }}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1}
          style={[styles.title, { fontSize: width * 0.2, lineHeight: width * 0.23 }]}
        >
          {metres(total(plan))}
          <Text style={{ fontSize: width * 0.09 }}> m</Text>
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.about}>
          {total(plan)} lengths, about {guess(plan)} minutes
        </Text>

        <View style={styles.lanes}>
          {plan.map((part) => (
            <View key={part.id} style={styles.lane}>
              <View style={styles.words}>
                <View style={styles.name}>
                  <Text maxFontSizeMultiplier={1.2} style={styles.part}>
                    {part.name}
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.stroke}>
                    {part.stroke}
                  </Text>
                </View>
                {open === part.id && (
                  <>
                    <Turn
                      less
                      name={part.name}
                      off={part.lengths <= LEAST}
                      onPress={() => change(part.id, -STEP)}
                    />
                    <Turn
                      name={part.name}
                      off={part.lengths >= MOST}
                      onPress={() => change(part.id, STEP)}
                    />
                  </>
                )}
              </View>
              <Lane
                part={part}
                on={open === part.id}
                long={Math.max((part.lengths / longest) * (width - 20), SHORTEST)}
                onPress={() => setOpen(part.id)}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Action label="Start swimming" onPress={onStart} />
        <Text maxFontSizeMultiplier={1.2} style={styles.last}>
          {last.when}: {last.metres.toLocaleString("en-GB")} m in {clock(last.seconds)}
        </Text>
      </View>
    </View>
  );
}

type LaneProps = { part: Part; on: boolean; long: number; onPress: () => void };

function Lane({ part, on, long, onPress }: LaneProps) {
  const still = useReducedMotion();
  const wide = useSharedValue(long);
  useEffect(() => {
    wide.set(still ? long : withSpring(long, { stiffness: 220, damping: 26 }));
  }, [long, still, wide]);
  const box = useAnimatedStyle(() => ({ width: wide.get() }));

  return (
    <Animated.View style={box}>
      <Pressable
        role="button"
        aria-label={`${part.name}, ${metres(part.lengths)} metres ${part.stroke.toLowerCase()}, ${part.how}`}
        aria-expanded={on}
        onPress={onPress}
        style={[styles.bar, on && { backgroundColor: colors.ink }]}
      >
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.05}
          style={[styles.metres, on && { color: colors.white }]}
        >
          {metres(part.lengths)} m
        </Text>
      </Pressable>
    </Animated.View>
  );
}

type TurnProps = { less?: boolean; name: string; off: boolean; onPress: () => void };

function Turn({ less, name, off, onPress }: TurnProps) {
  const Icon = less ? Minus : Plus;
  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${less ? "50 metres less" : "50 metres more"}`}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.turn, off && { opacity: 0.4 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={22} strokeWidth={2.5} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.water },
  title: {
    ...tight,
    paddingHorizontal: 20,
    letterSpacing: -2,
    fontFamily: fonts.number,
    color: colors.ink,
  },
  about: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  lanes: { flexGrow: 1, justifyContent: "space-evenly", marginTop: 14 },
  lane: { paddingBottom: 12 },
  words: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 20,
    paddingRight: 12,
  },
  name: { flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 10 },
  part: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 24, color: colors.ink },
  stroke: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.ink },
  bar: {
    minHeight: 54,
    justifyContent: "center",
    paddingLeft: 20,
    borderTopRightRadius: 22,
    borderBottomRightRadius: 22,
    backgroundColor: colors.white,
  },
  metres: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.ink },
  turn: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  foot: { gap: 12, paddingHorizontal: 20, paddingTop: 8 },
  last: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
});
