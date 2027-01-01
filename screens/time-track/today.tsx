import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  type ClientId,
  clientOf,
  clock,
  DAY,
  gaps,
  type Piece,
  type Running,
  withSeconds,
} from "./data";
import { Length } from "./length";
import { Clients } from "./parts";
import { TAPE, Tape } from "./tape";
import { colors, fonts, tight } from "./theme";

type Props = {
  pieces: Piece[];
  running: Running | null;
  /** Seconds since midnight. */
  now: number;
  onFix: (piece: Piece) => void;
  onStart: (who: ClientId) => void;
  onStop: () => void;
  onWeek: () => void;
};

/** The day as one tape from seven to six. Work sticks to it; the clock runs in the bar below. */
export function Today({ pieces, running, now, onFix, onStart, onStop, onWeek }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Three quarters of an hour stay as high as a finger.
  const scale = Math.max(1.03, (height - insets.top - insets.bottom - 190) / (DAY.to - DAY.from));
  const y = (minute: number) => (minute - DAY.from) * scale;
  const since = running ? running.from / 60 : now / 60;
  const worked =
    pieces.reduce((all, one) => all + (one.who === "break" ? 0 : one.end - one.start), 0) +
    (running ? Math.floor((now - running.from) / 60) : 0);
  const client = running && clientOf(running.who);
  const [foot, setFoot] = useState(0);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8 }}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text role="heading" maxFontSizeMultiplier={1.05} style={styles.worked}>
              {clock(worked)}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.date}>
              {`on ${DAY.name}`}
            </Text>
          </View>
          <Pressable
            role="button"
            onPress={onWeek}
            style={({ pressed }) => [styles.week, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.weekWord}>
              Week
            </Text>
          </Pressable>
        </View>
        <View>
          <Tape from={DAY.from} to={DAY.to} scale={scale} tick={15} every={60} />
          {pieces.map((one) => (
            <Length
              key={one.id}
              piece={one}
              top={y(one.start)}
              height={(one.end - one.start) * scale}
              onPress={() => onFix(one)}
            />
          ))}
          {gaps(pieces, Math.floor(since)).map((gap) => (
            <Pressable
              key={gap.start}
              role="button"
              aria-label={`${clock(gap.start)} to ${clock(gap.end)}, what was this?`}
              onPress={() => onFix({ id: 0, who: "break", ...gap })}
              style={[
                styles.gap,
                { top: y(gap.start) + 1, height: (gap.end - gap.start) * scale - 2 },
              ]}
            >
              <Text maxFontSizeMultiplier={1} style={styles.ask}>
                What was this?
              </Text>
            </Pressable>
          ))}
          {running && (
            <View
              style={[
                styles.running,
                { top: y(since), height: Math.max(3, (now - running.from) / 60) * scale },
              ]}
            >
              {now - running.from > 1500 && (
                <Text maxFontSizeMultiplier={1} style={styles.runs}>
                  {`Since ${clock(Math.floor(since))}`}
                </Text>
              )}
            </View>
          )}
        </View>
        <View style={{ height: foot }} />
      </ScrollView>
      <View
        onLayout={(event) => setFoot(event.nativeEvent.layout.height)}
        style={[
          styles.foot,
          { paddingBottom: Math.max(insets.bottom, 16) },
          client && { backgroundColor: colors.vermilion },
        ]}
      >
        {client && running ? (
          <Pressable
            role="button"
            aria-label={`Stop ${client.name}`}
            onPress={onStop}
            style={({ pressed }) => [styles.clock, pressed && { opacity: 0.75 }]}
          >
            <View style={{ flex: 1 }}>
              <Text maxFontSizeMultiplier={1.05} style={styles.client}>
                {`${client.name}, ${client.work.toLowerCase()}`}
              </Text>
              <Text maxFontSizeMultiplier={1} style={styles.time}>
                {withSeconds(now - running.from)}
              </Text>
            </View>
            <View style={styles.stop}>
              <View style={styles.square} />
            </View>
          </Pressable>
        ) : (
          <>
            <Text maxFontSizeMultiplier={1.1} style={[styles.client, styles.next]}>
              Who is next?
            </Text>
            <Clients role="button" onPick={(who) => who !== "break" && onStart(who)} />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.air },
  head: { flexDirection: "row", paddingHorizontal: 20, paddingBottom: 18 },
  worked: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 40,
    lineHeight: 50,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  date: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  week: {
    height: 48,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.tape,
  },
  weekWord: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  gap: {
    position: "absolute",
    left: TAPE + 6,
    right: 20,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.muted,
  },
  ask: { ...tight, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  running: {
    position: "absolute",
    left: TAPE - 24,
    right: 20,
    paddingLeft: 44,
    backgroundColor: colors.vermilion,
  },
  runs: { ...tight, marginTop: 11, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  foot: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 14,
    paddingHorizontal: 20,
    backgroundColor: colors.tape,
  },
  clock: { flexDirection: "row", alignItems: "center", minHeight: 72 },
  client: { ...tight, fontFamily: fonts.medium, fontSize: 15, lineHeight: 20, color: colors.ink },
  next: { fontSize: 18, lineHeight: 24, paddingBottom: 12 },
  time: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 42,
    lineHeight: 52,
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  stop: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  square: { width: 22, height: 22, backgroundColor: colors.white },
});
