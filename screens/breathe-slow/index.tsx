import { AlbertSans_500Medium } from "@expo-google-fonts/albert-sans/500Medium";
import { AlbertSans_700Bold } from "@expo-google-fonts/albert-sans/700Bold";
import { AlbertSans_800ExtraBold } from "@expo-google-fonts/albert-sans/800ExtraBold";
import { useFonts } from "expo-font";
import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import {
  AppState,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { breathsIn, inWords, LEAD, lengthOf, momentAt } from "./breath";
import { Button, Lengths } from "./controls";
import { Flower } from "./flower";
import { colors, fonts, tight } from "./theme";

/** The lengths to choose from, in minutes, and the headline for each. */
const LENGTHS = [1, 2, 5] as const;
const TITLES: Record<number, string> = {
  1: "One slow\nminute",
  2: "Two slow\nminutes",
  5: "Five slow\nminutes",
};
const MOVE = { duration: 1100, easing: Easing.inOut(Easing.cubic) };

type Stage = "before" | "breathing" | "paused" | "after";

export default function BreatheSlow() {
  const [ready] = useFonts({ AlbertSans_500Medium, AlbertSans_700Bold, AlbertSans_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [minutes, setMinutes] = useState(2);
  const [stage, setStage] = useState<Stage>("before");
  const [second, setSecond] = useState(-LEAD);
  const time = useSharedValue(-LEAD);
  const place = useSharedValue(0);

  // The clock runs on the UI thread and drives the flower; the words only hear about whole seconds.
  useAnimatedReaction(
    () => Math.floor(time.get()),
    (now, before) => {
      if (now !== before) scheduleOnRN(setSecond, now);
    },
  );

  const { word, count, breath } = momentAt(second);
  useEffect(() => {
    if (stage !== "breathing" || word === "Ready" || Platform.OS === "web") return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [word, stage]);

  // A call or a locked phone pauses the breath instead of letting it run on unseen.
  useEffect(() => {
    if (stage !== "breathing") return;
    const watch = AppState.addEventListener("change", (state) => {
      if (state === "active") return;
      cancelAnimation(time);
      setStage("paused");
    });
    return () => watch.remove();
  }, [stage, time]);

  useEffect(() => () => cancelAnimation(time), [time]);

  if (!ready) return <View style={styles.screen} />;

  const finish = () => {
    setStage("after");
    place.set(withTiming(0, MOVE));
  };
  const run = (from: number) => {
    const end = lengthOf(minutes);
    setStage("breathing");
    place.set(withTiming(1, MOVE));
    time.set(from);
    time.set(
      // This is the clock, not decoration, so it also has to run with reduced motion.
      withTiming(
        end,
        { duration: (end - from) * 1000, easing: Easing.linear, reduceMotion: ReduceMotion.Never },
        (finished) => {
          if (finished) scheduleOnRN(finish);
        },
      ),
    );
  };
  const pause = () => {
    cancelAnimation(time);
    setStage("paused");
  };
  const leave = () => {
    setStage("before");
    place.set(withTiming(0, MOVE));
  };

  const breaths = breathsIn(minutes);
  const active = stage === "breathing" || stage === "paused";
  const big = Math.min(width * 0.2, height * 0.115, 92);
  const title = Math.min(width * 0.15, height * 0.08, 68);
  const bottom = Math.max(insets.bottom, 16) + 8;

  return (
    <View style={styles.screen}>
      <Flower width={width} height={height} time={time} stage={place} still={still} />
      {active ? (
        <>
          {stage === "breathing" && (
            <Pressable
              role="button"
              aria-label="Pause"
              onPress={pause}
              style={StyleSheet.absoluteFill}
            />
          )}
          <View pointerEvents="none" style={[styles.middle, { top: height * 0.45 - big * 1.1 }]}>
            <Text
              aria-live="polite"
              allowFontScaling={false}
              style={[
                styles.word,
                { fontSize: stage === "paused" ? big * 0.66 : big, lineHeight: big * 1.2 },
              ]}
            >
              {stage === "paused" ? "Paused" : word}
            </Text>
            <Text
              aria-hidden
              allowFontScaling={false}
              style={[styles.count, { fontSize: big * 0.5, lineHeight: big * 0.7 }]}
            >
              {stage === "paused" || count === 0 ? " " : count}
            </Text>
          </View>
          <View pointerEvents="box-none" style={[styles.foot, { bottom }]}>
            {stage === "paused" ? (
              <>
                <Button word="Go on" onPress={() => run(time.get())} />
                <Pressable role="button" onPress={leave} style={styles.stop}>
                  <Text maxFontSizeMultiplier={1.4} style={styles.note}>
                    Stop here
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text pointerEvents="none" maxFontSizeMultiplier={1.4} style={styles.note}>
                Breath {breath} of {breaths}
              </Text>
            )}
          </View>
        </>
      ) : (
        <ScrollView
          alwaysBounceVertical={false}
          contentContainerStyle={[
            styles.start,
            { paddingTop: height * 0.5, paddingBottom: bottom },
          ]}
        >
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.02 }]}
          >
            {stage === "after" ? `That was\n${inWords(breaths)} breaths` : TITLES[minutes]}
          </Text>
          {stage === "before" ? (
            <View style={styles.row}>
              <Lengths lengths={LENGTHS} chosen={minutes} onChoose={setMinutes} />
              <View style={styles.grow}>
                <Button word="Start" onPress={() => run(-LEAD)} />
              </View>
            </View>
          ) : (
            <Button word="Breathe again" onPress={() => setStage("before")} />
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.ground, overflow: "hidden" },
  start: { flexGrow: 1, justifyContent: "flex-end", gap: 32, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -2, color: colors.petal },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 14 },
  grow: { flexGrow: 1 },
  middle: { position: "absolute", left: 0, right: 0, alignItems: "center" },
  word: { ...tight, fontFamily: fonts.display, letterSpacing: -2.5, color: colors.ground },
  count: {
    ...tight,
    fontFamily: fonts.body,
    fontVariant: ["tabular-nums"],
    color: colors.ground,
  },
  foot: { position: "absolute", left: 24, right: 24, gap: 8 },
  note: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    color: colors.petal,
  },
  stop: { minHeight: 44, justifyContent: "center" },
});
