import { Pause, Play, SkipBack, SkipForward, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Breath } from "./breath";
import { clock, type YogaClass } from "./data";
import { Button, IconButton } from "./parts";
import { fonts, night, tight } from "./theme";

type Spot = { pose: number; left: number };
type Props = { one: YogaClass; from: Spot; onBack: () => void; onDone: () => void };

/** One pose at a time, readable from the mat. */
export function Practice({ one, from, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [spot, setSpot] = useState(from);
  const [running, setRunning] = useState(true);
  const { poses } = one;
  const pose = poses[spot.pose];
  const next = poses[spot.pose + 1];

  useEffect(() => {
    if (!running || !pose) return;
    const timer = setInterval(
      () =>
        setSpot((now) =>
          now.left > 1
            ? { ...now, left: now.left - 1 }
            : { pose: now.pose + 1, left: poses[now.pose + 1]?.seconds ?? 0 },
        ),
      1000,
    );
    return () => clearInterval(timer);
  }, [running, pose, poses]);

  const go = (to: number) => setSpot({ pose: to, left: poses[to]?.seconds ?? 0 });
  const size = Math.min(width * 0.172, height * 0.11, 76);
  const big = { fontSize: size, lineHeight: size * 1.08 };

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 8, paddingBottom: Math.max(insets.bottom, 16) + 8 },
      ]}
    >
      <View style={styles.head}>
        <Text maxFontSizeMultiplier={1.3} style={styles.count}>
          {pose ? `${spot.pose + 1} of ${poses.length}` : one.name}
        </Text>
        <IconButton icon={X} label="End practice" color={night.text} onPress={onBack} />
      </View>

      {pose ? (
        <>
          <Animated.View
            key={spot.pose}
            entering={still ? undefined : FadeIn.duration(500)}
            style={styles.pose}
          >
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.1}
              style={[styles.name, big]}
            >
              {pose.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.left}>
              {clock(spot.left)}
            </Text>
          </Animated.View>
          <Breath second={pose.seconds - spot.left} running={running} />
          <Text maxFontSizeMultiplier={1.3} style={styles.next}>
            {next ? `Next, ${next.name.toLowerCase()}` : "The last one"}
          </Text>
          <View style={styles.controls}>
            <IconButton
              icon={SkipBack}
              label="Pose before"
              color={night.text}
              size={60}
              off={spot.pose === 0}
              onPress={() => go(spot.pose - 1)}
            />
            <View style={styles.pause}>
              <IconButton
                icon={running ? Pause : Play}
                label={running ? "Pause" : "Go on"}
                color={night.text}
                ground={night.button}
                size={84}
                onPress={() => setRunning(!running)}
              />
            </View>
            <IconButton
              icon={SkipForward}
              label={next ? "Next pose" : "Finish"}
              color={night.text}
              size={60}
              onPress={() => go(spot.pose + 1)}
            />
          </View>
        </>
      ) : (
        <>
          <View style={styles.pose}>
            <Text role="heading" maxFontSizeMultiplier={1.1} style={[styles.name, big]}>
              That was it
            </Text>
            <Text style={styles.next}>
              {one.minutes} minutes, {poses.length} poses. Stay lying down as long as you like.
            </Text>
          </View>
          <Button label="Back to classes" onPress={onDone} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, paddingHorizontal: 24, backgroundColor: night.ground },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginRight: -12,
  },
  count: { ...tight, fontFamily: fonts.body, fontSize: 18, color: night.quiet },
  pose: { flex: 1, justifyContent: "center", gap: 10 },
  name: { ...tight, fontFamily: fonts.light, letterSpacing: -1, color: night.text },
  left: {
    ...tight,
    fontFamily: fonts.light,
    fontSize: 34,
    lineHeight: 42,
    fontVariant: ["tabular-nums"],
    color: night.quiet,
  },
  next: {
    ...tight,
    marginTop: 30,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 28,
    color: night.quiet,
  },
  controls: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 30 },
  pause: { flex: 1, alignItems: "center" },
});
