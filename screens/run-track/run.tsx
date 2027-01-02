import * as Haptics from "expo-haptics";
import { Pause } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Plan, PREVIEW_SPEED, runAt } from "./data";
import { LockSlide } from "./lock";
import { digits, Foot, wideOf } from "./parts";
import { Ring } from "./ring";
import { colors, fonts, tight } from "./theme";

type Props = {
  plan: Plan;
  seconds: number;
  paused: boolean;
  onSeconds: (seconds: number) => void;
  onPause: (paused: boolean) => void;
  onFinish: () => void;
};

/** Counts on while you run, read from the phone's clock so a slept timer loses nothing. */
function useClock(seconds: number, running: boolean, onSeconds: (seconds: number) => void) {
  const at = useRef(seconds);
  useEffect(() => {
    if (!running) return;
    const since = Date.now();
    const from = at.current;
    const timer = setInterval(() => {
      const now = from + Math.floor(((Date.now() - since) / 1000) * PREVIEW_SPEED);
      if (now === at.current) return;
      at.current = now;
      onSeconds(now);
    }, 100);
    return () => clearInterval(timer);
  }, [running, onSeconds]);
}

export function Run({ plan, seconds, paused, onSeconds, onPause, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [locked, setLocked] = useState(false);
  const run = runAt(plan, seconds);
  const closed = run.splits.length;
  const buzzed = useRef(closed);
  useClock(seconds, !paused, onSeconds);

  useEffect(() => {
    if (buzzed.current === closed) return;
    buzzed.current = closed;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [closed]);

  const size = Math.min(width - 32, height * 0.405);
  const far = run.km.toFixed(2);
  const number = (size * 0.74) / wideOf(far);
  const time = clock(seconds);
  // Both figures share one size; an hour on the clock makes them smaller together.
  const figure = Math.min((width - 64) / (wideOf(time) + wideOf("0:00")), height * 0.062);
  const last = run.splits[closed - 1];
  const fresh = last !== undefined && run.metres < 300;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.middle}>
          <Ring km={run.exact} size={size}>
            <Text allowFontScaling={false} style={[styles.number, { fontSize: number }]}>
              {far}
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.word}>
              {run.km < plan.km ? `of ${plan.km} km` : `km, all ${plan.km} done`}
            </Text>
          </Ring>
        </View>
        <Text maxFontSizeMultiplier={1.2} aria-live="polite" style={[styles.word, styles.news]}>
          {paused
            ? "Paused"
            : fresh
              ? `Kilometre ${closed} in ${clock(last)}`
              : `Kilometre ${closed + 1}`}
        </Text>
        <View style={styles.figures}>
          <View>
            <Text allowFontScaling={false} style={[styles.number, { fontSize: figure }]}>
              {time}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.word}>
              time
            </Text>
          </View>
          <View>
            <Text allowFontScaling={false} style={[styles.number, { fontSize: figure }]}>
              {clock(run.now)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.word}>
              per km
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* The room stays when paused, so the ring does not jump. */}
      <View style={styles.lock}>{!paused && <LockSlide locked={locked} onLock={setLocked} />}</View>
      <View style={styles.foot}>
        {paused ? (
          <>
            <Foot
              label={run.km < 0.05 ? "Stop" : "Finish"}
              high={112}
              back={colors.orange}
              front={colors.ink}
              onPress={onFinish}
            />
            <Foot
              label="Go on"
              high={112}
              back={colors.white}
              front={colors.cobalt}
              onPress={() => onPause(false)}
            />
          </>
        ) : locked ? (
          <View style={{ height: 112 + insets.bottom }} />
        ) : (
          <Foot
            label="Pause"
            icon={Pause}
            large
            high={112}
            back={colors.white}
            front={colors.cobalt}
            onPress={() => onPause(true)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cobalt },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 12 },
  middle: { flexGrow: 1, alignItems: "center", justifyContent: "center" },
  number: { ...digits, letterSpacing: -1, color: colors.white },
  word: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.white },
  news: { marginVertical: 10, textAlign: "center", fontFamily: fonts.strong },
  figures: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  lock: { minHeight: 84, paddingHorizontal: 24, paddingVertical: 12 },
  foot: { flexDirection: "row" },
});
