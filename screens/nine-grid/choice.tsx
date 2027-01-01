import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

/** A line with a switch. The whole line can be tapped. */
export function Choice(props: { word: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <Pressable
      role="switch"
      aria-checked={props.on}
      onPress={() => props.onChange(!props.on)}
      style={styles.choice}
    >
      <Text maxFontSizeMultiplier={1.2} style={styles.choiceWord}>
        {props.word}
      </Text>
      <View style={[styles.track, props.on && styles.trackOn]}>
        <View style={[styles.knob, props.on && { backgroundColor: colors.field }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  choice: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 12,
  },
  choiceWord: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.ink,
  },
  track: {
    width: 52,
    height: 30,
    justifyContent: "center",
    padding: 4,
    borderWidth: 1.5,
    borderColor: colors.ink,
    borderRadius: 15,
  },
  trackOn: { alignItems: "flex-end", backgroundColor: colors.ink },
  knob: { width: 19, height: 19, borderRadius: 10, backgroundColor: colors.ink },
});
