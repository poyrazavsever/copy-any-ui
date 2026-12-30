import { ArrowLeft, type LucideIcon, Minus, Plus } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  cancelAnimation,
  Easing,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, LONGEST, STEP } from "./data";
import { Disc } from "./disc";
import { WideButton } from "./parts";
import { colors, fonts, tight } from "./theme";
import type { Timer } from "./use-timer";

type Props = { name: string; timer: Timer; onBack: () => void };

export function Focus({ name, timer, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const { phase, left, length } = timer;
  const open = phase === "ready";
  const size = Math.min(width - 32, (height - insets.top - insets.bottom) * 0.5, 400);
  const fill = useSharedValue(left / 60);

  useEffect(() => {
    if (phase === "running" && !still) {
      // Sinks towards where the next second will be, so it never stands still.
      fill.set(withTiming(Math.max(0, left - 1) / 60, { duration: 1000, easing: Easing.linear }));
    } else if (phase !== "ready") fill.set(left / 60);
    return () => {
      if (phase === "running") cancelAnimation(fill);
    };
  }, [phase, left, still, fill]);

  /** From the buttons: the disc glides to the new minutes. */
  const step = (by: number) => {
    const next = Math.max(STEP, Math.min(LONGEST, length / 60 + by));
    timer.set(next);
    fill.set(still ? next : withTiming(next, { duration: 220 }));
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + (height < 640 ? 0 : 6) }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.bar}>
          <RoundButton icon={ArrowLeft} label="Back" onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
            {name}
          </Text>
        </View>
        <View style={styles.disc}>
          <Disc
            size={size}
            fill={fill}
            minutes={open ? length / 60 : Math.ceil(left / 60)}
            open={open}
            onSet={timer.set}
          />
        </View>
        <View style={styles.time}>
          {open && (
            <RoundButton
              icon={Minus}
              label="Five minutes less"
              filled
              onPress={() => step(-STEP)}
            />
          )}
          <Text
            role="timer"
            maxFontSizeMultiplier={1}
            style={[styles.clock, { fontSize: Math.min(width * 0.18, height * 0.1, 76) }]}
          >
            {clock(left)}
          </Text>
          {open && (
            <RoundButton icon={Plus} label="Five minutes more" filled onPress={() => step(STEP)} />
          )}
        </View>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.words}>
          {words(timer)}
        </Text>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {!open && <WideButton label="End now" look="quiet" onPress={timer.stop} />}
        {phase === "running" ? (
          <WideButton label="Pause" look="blue" onPress={timer.pause} />
        ) : (
          <WideButton label={open ? "Start" : "Go on"} look="blue" onPress={timer.run} />
        )}
      </View>
    </View>
  );
}

/** What the page says to you, by how far along you are. */
function words({ phase, left, length }: Timer) {
  if (phase === "ready") return "Drag the blue knob to set the time";
  if (phase === "paused") return "Paused. It waits for you.";
  const gone = 1 - left / length;
  if (gone < 0.1) return "Off you go";
  if (gone < 0.5) return "Nice and steady";
  if (gone < 0.8) return "Past the middle already";
  return "Nearly there";
}

type RoundProps = { icon: LucideIcon; label: string; filled?: boolean; onPress: () => void };

function RoundButton({ icon: Icon, label, filled, onPress }: RoundProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.round, filled && styles.filled, pressed && { opacity: 0.5 }]}
    >
      <Icon size={filled ? 22 : 26} strokeWidth={2.4} color={colors.blue} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.eggshell },
  content: { flexGrow: 1 },
  bar: { flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: 8, paddingRight: 20 },
  round: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  filled: { backgroundColor: colors.shell, borderRadius: 24 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: -0.4,
    color: colors.blue,
  },
  disc: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 8 },
  time: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
  },
  clock: {
    ...tight,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    letterSpacing: -3,
    color: colors.blue,
  },
  words: {
    ...tight,
    paddingHorizontal: 20,
    paddingTop: 2,
    paddingBottom: 10,
    textAlign: "center",
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  foot: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 10 },
});
