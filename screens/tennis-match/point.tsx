import * as Haptics from "expo-haptics";
import { Undo2 } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { call, hint } from "./calls";
import { CourtLines, courtIn, landing, serveSpot } from "./court";
import { NAMES } from "./data";
import { Flight } from "./flight";
import { Half } from "./half";
import { other, play, type Side } from "./score";
import { colors, fonts, tight } from "./theme";

type Props = {
  points: Side[];
  first: Side;
  onPoint: (side: Side) => void;
  onUndo: () => void;
  onFirst: (side: Side) => void;
  onNew: () => void;
};

/** The court from above. Tap the half of whoever won the point; the app does the counting. */
export function PointPage({ points, first, onPoint, onUndo, onFirst, onNew }: Props) {
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const [held, setHeld] = useState<Side>();
  const score = play(points, first);
  const court = courtIn(room.width, room.height);
  const isFar = (side: Side, farA = score.farA) => (side === "a") === farA;

  // The last point, on the ends the players had then: over the net, and down on the loser's side.
  const last = points[points.length - 1];
  const before = play(points.slice(0, -1), first);
  const mark = last && landing(court, isFar(other(last), before.farA), points.length);
  const serverLost = last !== undefined && before.server !== last;
  const back = landing(court, !isFar(before.server, before.farA), points.length + 3);
  const path = mark ? (serverLost ? [back, mark] : [mark]) : [];

  const serve = { far: isFar(score.server), right: score.right };
  const size = Math.min(34, window.width * 0.083);
  const win = (side: Side) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPoint(side);
  };

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.top}>
        <View aria-live="polite" style={styles.words}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.call, { fontSize: size, lineHeight: size * 1.18 }]}
          >
            {call(score)}
          </Text>
          <Text maxFontSizeMultiplier={1.25} style={styles.hint}>
            {hint(points, first)}
          </Text>
        </View>
        {points.length > 0 && (
          <Pressable
            role="button"
            aria-label="Undo the last point"
            onPress={onUndo}
            style={({ pressed }) => [styles.undo, pressed && { backgroundColor: colors.deep }]}
          >
            <Undo2 size={24} strokeWidth={2.4} color={colors.white} />
          </Pressable>
        )}
      </View>

      <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout)}>
        {room.height > 0 && (
          <>
            <CourtLines
              court={court}
              width={room.width}
              height={room.height}
              serve={score.winner ? undefined : serve}
              mark={mark}
              pressed={held && (isFar(held) ? "far" : "near")}
            />
            {(["a", "b"] as const).map((side) => (
              <Half
                key={`${side}${isFar(side)}`}
                side={side}
                far={isFar(side)}
                score={score}
                court={court}
                height={room.height}
                onPress={() => win(side)}
                onHold={(down) => setHeld(down ? side : undefined)}
              />
            ))}
            <Flight
              rest={serveSpot(court, serve.far, serve.right)}
              path={path}
              count={points.length}
            />
            {score.winner && <NetButton word="Start a new match" room={room} onPress={onNew} />}
            {points.length === 0 && (
              <NetButton
                word={`Let ${NAMES[other(first)]} serve first`}
                room={room}
                onPress={() => onFirst(other(first))}
              />
            )}
          </>
        )}
      </View>
    </View>
  );
}

type NetProps = { word: string; room: { height: number }; onPress: () => void };

/** Before the first point and after the last, the net has a button on it. */
function NetButton({ word, room, onPress }: NetProps) {
  return (
    <View style={[styles.net, { top: room.height / 2 - 26 }]}>
      <Pressable
        role="button"
        onPress={onPress}
        style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.deep }]}
      >
        <Text maxFontSizeMultiplier={1.25} style={styles.word}>
          {word}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.around },
  top: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 24 },
  words: { flex: 1, minHeight: 64 },
  call: { ...tight, fontFamily: fonts.heavy, letterSpacing: -0.6, color: colors.white },
  hint: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.white },
  undo: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: colors.green,
  },
  room: { flex: 1, minHeight: 260 },
  net: { position: "absolute", left: 0, right: 0, alignItems: "center", pointerEvents: "box-none" },
  button: {
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 24,
    borderRadius: 26,
    backgroundColor: colors.green,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 22, color: colors.white },
});
