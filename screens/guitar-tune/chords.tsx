import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CHANGE_SECONDS, CHORDS, chordNamed, type Tuning } from "./data";
import { Neck } from "./neck";
import { Button, Head } from "./parts";
import { colors, fonts, tight } from "./theme";

type Round = { left: number; changes: number };
type Props = { tuning: Tuning; onBack: () => void; onWays: () => void };

/** Eight chords, one large. The button starts a minute of going back and forth between two. */
export function Chords({ tuning, onBack, onWays }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("C");
  const [round, setRound] = useState<Round | null>(null);
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const { width: wide } = useWindowDimensions();
  // Eight fit in a row; on a narrow phone they stand in two rows of four.
  const width = wide < 384 ? "25%" : "12.5%";
  const chord = chordNamed(name);
  const going = round !== null && round.left > 0;
  // In the minute every second change shows the partner.
  const shown = going && round.changes % 2 === 1 ? chordNamed(chord.partner) : chord;

  useEffect(() => {
    if (!going) return;
    const timer = setInterval(
      () => setRound((now) => now && { ...now, left: Math.max(0, now.left - 1) }),
      1000,
    );
    return () => clearInterval(timer);
  }, [going]);

  const line = going
    ? `${round.left} seconds left`
    : round
      ? `${round.changes} ${round.changes === 1 ? "change" : "changes"} to ${chord.partner} and back`
      : `Goes well with ${chord.partner}`;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <Head
        title={going ? `${chord.name} and ${chord.partner}` : "First chords"}
        onBack={going ? () => setRound(null) : onBack}
      />
      <View style={styles.top}>
        <Text maxFontSizeMultiplier={1} style={styles.name}>
          {shown.name}
        </Text>
        <View style={styles.side}>
          {going && (
            <Text maxFontSizeMultiplier={1} style={styles.count}>
              {round.changes}
            </Text>
          )}
          <Text maxFontSizeMultiplier={1.1} style={styles.line}>
            {line}
          </Text>
        </View>
      </View>
      <View style={styles.neck} onLayout={(event) => setRoom(event.nativeEvent.layout)}>
        {room.height > 0 && (
          <Neck chord={shown} width={Math.min(room.width, 420)} height={room.height} />
        )}
      </View>
      {tuning.id !== "standard" && !going && (
        <Pressable role="button" onPress={onWays} style={styles.warn}>
          <Text maxFontSizeMultiplier={1.1} style={styles.warnText}>
            Tune back to Standard for these
          </Text>
        </Pressable>
      )}
      {!going && (
        <View role="radiogroup" style={styles.picks}>
          {CHORDS.map((one) => (
            <Pressable
              key={one.name}
              role="radio"
              aria-label={`Show ${one.name}`}
              aria-checked={one.name === name}
              onPress={() => {
                setName(one.name);
                setRound(null);
              }}
              style={[styles.pick, { width }, one.name === name && { borderColor: colors.orange }]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.pickName, one.name === name && { color: colors.orange }]}
              >
                {one.name}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {going ? (
          <Button
            word="Changed"
            orange
            onPress={() => setRound({ ...round, changes: round.changes + 1 })}
          />
        ) : (
          <Button
            word={round ? "Another minute" : "Change for one minute"}
            onPress={() => setRound({ left: CHANGE_SECONDS, changes: 0 })}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 16,
    paddingHorizontal: 20,
  },
  name: {
    ...tight,
    fontFamily: fonts.wide,
    fontSize: 84,
    lineHeight: 96,
    letterSpacing: -2,
    color: colors.bone,
  },
  side: { flex: 1, alignItems: "flex-end", paddingBottom: 16 },
  count: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 34,
    lineHeight: 40,
    color: colors.orange,
  },
  line: {
    ...tight,
    textAlign: "right",
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.bone,
  },
  neck: { flex: 1, alignItems: "center", marginHorizontal: 20 },
  warn: { minHeight: 44, justifyContent: "center", paddingHorizontal: 20 },
  warnText: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 19,
    color: colors.orange,
  },
  picks: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 14, paddingTop: 10 },
  pick: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderBottomWidth: 3,
    borderColor: "transparent",
  },
  pickName: { ...tight, fontFamily: fonts.strong, fontSize: 18, color: colors.bone },
  foot: { paddingHorizontal: 20, paddingTop: 14 },
});
