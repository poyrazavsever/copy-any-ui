import * as Haptics from "expo-haptics";
import { ChevronDown } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { fits, type Tuning } from "./data";
import { Button, spoken } from "./parts";
import { Row } from "./row";
import { colors, fonts, tight } from "./theme";

type Props = {
  tuning: Tuning;
  cents: number[];
  plays: number[];
  string: number;
  onString: (string: number) => void;
  onPlay: () => void;
  onWays: () => void;
  onChords: () => void;
};

/** The screen is the guitar: six strings, and the one you are on has the room. */
export function Tune(props: Props) {
  const { tuning, cents, plays, string, onString, onPlay, onWays, onChords } = props;
  const insets = useSafeAreaInsets();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const fit = fits(cents[string] ?? 0);
  // The next one that is not straight yet, going round.
  const next = [1, 2, 3, 4, 5]
    .map((step) => (string + step) % 6)
    .find((index) => !fits(cents[index] ?? 0));
  const note = (index: number) => spoken(tuning.notes[index] ?? "");

  useEffect(() => {
    if (fit && Platform.OS !== "web")
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [fit]);

  const small = Math.max(44, room.height / 7.8);
  const large = Math.max(120, room.height - small * 5);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable
          role="button"
          aria-label={`Tuning: ${tuning.name}. Change it`}
          onPress={onWays}
          style={({ pressed }) => [styles.link, pressed && { opacity: 0.5 }]}
        >
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.tuning, tuning.name.length > 9 && { fontSize: 17 }]}
          >
            {tuning.name}
          </Text>
          <ChevronDown size={20} strokeWidth={2.4} color={colors.bone} />
        </Pressable>
        <Pressable
          role="button"
          onPress={onChords}
          style={({ pressed }) => [styles.link, pressed && { opacity: 0.5 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.chords}>
            Chords
          </Text>
        </Pressable>
      </View>
      <View style={styles.strings} onLayout={(event) => setRoom(event.nativeEvent.layout)}>
        {room.height > 0 &&
          tuning.notes.map((name, index) => (
            <Row
              // biome-ignore lint/suspicious/noArrayIndexKey: a string is its place on the guitar.
              key={index}
              string={index}
              note={name}
              cents={cents[index] ?? 0}
              plays={plays[index] ?? 0}
              width={room.width}
              small={small}
              large={large}
              open={index === string}
              onPress={() => onString(index)}
            />
          ))}
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {!fit ? (
          <Button word="Play the string again" onPress={onPlay} />
        ) : next === undefined ? (
          <Button word="All six fit. To the chords" onPress={onChords} />
        ) : (
          <Button word={`Next string, ${note(next)}`} onPress={() => onString(next)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  link: {
    minHeight: 48,
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  tuning: { ...tight, flexShrink: 1, fontFamily: fonts.wide, fontSize: 20, color: colors.bone },
  chords: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.bone },
  strings: { flex: 1, overflow: "hidden" },
  foot: { paddingHorizontal: 20, paddingTop: 14 },
});
