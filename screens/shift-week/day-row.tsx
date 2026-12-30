import { ArrowRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { type Day, type Hours, hours, type Person } from "./data";
import { Face } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  day: Day;
  /** Missing on a day off. */
  shift?: Hours;
  when: "past" | "today" | "ahead";
  asked?: Person;
  onPress: () => void;
};

/** Days with a shift are big pills, days off a quiet line. Only shifts to come can be handed on. */
export function DayRow({ day, shift, when, asked, onPress }: Props) {
  const narrow = useWindowDimensions().width < 350;
  if (!shift) {
    return (
      <View style={styles.off}>
        <Text maxFontSizeMultiplier={1.2} style={styles.offDay}>
          {day.name.slice(0, 3)} {day.date}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.offWord}>
          Off
        </Text>
      </View>
    );
  }

  const dark = when === "ahead";
  const color = { color: dark ? colors.onBlack : colors.ink };
  const face = (
    <>
      <Text maxFontSizeMultiplier={1.1} style={[styles.day, narrow && styles.dayNarrow, color]}>
        {day.name.slice(0, 3)} {day.date}
      </Text>
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.15} style={[styles.hours, color]}>
          {hours(shift)}
        </Text>
        {(when !== "ahead" || asked) && (
          <Text maxFontSizeMultiplier={1.15} style={[styles.state, asked && styles.asked]}>
            {asked ? `Asked ${asked.name}` : when === "today" ? "Today" : "Worked"}
          </Text>
        )}
      </View>
    </>
  );
  if (!dark) return <View style={[styles.pill, styles[when]]}>{face}</View>;
  return (
    <Pressable
      role="button"
      aria-label={`${day.name} ${day.date}, ${hours(shift)}. ${asked ? `Asked ${asked.name}` : "Offer this shift"}`}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, styles.ahead, pressed && { opacity: 0.85 }]}
    >
      {face}
      {asked ? (
        <Face person={asked} size={46} ground={colors.marigold} />
      ) : (
        <View style={styles.arrow}>
          <ArrowRight size={23} strokeWidth={2.6} color={colors.ink} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    minHeight: 78,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingLeft: 26,
    paddingRight: 16,
    borderRadius: 39,
  },
  past: { borderWidth: 2, borderColor: colors.marigoldDeep },
  today: { backgroundColor: colors.white },
  ahead: { backgroundColor: colors.black },
  day: { ...tight, flex: 1, fontFamily: fonts.heavy, fontSize: 30, letterSpacing: -1 },
  dayNarrow: { fontSize: 24 },
  words: { alignItems: "flex-end", paddingRight: 4 },
  hours: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 22 },
  state: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 19, color: colors.muted },
  asked: { color: colors.marigold },
  arrow: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.marigold,
    borderRadius: 23,
  },
  off: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 26,
  },
  offDay: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  offWord: { ...tight, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
});
