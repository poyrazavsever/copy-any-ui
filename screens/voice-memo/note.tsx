import { ArrowLeft, Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, type Note, type Sentence, talkBefore } from "./data";
import { Strip } from "./strip";
import { colors, fonts, tight } from "./theme";

/** A new paragraph starts at a marked sentence and after a silence. */
function paragraphs({ sentences, marks, silences }: Note) {
  const all: { marked: boolean; lines: Sentence[] }[] = [];
  sentences.forEach((one, index) => {
    const end = sentences[index + 1]?.at ?? Number.POSITIVE_INFINITY;
    const marked = marks.some((mark) => mark >= one.at && mark < end);
    const last = all[all.length - 1];
    if (!last || marked || silences.some(([, to]) => to === one.at)) {
      all.push({ marked, lines: [one] });
    } else last.lines.push(one);
  });
  return all;
}

type Props = { note: Note; at: number; onBack: () => void };

/** The note as text. Tap a sentence and it is played from there. */
export function NotePage({ note, at: begin, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [at, setAt] = useState(begin);
  const [plays, setPlays] = useState(false);
  const [cut, setCut] = useState(false);

  // The place for the audio player: this clock only pretends to play. Set `at` from the real one.
  useEffect(() => {
    if (!plays) return;
    const timer = setInterval(() => {
      setAt((now) => {
        const next = now + 0.1;
        const quiet = cut && note.silences.find(([from, to]) => next >= from && next < to);
        return Math.min(note.length, quiet ? quiet[1] : next);
      });
    }, 100);
    return () => clearInterval(timer);
  }, [plays, cut, note]);
  const ended = at >= note.length;
  if (ended && plays) setPlays(false);

  const current = note.sentences.findLast((one) => one.at <= at + 0.05)?.at;
  const time = (seconds: number) => clock(cut ? talkBefore(note, seconds) : seconds);
  const silent = note.length - talkBefore(note, note.length);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 6 }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Pressable
          role="button"
          aria-label="Back"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={24} strokeWidth={2} color={colors.ink} />
        </Pressable>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          {note.title}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.when}>
          {note.when}
        </Text>
        {paragraphs(note).map(({ marked, lines }) => (
          <View key={lines[0]?.at} style={styles.paragraph}>
            <Text
              maxFontSizeMultiplier={1}
              style={[styles.margin, marked && { color: colors.red }]}
            >
              {clock(lines[0]?.at ?? 0)}
            </Text>
            {marked && <View style={styles.marked} />}
            <Text maxFontSizeMultiplier={1.5} style={styles.text}>
              {lines.map((one) => (
                <Text
                  key={one.at}
                  onPress={() => setAt(one.at)}
                  style={one.at === current && { color: colors.ink, backgroundColor: colors.white }}
                >
                  {`${one.words} `}
                </Text>
              ))}
            </Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.player, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Strip note={note} at={at} cut={cut} onSeek={setAt} />
        <View style={styles.row}>
          <Pressable
            role="button"
            aria-label={plays ? "Pause" : "Play"}
            onPress={() => {
              if (ended) setAt(0);
              setPlays(!plays);
            }}
            style={({ pressed }) => [styles.play, pressed && { opacity: 0.8 }]}
          >
            {plays ? (
              <Pause size={24} color={colors.white} fill={colors.white} />
            ) : (
              <Play size={24} color={colors.white} fill={colors.white} style={{ marginLeft: 3 }} />
            )}
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text maxFontSizeMultiplier={1.1} style={styles.time}>
              {time(at)}
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={styles.total}>
              {`of ${time(note.length)}`}
            </Text>
          </View>
          {silent > 0 && (
            <Pressable
              role="button"
              aria-label={
                cut ? `Put ${silent} seconds of silence back` : `Cut ${silent} seconds of silence`
              }
              onPress={() => setCut(!cut)}
              style={({ pressed }) => [styles.cut, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={styles.cutWord}>
                {cut ? "Put it back" : "Cut silence"}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  back: { width: 48, height: 48, justifyContent: "center" },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 34,
    lineHeight: 41,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  when: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.muted,
  },
  paragraph: { flexDirection: "row", marginTop: 20 },
  margin: {
    ...tight,
    width: 58,
    fontFamily: fonts.figures,
    fontSize: 15,
    lineHeight: 29,
    color: colors.muted,
  },
  marked: {
    position: "absolute",
    left: 46,
    top: 6,
    bottom: 6,
    width: 3,
    backgroundColor: colors.red,
  },
  text: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 29,
    color: colors.muted,
  },
  player: { paddingTop: 10, paddingHorizontal: 20, backgroundColor: colors.white },
  row: { flexDirection: "row", alignItems: "center", gap: 12, paddingTop: 8 },
  play: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
    borderRadius: 30,
  },
  time: {
    ...tight,
    fontFamily: fonts.figures,
    fontSize: 24,
    lineHeight: 29,
    letterSpacing: -1,
    color: colors.ink,
  },
  total: {
    ...tight,
    fontFamily: fonts.figures,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: -0.5,
    color: colors.muted,
  },
  cut: {
    minHeight: 48,
    justifyContent: "center",
    paddingHorizontal: 14,
    backgroundColor: colors.paper,
    borderRadius: 10,
  },
  cutWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.ink },
});
