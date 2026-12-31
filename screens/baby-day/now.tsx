import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Entry, endOf, type Feed, long } from "./data";
import { Feeding } from "./feeding";
import { Moon, useNight, useSky } from "./moon";
import { Mark, Tabs } from "./parts";
import { day, fonts, night, things, tight } from "./theme";

type Props = {
  entries: Entry[];
  now: number;
  onAdd: (entry: Omit<Entry, "id">) => void;
  onChange: (entries: Entry[]) => void;
  feeding: Feed | null;
  onFeeding: (feed: Feed | null) => void;
  onOpen: (page: "now" | "day" | "week") => void;
};

const last = (entries: Entry[], kind: Entry["kind"]) =>
  entries.filter((one) => one.kind === kind).sort((a, b) => b.at - a.at)[0];

/** The page for three in the morning: two things in very large words, three things to press. */
export function Now({ entries, now, feeding, onAdd, onChange, onFeeding, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [note, setNote] = useState<{ words: string; before: Entry[] } | null>(null);

  const feed = last(entries, "feed");
  const sleep = last(entries, "sleep");
  const asleep = sleep !== undefined && sleep.long === undefined;
  const at = useNight(asleep);
  const sky = useSky(at);

  const tall = Math.min(Math.max(height * 0.108, 64), 92);
  const size = Math.min(width * 0.168, height * 0.078);
  const line = { fontSize: size, lineHeight: size * 1.06 };

  const keep = (words: string) => setNote({ words, before: entries });
  const sleepOrWake = () => {
    if (asleep) {
      keep(`Woke up at ${clock(now)}`);
      onChange(entries.map((one) => (one === sleep ? { ...one, long: now - one.at } : one)));
    } else {
      keep(`Asleep since ${clock(now)}`);
      onAdd({ kind: "sleep", at: now });
    }
  };

  const ago = feed ? now - endOf(feed, now) : 0;

  return (
    <Animated.View style={[styles.page, sky]}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 10 }]}>
        <View style={styles.top}>
          <Moon at={at} size={Math.min(height * 0.18 - (height < 640 ? 30 : 8), 168)} />
          <Text maxFontSizeMultiplier={1.2} style={styles.clock}>
            {clock(now)}
          </Text>
        </View>

        {feeding ? (
          <Feeding
            size={size}
            tall={tall}
            feed={feeding}
            onSide={(side) => onFeeding({ ...feeding, side })}
            onStop={() => onFeeding(null)}
            onDone={() => {
              const minutes = Math.max(1, Math.round(feeding.seconds / 60));
              onFeeding(null);
              keep(`Fed at ${clock(now)}`);
              onAdd({
                kind: "feed",
                at: Math.max(now - minutes, 0),
                long: minutes,
                side: feeding.side,
              });
            }}
          />
        ) : (
          <>
            <Text role="heading" maxFontSizeMultiplier={1.1} style={[styles.big, line]}>
              Fed{"\n"}
              <Text style={styles.value}>{ago < 1 ? "just now" : `${long(ago)} ago`}</Text>
              {"\n"}
              {asleep ? "Asleep" : "Awake"}
              {"\n"}
              <Text style={styles.value}>{long(now - (sleep ? endOf(sleep, sleep.at) : 0))}</Text>
            </Text>

            <View aria-live="polite" style={styles.note}>
              {note && (
                <>
                  <Text style={styles.noteWords}>{note.words}</Text>
                  <Pressable
                    role="button"
                    onPress={() => {
                      onChange(note.before);
                      setNote(null);
                    }}
                    style={({ pressed }) => [styles.undo, pressed && { opacity: 0.5 }]}
                  >
                    <Text style={styles.undoWord}>Undo</Text>
                  </Pressable>
                </>
              )}
            </View>

            <View style={styles.buttons}>
              <Big
                kind={asleep ? "awake" : "sleep"}
                word={asleep ? "Woke up" : "Sleep"}
                color={things.sleep.light}
                height={tall}
                wide
                onPress={sleepOrWake}
              />
              <Big
                kind="feed"
                word="Feed"
                color={things.feed.light}
                height={tall}
                onPress={() => onFeeding({ side: "Left", seconds: 0 })}
              />
              <Big
                kind="nappy"
                word="Nappy"
                color={things.nappy.light}
                height={tall}
                onPress={() => {
                  keep(`Nappy at ${clock(now)}`);
                  onAdd({ kind: "nappy", at: now });
                }}
              />
            </View>
          </>
        )}
      </ScrollView>
      <Tabs page="now" onOpen={onOpen} />
    </Animated.View>
  );
}

type BigProps = {
  kind: Entry["kind"] | "awake";
  word: string;
  color: string;
  height: number;
  wide?: boolean;
  onPress: () => void;
};

function Big({ kind, word, color, height, wide, onPress }: BigProps) {
  return (
    <Pressable
      role="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { minHeight: height, backgroundColor: color, flexBasis: wide ? "100%" : "40%" },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Mark kind={kind} size={30} color={day.ink} />
      <Text maxFontSizeMultiplier={1.2} style={styles.word}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 20 },
  top: { flexDirection: "row-reverse", justifyContent: "space-between", flexGrow: 1 },
  clock: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 40, color: night.quiet },
  big: { ...tight, fontFamily: fonts.bold, letterSpacing: -0.5, color: night.quiet },
  value: { color: night.text },
  note: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 50 },
  noteWords: { ...tight, fontFamily: fonts.body, fontSize: 17, color: night.quiet },
  undo: { minWidth: 60, minHeight: 44, alignItems: "center", justifyContent: "center" },
  undoWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: night.text },
  buttons: { flexDirection: "row", flexWrap: "wrap", gap: 10, paddingBottom: 8 },
  button: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderRadius: 32,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 25, color: day.ink },
});
