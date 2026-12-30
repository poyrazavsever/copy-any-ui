import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, EARLIER, NOW, WALK_SECONDS, wordFor } from "./data";
import { groundAt, PillButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Walk } from "./walk";

export function Today({ level, onAgain }: { level: number; onAgain: () => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [left, setLeft] = useState(WALK_SECONDS);
  const [running, setRunning] = useState(false);
  const done = left === 0;
  const checks = [...EARLIER, { time: NOW, level }];

  useEffect(() => {
    if (!running || done) return;
    const tick = setInterval(() => setLeft((now) => Math.max(0, now - 1)), 1000);
    return () => clearInterval(tick);
  }, [running, done]);

  const press = () => {
    if (done) setLeft(WALK_SECONDS);
    setRunning(done || !running);
  };
  const started = left < WALK_SECONDS;
  const action = done ? "Walk again" : running ? "Pause" : started ? "Carry on" : "Start";
  const title = Math.min(width * 0.105, 46);

  return (
    <ScrollView
      style={{ backgroundColor: groundAt(level) }}
      contentContainerStyle={[
        styles.page,
        { paddingTop: insets.top + (height < 640 ? 16 : 32) },
        { paddingBottom: Math.max(insets.bottom, 16) + 8 },
      ]}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.2}
        style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
      >
        Feeling {wordFor(level).word.toLowerCase()}
      </Text>

      <View style={styles.walk}>
        <Text role="heading" aria-level={2} maxFontSizeMultiplier={1.2} style={styles.walkTitle}>
          {done ? "That was two minutes" : "Walk for two minutes"}
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.walkText}>
          {done ? "Check in again if you like." : "Around the block or down the hall."}
        </Text>
        <Walk left={left} total={WALK_SECONDS} running={running} />
        <View style={styles.action}>
          <Text role="timer" maxFontSizeMultiplier={1.2} style={styles.clock}>
            {clock(left)}
          </Text>
          <View style={styles.button}>
            <PillButton label={action} look="deep" onPress={press} />
          </View>
        </View>
      </View>

      <View style={styles.checks}>
        {checks.map((check) => {
          const now = check.time === NOW;
          return (
            <View key={check.time} style={styles.check}>
              <View style={styles.room}>
                <View
                  style={[
                    styles.bar,
                    { height: `${35 + check.level * 6.5}%` },
                    now && { backgroundColor: colors.deep },
                  ]}
                >
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.level, now && { color: colors.onDeep }]}
                  >
                    {check.level}
                  </Text>
                </View>
              </View>
              <Text maxFontSizeMultiplier={1.3} style={styles.time}>
                {now ? "Now" : check.time}
              </Text>
            </View>
          );
        })}
      </View>
      <PillButton label="Check in again" look="line" onPress={onAgain} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.2, color: colors.ink },
  walk: {
    marginTop: 24,
    marginHorizontal: -8,
    padding: 24,
    backgroundColor: colors.coral,
    borderRadius: 36,
  },
  walkTitle: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 25,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  walkText: {
    ...tight,
    marginTop: 4,
    marginBottom: 14,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  action: { flexDirection: "row", alignItems: "center", gap: 18, marginTop: 14 },
  clock: {
    ...tight,
    minWidth: 78,
    fontFamily: fonts.display,
    fontSize: 38,
    fontVariant: ["tabular-nums"],
    letterSpacing: -1,
    color: colors.ink,
  },
  button: { flex: 1 },
  checks: { flexGrow: 1, flexDirection: "row", gap: 10, paddingTop: 22, paddingBottom: 20 },
  check: { flex: 1, minHeight: 140 },
  room: { flex: 1, justifyContent: "flex-end" },
  bar: { paddingTop: 8, paddingLeft: 14, backgroundColor: colors.line, borderRadius: 18 },
  level: { ...tight, fontFamily: fonts.display, fontSize: 26, lineHeight: 30, color: colors.ink },
  time: {
    ...tight,
    marginTop: 6,
    marginLeft: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
});
