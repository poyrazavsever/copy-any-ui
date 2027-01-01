import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { clock, type Lesson, SUBJECTS } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  lesson: Lesson;
  /** Minutes until the bell, when this is the lesson now. */
  left?: number;
  open: boolean;
  past: boolean;
  onPress: () => void;
};

/** The words on a lesson. Its colour lies underneath, so the open one can slide. */
export function LessonText({ lesson, left, open, past, onPress }: Props) {
  const { name, room, bring } = SUBJECTS[lesson.subject];
  const { width } = useWindowDimensions();
  const color = open || past ? colors.ink : colors.chalk;
  const long = lesson.to - lesson.from > 50;
  const more = [
    left === undefined ? `Until ${clock(lesson.to)}` : `${left} minutes left`,
    `Bring ${bring}`,
  ];
  return (
    <Pressable
      role="button"
      aria-expanded={open}
      aria-label={`${name}, ${clock(lesson.from)} to ${clock(lesson.to)}, ${room}. Bring ${bring}`}
      onPress={onPress}
      style={({ pressed }) => [styles.lesson, pressed && !open && { opacity: 0.7 }]}
    >
      <View style={styles.top}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.1}
          style={[
            styles.name,
            open && long && styles.big,
            open && long && width < 350 && styles.less,
            { color },
          ]}
        >
          {name}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={[styles.room, { color }]}>
          {room}
        </Text>
      </View>
      {open && (
        <View style={long && styles.end}>
          {(long ? more : more.slice(1)).map((text) => (
            <Text
              key={text}
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
              style={[styles.more, { color }]}
            >
              {text}
            </Text>
          ))}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lesson: { flex: 1, paddingHorizontal: 16, paddingVertical: 11 },
  top: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 8 },
  name: { ...tight, flexShrink: 1, fontFamily: fonts.strong, fontSize: 20, lineHeight: 25 },
  big: {
    fontFamily: fonts.head,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
  },
  less: { fontSize: 26, lineHeight: 34 },
  room: { ...tight, flexShrink: 0, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  end: { flex: 1, justifyContent: "flex-end" },
  more: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    fontVariant: ["tabular-nums"],
  },
});
