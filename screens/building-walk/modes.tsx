import { Pause, Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Building } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { stop: Building };

export function Look({ stop, number, size }: Props & { number: number; size: number }) {
  return (
    <ScrollView contentContainerStyle={styles.look} showsVerticalScrollIndicator={false}>
      <Text
        aria-label={`Stop ${number}`}
        maxFontSizeMultiplier={1}
        style={[styles.big, { fontSize: size, lineHeight: size * 0.96 }]}
      >
        {number}
      </Text>
      <View style={{ gap: 14 }}>
        <View style={styles.facts}>
          <Fact value={stop.year} label="built" />
          <Fact value={stop.floors} label="floors" />
        </View>
        <Text style={styles.tip}>{stop.look}</Text>
      </View>
    </ScrollView>
  );
}

function Fact({ value, label }: { value: number; label: string }) {
  return (
    <View accessible>
      <Text maxFontSizeMultiplier={1.1} style={styles.value}>
        {value}
      </Text>
      <Text maxFontSizeMultiplier={1.1} style={styles.label}>
        {label}
      </Text>
    </View>
  );
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Plays the words along with a timer. In your app, set `second` from your audio player instead. */
export function Listen({ stop }: Props) {
  const [second, setSecond] = useState(9);
  const [playing, setPlaying] = useState(false);
  const Icon = playing ? Pause : Play;
  const now = stop.voice.findLastIndex((part) => part.at <= second);

  useEffect(() => {
    if (!playing) return;
    if (second >= stop.length) {
      setPlaying(false);
      return;
    }
    const tick = setTimeout(() => setSecond(second + 1), 1000);
    return () => clearTimeout(tick);
  }, [playing, second, stop.length]);

  return (
    <View style={styles.listen}>
      <ScrollView contentContainerStyle={styles.lines} showsVerticalScrollIndicator={false}>
        {stop.voice.map((part, place) => (
          <Pressable
            key={part.at}
            role="button"
            aria-label={`Play from: ${part.line}`}
            onPress={() => {
              setSecond(part.at);
              setPlaying(true);
            }}
            style={styles.lineTouch}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.line, place === now && { color: colors.words }]}
            >
              {part.line}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.player}>
        <Pressable
          role="button"
          aria-label={playing ? "Pause" : "Play"}
          onPress={() => {
            if (!playing && second >= stop.length) setSecond(0);
            setPlaying(!playing);
          }}
          style={({ pressed }) => [styles.play, pressed && { opacity: 0.8 }]}
        >
          <Icon size={28} color={colors.black} fill={colors.black} />
        </Pressable>
        <View style={styles.time}>
          <Text maxFontSizeMultiplier={1.1} style={styles.value}>
            {clock(second)}
          </Text>
          <View
            role="progressbar"
            aria-label="Played"
            aria-valuemin={0}
            aria-valuemax={stop.length}
            aria-valuenow={second}
            style={styles.track}
          >
            <View style={[styles.done, { width: `${(second / stop.length) * 100}%` }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

export function Read({ stop }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.read}>
      {stop.read.map((part) => (
        <Text key={part} style={styles.text}>
          {part}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  look: { flexGrow: 1, justifyContent: "space-between", gap: 16, paddingBottom: 6 },
  big: { ...tight, fontFamily: fonts.number, letterSpacing: -4, color: colors.yellow },
  facts: { flexDirection: "row", flexWrap: "wrap", columnGap: 16, rowGap: 6 },
  value: { ...tight, fontFamily: fonts.number, fontSize: 32, lineHeight: 36, color: colors.words },
  label: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  tip: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.words },
  listen: { flex: 1, gap: 14 },
  lines: { paddingBottom: 8 },
  lineTouch: { minHeight: 44, paddingVertical: 8 },
  line: { ...tight, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: "#8B8A83" },
  player: { flexDirection: "row", alignItems: "center", gap: 14, paddingBottom: 6 },
  play: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.yellow,
  },
  time: { flex: 1, gap: 8 },
  track: { height: 4, backgroundColor: colors.line },
  done: { height: 4, backgroundColor: colors.yellow },
  read: { gap: 18, paddingBottom: 12 },
  text: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 31, color: colors.words },
});
