import { ArrowLeft, Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Move as MoveData, once, PHYSIO, stepAt } from "./data";
import { Leg } from "./leg";
import { Pill, Round } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  move: MoveData;
  /** Seconds already done. */
  from: number;
  next?: MoveData;
  onDone: () => void;
  onNext: () => void;
  onNote: () => void;
  onBack: () => void;
};

/** The leg shows how slow is slow enough, and counts with you. */
export function Move({ move, from, next, onDone, onNext, onNote, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [at, setAt] = useState(from);
  const [playing, setPlaying] = useState(from === 0);
  const [hurts, setHurts] = useState(false);
  const all = once(move) * move.times;
  const finished = at >= all;
  const { number, phase, left } = stepAt(move, Math.min(at, all - 1));
  const leg = useSharedValue(phase === "hold" ? 1 : 0);
  const running = playing && !finished;

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setAt((now) => now + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (finished) onDone();
  }, [finished, onDone]);

  // The leg takes exactly as long as the count, also after a pause in the middle.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `left` changes every second, only its value at the start counts
  useEffect(() => {
    const end = phase === "go" || phase === "hold" ? 1 : 0;
    if (!running) {
      cancelAnimation(leg);
      if (finished) leg.set(0);
      return;
    }
    leg.set(
      still ? end : withTiming(end, { duration: left * 1000, easing: Easing.inOut(Easing.sin) }),
    );
  }, [phase, number, running, finished, still, leg]);

  const say = finished
    ? "Well done, rest the leg"
    : phase === "rest"
      ? "Breathe"
      : move[phase as "go" | "hold" | "back"];

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.head}>
        <Round icon={ArrowLeft} label="Back" onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {move.name}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View>
          <Leg move={move} wide={Math.min(width, height * 0.5)} room={width} at={leg} />
        </View>

        {hurts ? (
          <View aria-live="polite" style={styles.hurts}>
            <Text maxFontSizeMultiplier={1.2} style={styles.say}>
              Then stop here
            </Text>
            <Text style={styles.text}>
              Put the leg up and tell {PHYSIO} before you do this move again. Hot, very swollen or
              suddenly much worse? Call your doctor today.
            </Text>
            <Pill text={`Write to ${PHYSIO}`} onPress={onNote} />
          </View>
        ) : (
          <View style={styles.side}>
            <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.say}>
              {say}
            </Text>
            <View style={styles.count}>
              <Text allowFontScaling={false} style={styles.number}>
                {finished ? move.times : left}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.unit}>
                {finished ? "times" : left === 1 ? "second" : "seconds"}
              </Text>
            </View>
            <View
              role="img"
              aria-label={`${finished ? move.times : number} of ${move.times} done`}
              style={styles.pips}
            >
              {Array.from({ length: move.times }, (_, index) => (
                <View
                  // biome-ignore lint/suspicious/noArrayIndexKey: the pips never change order
                  key={index}
                  style={[
                    styles.pip,
                    (finished || index < number) && { backgroundColor: colors.blue },
                    !finished && index === number && { backgroundColor: colors.coral },
                  ]}
                />
              ))}
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.text}>
              {finished ? `All ${move.times} done` : `Number ${number + 1} of ${move.times}`}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {hurts ? (
          <Pill text="Back to today" onPress={onBack} />
        ) : finished ? (
          <View style={styles.wide}>
            <Pill
              look="coral"
              text={next ? `Next, ${next.name.toLowerCase()}` : "Back to today"}
              onPress={next ? onNext : onBack}
            />
          </View>
        ) : (
          <>
            <Round
              icon={playing ? Pause : Play}
              size={84}
              look="coral"
              label={playing ? "Pause" : "Go on"}
              onPress={() => setPlaying(!playing)}
            />
            <Pill
              text="Stop, it hurts"
              onPress={() => {
                setPlaying(false);
                setHurts(true);
              }}
            />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20 },
  title: { ...tight, flex: 1, fontFamily: fonts.big, fontSize: 27, color: colors.blue },
  scroll: { flexGrow: 1, justifyContent: "space-evenly", paddingTop: 18, paddingBottom: 10 },
  side: { paddingHorizontal: 20, paddingTop: 16 },
  hurts: { alignItems: "flex-start", gap: 12, paddingHorizontal: 20, paddingTop: 16 },
  say: { ...tight, fontFamily: fonts.big, fontSize: 28, lineHeight: 35, color: colors.blue },
  count: { flexDirection: "row", alignItems: "baseline", gap: 10 },
  number: { ...tight, fontFamily: fonts.big, fontSize: 92, lineHeight: 104, color: colors.blue },
  unit: { ...tight, fontFamily: fonts.strong, fontSize: 22, color: colors.blue },
  pips: { flexDirection: "row", gap: 7, marginTop: 6, marginBottom: 10 },
  pip: { flex: 1, height: 12, borderRadius: 6, backgroundColor: colors.white },
  text: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.blue },
  foot: {
    minHeight: 100,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  wide: { flex: 1 },
});
