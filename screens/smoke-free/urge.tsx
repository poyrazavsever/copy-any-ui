import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, INSTEAD, WAVE } from "./data";
import { Link, Main } from "./parts";
import { Sea } from "./sea";
import { colors, fonts, tight } from "./theme";

type Props = { into: number; onDays: () => void; onReasons: (seconds: number) => void };

/** Three minutes, one wave, one small thing to do. */
export function Urge({ into, onDays, onReasons }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [seconds, setSeconds] = useState(into);
  const [idea, setIdea] = useState(0);
  const [round, setRound] = useState(0);
  const [high, setHigh] = useState(height * 0.4);
  const over = seconds >= WAVE;

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new round starts the clock again
  useEffect(() => {
    if (over) return;
    // Read from the phone's clock, so the three minutes also pass while the phone sleeps.
    const since = Date.now() - seconds * 1000;
    const timer = setInterval(
      () => setSeconds(Math.min(Math.floor((Date.now() - since) / 1000), WAVE)),
      250,
    );
    return () => clearInterval(timer);
  }, [over, round]);

  const size = Math.min(width * 0.33, height * 0.16);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <Pressable
        role="button"
        aria-label="Back to your days"
        onPress={onDays}
        style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}
      >
        <X size={28} strokeWidth={1.75} color={colors.white} />
      </Pressable>

      <View style={styles.top}>
        <Text
          role="timer"
          aria-label={`${clock(WAVE - seconds)} left`}
          allowFontScaling={false}
          style={[styles.time, { fontSize: size, lineHeight: size * 1.14 }]}
        >
          {clock(WAVE - seconds)}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.say}>
          {over ? "That was the wave." : "Put your thumb on it and ride along."}
        </Text>
      </View>

      <View style={styles.sea} onLayout={(event) => setHigh(event.nativeEvent.layout.height)}>
        <Sea key={round} width={width} height={high} seconds={seconds} running={!over} />
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {over ? (
          <>
            <Main text="Back to your days" onPress={onDays} />
            <Link
              light
              text="Still there, one more wave"
              onPress={() => {
                setSeconds(0);
                setRound(round + 1);
              }}
            />
          </>
        ) : (
          <>
            <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.idea}>
              {INSTEAD[idea]}
            </Text>
            <View style={styles.links}>
              <Link
                light
                text="Something else"
                onPress={() => setIdea((idea + 1) % INSTEAD.length)}
              />
              <Link light text="My reasons" onPress={() => onReasons(seconds)} />
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  close: {
    width: 48,
    height: 48,
    marginLeft: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  top: { paddingHorizontal: 24 },
  time: {
    ...tight,
    marginLeft: -3,
    letterSpacing: -3,
    fontFamily: fonts.thin,
    color: colors.white,
  },
  say: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.onNight },
  sea: { flex: 1, overflow: "hidden" },
  foot: { marginTop: -1, paddingHorizontal: 24, paddingTop: 4, backgroundColor: colors.wave },
  idea: {
    ...tight,
    minHeight: 76,
    fontFamily: fonts.light,
    fontSize: 29,
    lineHeight: 38,
    color: colors.white,
  },
  links: { flexDirection: "row", flexWrap: "wrap", columnGap: 28, marginTop: 8 },
});
