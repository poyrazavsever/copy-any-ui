import { Pause } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Action } from "./action";
import { clock, metres, type Part, type Swim, total, whereAt } from "./data";
import { Floor } from "./floor";
import { colors, fonts, tight } from "./theme";
import { useClock } from "./use-clock";

const HOLD = 700;
/** Water on the glass taps twice. Nobody swims a length this fast, so the second tap is dropped. */
const TWICE = 800;

type Props = {
  plan: Part[];
  swim: Swim;
  seconds: number;
  onSeconds: (seconds: number) => void;
  onSwim: (swim: Swim) => void;
  onFinish: () => void;
};

/** The whole page is the button. Tap at the wall, hold to pause. */
export function Pool({ plan, swim, seconds, onSeconds, onSwim, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const lastTap = useRef(Number.NEGATIVE_INFINITY);
  const hold = useSharedValue(0);
  const all = total(plan);
  const done = swim.length;
  const here = whereAt(plan, done);
  const resting = paused || done >= all;

  useClock(seconds, !resting, onSeconds);

  const count = (at: number) => {
    if (at - lastTap.current < TWICE) return;
    lastTap.current = at;
    onSwim([...swim, seconds]);
  };
  const press = (down: boolean) => {
    cancelAnimation(hold);
    hold.set(
      withTiming(down ? 1 : 0, {
        duration: down ? HOLD : 160,
        easing: down ? Easing.linear : Easing.out(Easing.quad),
      }),
    );
  };
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: still ? 0 : hold.get() }] }));

  const digits = String(done).length;
  const size = Math.min((width - 24) / (digits === 1 ? 1.1 : digits * 0.68), height * 0.36);
  const next = here && here.done === 0 && done > 0;

  return (
    <View style={styles.page}>
      <Floor lengths={done} high={height} />
      {!resting && (
        <Pressable
          role="button"
          aria-label="Count one length"
          accessibilityHint="Hold to pause"
          accessibilityActions={[{ name: "activate" }, { name: "longpress", label: "Pause" }]}
          onAccessibilityAction={(event) =>
            event.nativeEvent.actionName === "longpress"
              ? setPaused(true)
              : onSwim([...swim, seconds])
          }
          delayLongPress={HOLD}
          onPressIn={() => press(true)}
          onPressOut={() => press(false)}
          onPress={(event) => count(event.nativeEvent.timestamp)}
          onLongPress={() => setPaused(true)}
          style={StyleSheet.absoluteFill}
        />
      )}

      <View style={[styles.head, { paddingTop: insets.top + 12 }]}>
        <View style={styles.part}>
          <Text maxFontSizeMultiplier={1.2} style={styles.name}>
            {here ? here.part.name : "Plan finished"}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.how}>
            {here ? `${here.part.stroke}, ${here.part.how}` : `All ${all} lengths`}
          </Text>
        </View>
        {resting ? (
          <Text maxFontSizeMultiplier={1.1} style={[styles.time, styles.pause]}>
            {clock(seconds)}
          </Text>
        ) : (
          <Pressable
            role="button"
            aria-label="Pause"
            onPress={() => setPaused(true)}
            style={({ pressed }) => [styles.pause, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.time}>
              {clock(seconds)}
            </Text>
            <Pause size={20} fill={colors.white} color={colors.white} />
          </Pressable>
        )}
      </View>

      <View aria-live="polite" style={styles.middle}>
        <Text
          allowFontScaling={false}
          style={[styles.number, { fontSize: size, lineHeight: size * 1.08 }]}
        >
          {done}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.metres}>
          {done === 1 ? "length" : "lengths"}, {metres(done)} m
        </Text>
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        {resting ? (
          <>
            {here && (
              <Action label="Go on swimming" look="white" onPress={() => setPaused(false)} />
            )}
            <View style={styles.two}>
              {done > 0 && (
                <View style={styles.half}>
                  <Action
                    label="One less"
                    look="line"
                    onPress={() => {
                      setPaused(true);
                      onSwim(swim.slice(0, -1));
                    }}
                  />
                </View>
              )}
              <View style={styles.half}>
                <Action label={done > 0 ? "Finish" : "Leave"} onPress={onFinish} />
              </View>
            </View>
          </>
        ) : (
          <>
            <Text maxFontSizeMultiplier={1.2} style={styles.left}>
              {next ? "New part, " : ""}
              {here ? `${here.part.lengths - here.done} to go in this part` : ""}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.hint}>
              Tap anywhere at the wall. Hold to pause.
            </Text>
            <View aria-hidden style={styles.track}>
              <Animated.View style={[styles.fill, fill]} />
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.ink },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingHorizontal: 20,
    pointerEvents: "box-none",
  },
  part: { flex: 1, pointerEvents: "none" },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 24, lineHeight: 32, color: colors.white },
  how: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.onInk },
  pause: { minHeight: 48, flexDirection: "row", alignItems: "center", gap: 10, marginTop: -8 },
  time: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 24,
    lineHeight: 48,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
  middle: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },
  number: { ...tight, letterSpacing: -6, fontFamily: fonts.number, color: colors.white },
  metres: { ...tight, fontFamily: fonts.strong, fontSize: 21, lineHeight: 30, color: colors.white },
  foot: { gap: 12, paddingHorizontal: 20, pointerEvents: "box-none" },
  two: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  left: {
    ...tight,
    textAlign: "center",
    fontFamily: fonts.strong,
    fontSize: 19,
    lineHeight: 26,
    color: colors.white,
  },
  hint: {
    ...tight,
    marginTop: -6,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.onInk,
  },
  track: { height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: colors.floor },
  fill: { flex: 1, transformOrigin: "left", backgroundColor: colors.red },
});
