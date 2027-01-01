import { Pressable, StyleSheet, Text } from "react-native";
import { clientOf, clock, type Piece } from "./data";
import { TAPE } from "./tape";
import { colors, fonts, tight } from "./theme";

type Props = { piece: Piece; top: number; height: number; onPress: () => void };

/** A finished length beside the tape. Touch it to put it right. */
export function Length({ piece, top, height, onPress }: Props) {
  const client = clientOf(piece.who);
  const words = { color: client?.words ?? colors.ink };
  const name = client?.name ?? "Break";
  const long = clock(piece.end - piece.start);
  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${clock(piece.start)} to ${clock(piece.end)}, ${long}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.length,
        { top: top + 1, height: height - 2, backgroundColor: client?.ground ?? colors.airDeep },
        height < 44 && { paddingTop: Math.max(0, (height - 23) / 2) },
        pressed && { opacity: 0.75 },
      ]}
    >
      {height > 19 && (
        <Text maxFontSizeMultiplier={1} style={[styles.name, words]}>
          {name}
          {height > 64 && client && <Text style={styles.work}>{`\n${client.work}`}</Text>}
        </Text>
      )}
      {height > 19 && (
        <Text maxFontSizeMultiplier={1} style={[styles.long, words]}>
          {long}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  length: {
    position: "absolute",
    left: TAPE + 6,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    overflow: "hidden",
    paddingTop: 11,
    paddingHorizontal: 14,
  },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 },
  work: { fontFamily: fonts.body, fontSize: 14 },
  long: { ...tight, fontFamily: fonts.medium, fontSize: 15, lineHeight: 21 },
});
