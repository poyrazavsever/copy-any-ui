import { Pressable, StyleSheet, Text, View } from "react-native";
import { GRADE, type Run } from "./data";
import { colors, fonts, tight } from "./theme";

type BadgeProps = {
  run: Run;
  picked: boolean;
  place: { left: number; top: number };
  onPress: () => void;
};

/** The number of a run, on its line. */
export function Badge({ run, picked, place, onPress }: BadgeProps) {
  return (
    <Pressable
      role="radio"
      aria-checked={picked}
      aria-label={`${run.number} ${run.name}, ${run.grade}, ${run.closed ? "closed" : "open"}`}
      onPress={onPress}
      style={[styles.badge, place]}
    >
      <View
        style={[
          styles.disc,
          { backgroundColor: GRADE[run.grade] },
          run.closed !== undefined && styles.shut,
          picked && styles.picked,
        ]}
      >
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.number, !!run.closed && { color: colors.muted }]}
        >
          {run.number}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: "absolute",
    width: 44,
    height: 44,
    marginLeft: -22,
    marginTop: -22,
    alignItems: "center",
    justifyContent: "center",
  },
  disc: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
  },
  shut: { backgroundColor: colors.snow, borderWidth: 2, borderColor: colors.muted },
  picked: { width: 40, height: 40, borderWidth: 4, borderColor: colors.pink },
  number: { ...tight, fontFamily: fonts.heavy, fontSize: 19, color: colors.snow },
});
