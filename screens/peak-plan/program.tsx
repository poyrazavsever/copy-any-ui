import { ArrowLeft } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  ReduceMotion,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { climbOf, lengthOf, metres, type Peak, profileOf } from "./data";
import { Action } from "./parts";
import { Profile } from "./profile";
import { colors, fonts, tight } from "./theme";

type Props = { peak: Peak; joined: boolean; onJoin: () => void; onBack: () => void };

export function Program({ peak, joined, onJoin, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const profile = useMemo(() => profileOf(peak), [peak]);
  const { heights, ends, total, topAt, steps } = profile;
  // Opens on the summit.
  const at = useSharedValue(topAt);
  const [step, setStep] = useState(Math.round(topAt * steps));

  useAnimatedReaction(
    () => Math.round(at.get() * steps),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setStep, now);
    },
  );
  const go = (to: number) =>
    at.set(still ? to : withTiming(to, { duration: 620, easing: Easing.inOut(Easing.cubic) }));

  const day = Math.max(
    0,
    ends.findIndex((end) => step / steps <= end + 1e-6),
  );
  const km = ((step / steps) * total).toFixed(1);
  const high = metres(heights[step] ?? 0);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 8 }}>
        <View style={styles.bar}>
          <Pressable
            role="button"
            aria-label="Back"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={26} color={colors.snow} />
          </Pressable>
          <Text role="heading" maxFontSizeMultiplier={1.3} style={styles.title}>
            {peak.name}, {peak.dates}
          </Text>
        </View>

        <View style={styles.reading}>
          <Text
            maxFontSizeMultiplier={1.05}
            style={[styles.high, { fontSize: Math.min(width * 0.17, 72) }]}
          >
            {high} m
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.km}>
            {km} km
          </Text>
        </View>
        <Profile
          profile={profile}
          at={at}
          tall={Math.min(height * 0.26, 220)}
          label={`Day ${day + 1}, ${km} kilometres, ${high} metres high`}
          onStep={(by) => go(Math.min(Math.max(at.get() + by * 0.05, 0), 1))}
        />

        <View style={styles.days}>
          {peak.days.map((one, index) => {
            const on = index === day;
            return (
              <Pressable
                key={one.title}
                role="button"
                aria-expanded={on}
                onPress={() => go(ends[index] ?? 1)}
                style={({ pressed }) => [
                  styles.day,
                  index > 0 && styles.divided,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.number, on && { color: colors.orange }]}
                >
                  {index + 1}
                </Text>
                <View style={styles.words}>
                  <Text style={styles.name}>{one.title}</Text>
                  <Text style={styles.facts}>
                    {lengthOf(one)} km,{" "}
                    {climbOf(one) > 0 ? `${metres(climbOf(one))} m up` : "all downhill"}
                  </Text>
                  {on && (
                    <Animated.Text
                      entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}
                      style={styles.text}
                    >
                      {one.text}
                    </Animated.Text>
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Action
          quiet={joined}
          label={joined ? "You have a place. Leave the trip" : `Join for €${peak.euros}`}
          onPress={onJoin}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.slate },
  bar: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14 },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.snow },
  reading: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    marginTop: 10,
    paddingHorizontal: 24,
  },
  high: {
    ...tight,
    fontFamily: fonts.giant,
    fontVariant: ["tabular-nums"],
    color: colors.snow,
  },
  km: {
    ...tight,
    fontFamily: fonts.number,
    fontSize: 28,
    fontVariant: ["tabular-nums"],
    color: colors.muted,
  },
  days: { paddingHorizontal: 24, paddingTop: 8 },
  day: { flexDirection: "row", gap: 18, paddingVertical: 14 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  number: {
    ...tight,
    width: 30,
    fontFamily: fonts.giant,
    fontSize: 46,
    lineHeight: 48,
    color: colors.muted,
  },
  words: { flex: 1, gap: 3 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 24, color: colors.snow },
  facts: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  text: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.snow,
  },
  foot: {
    paddingHorizontal: 24,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
