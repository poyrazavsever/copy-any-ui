import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAMP, isStuffy, minutesLeft, nextRoom, show } from "./air";
import type { Room } from "./data";
import { Plan } from "./plan";
import { colors, fonts, tight } from "./theme";

/** What to say about the room that needs you first. */
function words(room: Room | undefined): [title: string, line: string, button: string] {
  if (!room) return ["Every room\nis fine", "All the windows can stay shut.", ""];
  const name = room.name.toLowerCase();
  const left = minutesLeft(room);
  if (room.open > 0)
    return left > 0
      ? [`The ${name}\nis airing`, `Shut the window in ${left} min.`, "Go to the window"]
      : [`Shut the\n${name}`, `${show(room.ppm)} ppm, it is fresh again.`, "Go to the window"];
  const why = isStuffy(room)
    ? `${show(room.ppm)} ppm${room.people > 1 ? `, with ${room.people} people in.` : "."}`
    : `${Math.round(room.humidity)}% humidity. Under ${DAMP} is good.`;
  return [`Air the\n${name} next`, why, `Open for ${left} min`];
}

type Props = { rooms: Room[]; onRoom: (id: string, open: boolean) => void };

/** All rooms on a small plan, and the one to air next. */
export function HousePage({ rooms, onRoom }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const next = nextRoom(rooms);
  const [title, line, button] = words(next);
  const size = Math.min(40, width * 0.103);

  return (
    <View style={styles.page}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={[styles.inside, { paddingTop: insets.top + 14 }]}
      >
        <View aria-live="polite" style={styles.words}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.line}>
            {line}
          </Text>
        </View>
        <Plan rooms={rooms} onRoom={(id) => onRoom(id, false)} />
      </ScrollView>
      {next && (
        <Pressable
          role="button"
          onPress={() => onRoom(next.id, next.open === 0)}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.85 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.word}>
            {button}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.wall },
  inside: { flexGrow: 1, gap: 18, paddingHorizontal: 22, paddingBottom: 16 },
  words: { gap: 6 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -0.8, color: colors.ink },
  line: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.ink },
  button: {
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 22,
    marginBottom: 16,
    backgroundColor: colors.ink,
    borderRadius: 30,
  },
  word: { ...tight, fontFamily: fonts.strong, fontSize: 20, color: colors.onInk },
});
