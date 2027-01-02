import { RotateCcw } from "lucide-react-native";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Person, PersonId } from "./data";
import { cleanTeeth, clock, FULL, PLACES, quarterAt, VIEW } from "./jaw";
import { MainButton, Names } from "./parts";
import { Teeth } from "./teeth";
import { colors, fonts, tight } from "./theme";
import { Toothbrush } from "./toothbrush";

/** Names, button, tabs and the air between them: what the jaw has to leave free. */
const AROUND = 226;

type BrushProps = {
  person: Person;
  seconds: number;
  running: boolean;
  /** Who has not brushed yet this evening. */
  next?: Person;
  onPerson: (id: PersonId) => void;
  onRun: (running: boolean) => void;
  onAgain: () => void;
  onWeek: () => void;
};

/** Two minutes around the mouth, half a minute for each quarter. */
export function BrushPage(props: BrushProps) {
  const { person, seconds, running, next, onPerson, onRun, onAgain, onWeek } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const free = height - insets.top - insets.bottom - AROUND;
  const scale = Math.max(Math.min(width / VIEW.width, free / VIEW.height, 1.25), 0.72);
  const done = seconds >= FULL;
  const place = PLACES[quarterAt(seconds)];
  const clean = cleanTeeth(seconds, person.teeth);

  // The whole seconds live in React; this fills in what lies between them.
  const time = useSharedValue(seconds);
  useEffect(() => {
    if (!running) {
      cancelAnimation(time);
      // A pause keeps its place inside the second; starting again does not.
      if (Math.abs(time.get() - seconds) > 1.5) time.set(seconds);
      return;
    }
    // It is a clock, so it also runs when the phone asks for less motion.
    time.set(
      withTiming(seconds + 1, {
        duration: 1000,
        easing: Easing.linear,
        reduceMotion: ReduceMotion.Never,
      }),
    );
  }, [running, seconds, time]);

  const word = running ? "Pause" : seconds === 0 ? "Start" : "Go on";

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.page, { paddingTop: insets.top + 8 }]}
    >
      <Names who={person.id} onPick={onPerson} />

      <View style={styles.middle}>
        <View
          role="img"
          aria-label={
            done
              ? `All ${person.teeth} teeth are clean`
              : `${place} is next to brush. ${clean} of ${person.teeth} teeth are clean`
          }
          style={{ width: VIEW.width * scale, height: VIEW.height * scale }}
        >
          <Teeth count={person.teeth} seconds={seconds} time={time} scale={scale} />
          <Toothbrush
            count={person.teeth}
            seconds={seconds}
            time={time}
            running={running}
            scale={scale}
          />
        </View>
        <View pointerEvents="none" style={styles.inside}>
          <Text
            maxFontSizeMultiplier={1}
            style={[styles.time, { fontSize: (done ? 52 : 70) * scale }]}
          >
            {done ? "Clean" : clock(FULL - seconds)}
          </Text>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.place, { fontSize: Math.max(21 * scale, 17) }]}
          >
            {done ? `All ${person.teeth} teeth` : place}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {done && next ? (
          <MainButton word={`${next.name} is next`} onPress={() => onPerson(next.id)} />
        ) : done ? (
          <MainButton word="See the week" onPress={onWeek} />
        ) : (
          <MainButton word={word} onPress={() => onRun(!running)} />
        )}
        {seconds > 0 && (
          <Pressable
            role="button"
            aria-label="Start again from two minutes"
            onPress={onAgain}
            style={({ pressed }) => [styles.again, pressed && { opacity: 0.6 }]}
          >
            <RotateCcw size={26} color={colors.ink} strokeWidth={2.6} />
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingBottom: 12 },
  middle: { flex: 1, alignItems: "center", justifyContent: "center" },
  inside: { position: "absolute", alignItems: "center" },
  time: {
    ...tight,
    fontFamily: fonts.bold,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
    letterSpacing: -1,
  },
  place: { ...tight, fontFamily: fonts.bold, color: colors.ink },
  actions: { flexDirection: "row", gap: 12, paddingHorizontal: 20 },
  again: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 32,
    backgroundColor: colors.waiting,
  },
});
