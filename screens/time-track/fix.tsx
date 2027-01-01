import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clientOf, clock, DAY, type Piece, round, STEP, type Who } from "./data";
import { End } from "./ends";
import { Button, Clients, Head } from "./parts";
import { TAPE, Tape } from "./tape";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** Id 0 is a gap that still has to be told. */
  piece: Piece;
  /** How far it can reach without lying on its neighbours. */
  low: number;
  high: number;
  onKeep: (parts: Omit<Piece, "id">[]) => void;
  onRemove: () => void;
  onBack: () => void;
};

/** One length, close up: pull its ends, cut it in two, say whom it was for. */
export function Fix({ piece, low, high, onKeep, onRemove, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const gap = piece.id === 0;
  const [start, setStart] = useState(piece.start);
  const [end, setEnd] = useState(piece.end);
  const [who, setWho] = useState<Who | undefined>(gap ? undefined : piece.who);
  /** Where it is cut, and for whom the lower part was. */
  const [cut, setCut] = useState<number | null>(null);
  const [rest, setRest] = useState<Who>();
  const top = useSharedValue(piece.start);
  const bottom = useSharedValue(piece.end);
  const middle = useSharedValue(piece.end);

  // The tape shows the length and a bit of the day around it, and stays where it is while you pull.
  const around = Math.max(30, (piece.end - piece.start) * 0.3);
  const from = Math.max(DAY.from, piece.start - around);
  const to = Math.min(DAY.to, piece.end + around);
  const room = Math.max(230, height - insets.top - insets.bottom - 300);
  const scale = room / (to - from);

  const halve = () => {
    const at = round((start + end) / 2);
    middle.set(at);
    setCut(at);
    setRest(undefined);
  };
  const ready = cut === null ? who : rest;
  const title = gap ? "What was this?" : cut === null ? "Who was it for?" : "And the lower part?";

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 2 }}>
        <Head title={DAY.name} onBack={onBack} />
        <View style={[styles.room, { height: room }]}>
          <Tape from={from} to={to} scale={scale} tick={STEP} every={60} />
          <Part
            top={top}
            bottom={cut === null ? bottom : middle}
            from={from}
            scale={scale}
            who={who}
            long={(cut ?? end) - start}
          />
          {cut !== null && (
            <Part
              top={middle}
              bottom={bottom}
              from={from}
              scale={scale}
              who={rest}
              long={end - cut}
            />
          )}
          <End
            label="Start"
            at={top}
            minute={start}
            low={low}
            high={(cut ?? end) - STEP}
            from={from}
            scale={scale}
            onMinute={setStart}
          />
          {cut !== null && (
            <End
              label="Cut"
              at={middle}
              minute={cut}
              low={start + STEP}
              high={end - STEP}
              from={from}
              scale={scale}
              onMinute={setCut}
            />
          )}
          <End
            label="End"
            at={bottom}
            minute={end}
            low={(cut ?? start) + STEP}
            high={high}
            from={from}
            scale={scale}
            onMinute={setEnd}
          />
        </View>
        <View style={styles.ask}>
          <View style={styles.row}>
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.1}
              style={styles.title}
            >
              {title}
            </Text>
            {!gap && (
              <Pressable role="button" onPress={onRemove} style={styles.remove}>
                <Text maxFontSizeMultiplier={1.1} style={styles.removeWord}>
                  Remove
                </Text>
              </Pressable>
            )}
          </View>
          <Clients role="radio" withBreak at={ready} onPick={cut === null ? setWho : setRest} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          word={cut === null ? "Cut in two" : "One piece"}
          quiet
          off={cut === null && end - start < STEP * 2}
          onPress={() => (cut === null ? halve() : setCut(null))}
        />
        <Button
          word="Keep"
          off={!who || !ready}
          onPress={() => {
            if (!who) return;
            if (cut === null) onKeep([{ who, start, end }]);
            else if (rest)
              onKeep([
                { who, start, end: cut },
                { who: rest, start: cut, end },
              ]);
          }}
        />
      </View>
    </View>
  );
}

type PartProps = {
  top: SharedValue<number>;
  bottom: SharedValue<number>;
  from: number;
  scale: number;
  who: Who | undefined;
  long: number;
};

/** The coloured length itself, as long as the two ends are apart. */
function Part({ top, bottom, from, scale, who, long }: PartProps) {
  const client = who && clientOf(who);
  const size = useAnimatedStyle(() => ({
    top: (top.get() - from) * scale,
    height: Math.max(0, bottom.get() - top.get()) * scale,
  }));
  return (
    <Animated.View
      style={[
        styles.part,
        { backgroundColor: client ? client.ground : who ? colors.airDeep : colors.tape },
        size,
      ]}
    >
      {long * scale > 50 && (
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.long, { color: client?.words ?? colors.ink }]}
        >
          {clock(long)}
        </Text>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.air },
  room: { marginTop: 10 },
  part: {
    position: "absolute",
    left: TAPE + 6,
    right: 20,
    justifyContent: "center",
    overflow: "hidden",
    paddingHorizontal: 18,
  },
  long: { ...tight, fontFamily: fonts.medium, fontSize: 44, letterSpacing: -2, lineHeight: 50 },
  ask: { paddingTop: 20, paddingBottom: 8, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: {
    ...tight,
    minHeight: 32,
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  remove: {
    minHeight: 44,
    minWidth: 66,
    marginTop: -12,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  removeWord: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  foot: { flexDirection: "row", gap: 8, paddingTop: 10, paddingHorizontal: 20 },
});
