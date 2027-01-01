import * as Haptics from "expo-haptics";
import { Flag } from "lucide-react-native";
import { useEffect } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, RATE, understood } from "./data";
import type { Recording } from "./index";
import { colors, fonts, tight } from "./theme";
import { Wave } from "./wave";

type Props = {
  recording: Recording;
  running: boolean;
  count: number;
  onRun: (running: boolean) => void;
  onMark: () => void;
  onKeep: () => void;
  onNotes: () => void;
};

/** One large button. Everything else waits until there is something on tape. */
export function RecordPage({ recording, running, count, onRun, onMark, onKeep, onNotes }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.21, height * 0.11, 90);
  const ticks = recording.levels.length;
  const empty = ticks === 0;
  const heard = understood(ticks / RATE).at(-1)?.words;
  const state = running ? "Recording" : empty ? "Tap the red button and talk" : "Paused";

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top + 6, paddingBottom: Math.max(insets.bottom, 12) + 8 },
      ]}
    >
      <View style={styles.bar}>
        <Text
          aria-live="polite"
          maxFontSizeMultiplier={1.2}
          style={[styles.state, running && { color: colors.red }]}
        >
          {state}
        </Text>
        <Pressable
          role="button"
          onPress={onNotes}
          style={({ pressed }) => [styles.notes, pressed && { opacity: 0.5 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.notesWord}>
            {`${count} notes`}
          </Text>
        </Pressable>
      </View>
      <Text
        role="timer"
        maxFontSizeMultiplier={1}
        style={[styles.time, { fontSize: size, lineHeight: size * 1.14 }]}
      >
        {`${clock(ticks / RATE)}.${ticks % RATE}`}
      </Text>
      <Wave recording={recording} running={running} />
      <View style={styles.heard}>
        <Text maxFontSizeMultiplier={1.15} style={styles.sentence}>
          {heard}
        </Text>
      </View>
      <View style={styles.controls}>
        <Side
          word="Mark"
          flag
          off={!running}
          onPress={() => {
            onMark();
            if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
        />
        <RecordButton running={running} empty={empty} onPress={() => onRun(!running)} />
        <Side word="Keep" off={empty} onPress={onKeep} />
      </View>
    </View>
  );
}

type SideProps = { word: string; flag?: boolean; off: boolean; onPress: () => void };

function Side({ word, flag, off, onPress }: SideProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.side, pressed && { backgroundColor: colors.line }]}
    >
      {flag && <Flag size={17} strokeWidth={2} color={off ? colors.muted : colors.red} />}
      <Text maxFontSizeMultiplier={1.15} style={[styles.sideWord, off && { color: colors.muted }]}>
        {word}
      </Text>
    </Pressable>
  );
}

type RecordButtonProps = { running: boolean; empty: boolean; onPress: () => void };

/** A dot that becomes a square while it records. */
function RecordButton({ running, empty, onPress }: RecordButtonProps) {
  const still = useReducedMotion();
  const on = useSharedValue(running ? 1 : 0);
  useEffect(() => {
    const to = running ? 1 : 0;
    on.set(still ? to : withSpring(to, { stiffness: 260, damping: 24 }));
  }, [running, still, on]);
  const shape = useAnimatedStyle(() => ({
    borderRadius: 40 - on.get() * 32,
    transform: [{ scale: 1 - on.get() * 0.48 }],
  }));
  return (
    <Pressable
      role="button"
      aria-label={running ? "Pause" : empty ? "Record" : "Go on recording"}
      onPress={onPress}
      style={({ pressed }) => [styles.record, pressed && { opacity: 0.8 }]}
    >
      <Animated.View style={[styles.dot, shape]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 22,
    paddingRight: 10,
  },
  state: { ...tight, flexShrink: 1, fontFamily: fonts.strong, fontSize: 17, color: colors.muted },
  notes: { minHeight: 48, justifyContent: "center", paddingHorizontal: 12 },
  notesWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  time: {
    ...tight,
    marginBottom: 14,
    paddingHorizontal: 20,
    fontFamily: fonts.figures,
    letterSpacing: -4,
    color: colors.ink,
  },
  heard: { minHeight: 104, paddingTop: 20, paddingHorizontal: 22 },
  sentence: { ...tight, fontFamily: fonts.body, fontSize: 23, lineHeight: 31, color: colors.ink },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  side: {
    // Shrinks on narrow phones, so the red button always has air around it.
    width: "24.5%",
    maxWidth: 92,
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 10,
  },
  sideWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.ink },
  record: {
    width: 98,
    height: 98,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: 49,
  },
  dot: { width: 80, height: 80, backgroundColor: colors.red },
});
