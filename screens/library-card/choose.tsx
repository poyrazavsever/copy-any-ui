import { Pressable, StyleSheet, Text, View } from "react-native";
import { BRANCHES, type Branch, dayAt } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  branch: Branch;
  days: number[];
  day: number;
  onBranch: (id: string) => void;
  onDay: (day: number) => void;
};

/** Three branches and the next four days on which the chosen one is open. */
export function Choose({ branch, days, day, onBranch, onDay }: Props) {
  return (
    <View style={styles.body}>
      <View role="radiogroup" aria-label="Where do you pick it up?" style={styles.branches}>
        {BRANCHES.map((one) => {
          const on = one.id === branch.id;
          return (
            <Pressable
              key={one.id}
              role="radio"
              aria-checked={on}
              aria-label={`${one.name}. ${one.note}`}
              onPress={() => onBranch(one.id)}
              style={styles.branch}
            >
              <View style={[styles.dot, on && styles.dotOn]} />
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {one.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.note}>
                  {one.note}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      <View role="radiogroup" aria-label="On which day?" style={styles.days}>
        {days.map((ahead) => {
          const { name, number, text } = dayAt(ahead);
          const on = ahead === day;
          return (
            <Pressable
              key={ahead}
              role="radio"
              aria-checked={on}
              aria-label={text}
              onPress={() => onDay(ahead)}
              style={[styles.day, on && { backgroundColor: colors.oxblood }]}
            >
              <Text maxFontSizeMultiplier={1.1} style={[styles.short, on && styles.light]}>
                {name.slice(0, 3)}
              </Text>
              <Text maxFontSizeMultiplier={1} style={[styles.number, on && styles.light]}>
                {number}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16, paddingHorizontal: 20, paddingTop: 20 },
  branches: { paddingHorizontal: 16, borderRadius: 8, backgroundColor: colors.white },
  branch: {
    minHeight: 64,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.muted,
  },
  dotOn: { borderWidth: 8, borderColor: colors.oxblood },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  days: { flexDirection: "row", gap: 8 },
  day: {
    flex: 1,
    minHeight: 84,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.white,
  },
  short: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.ink },
  number: { ...tight, fontFamily: fonts.narrow, fontSize: 36, lineHeight: 41, color: colors.ink },
  light: { color: colors.white },
});
