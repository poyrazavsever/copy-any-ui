import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Feed, Side } from "./data";
import { day, fonts, night, things, tight } from "./theme";

const SIDES: Side[] = ["Left", "Right", "Bottle"];

type Props = {
  size: number;
  tall: number;
  feed: Feed;
  onSide: (side: Side) => void;
  onStop: () => void;
  onDone: () => void;
};

/** Runs while the baby drinks. The words of the page make room for one large timer. */
export function Feeding({ size, tall, feed, onSide, onStop, onDone }: Props) {
  const { side, seconds } = feed;

  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <>
      <Text role="heading" maxFontSizeMultiplier={1.1} style={[styles.big, { fontSize: size }]}>
        Feeding
      </Text>
      <Text
        role="timer"
        maxFontSizeMultiplier={1.1}
        style={[styles.time, { fontSize: size * 2, lineHeight: size * 2.2 }]}
      >
        {time}
      </Text>

      <View role="radiogroup" aria-label="How" style={styles.sides}>
        {SIDES.map((one) => (
          <Pressable
            key={one}
            role="radio"
            aria-checked={one === side}
            onPress={() => onSide(one)}
            style={[styles.side, one === side && { backgroundColor: night.quiet }]}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.sideWord, one === side && { color: day.ink }]}
            >
              {one}
            </Text>
          </Pressable>
        ))}
      </View>
      <Pressable
        role="button"
        onPress={onDone}
        style={({ pressed }) => [styles.done, { minHeight: tall }, pressed && { opacity: 0.8 }]}
      >
        <Text maxFontSizeMultiplier={1.2} style={styles.doneWord}>
          Done
        </Text>
      </Pressable>
      <Pressable
        role="button"
        onPress={onStop}
        style={({ pressed }) => [styles.stop, pressed && { opacity: 0.5 }]}
      >
        <Text style={styles.stopWord}>Do not save</Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  big: { ...tight, fontFamily: fonts.bold, letterSpacing: -0.5, color: night.quiet },
  time: {
    ...tight,
    fontFamily: fonts.bold,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: night.text,
  },
  sides: { flexDirection: "row", gap: 8, marginTop: 14 },
  side: {
    flex: 1,
    minHeight: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: night.bar,
  },
  sideWord: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: night.text },
  done: {
    marginTop: 10,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: things.feed.light,
  },
  doneWord: { ...tight, fontFamily: fonts.bold, fontSize: 25, color: day.ink },
  stop: { minHeight: 52, alignItems: "center", justifyContent: "center" },
  stopWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: night.quiet },
});
