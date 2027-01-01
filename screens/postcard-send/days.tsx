import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { PEOPLE, stagesOf } from "./data";
import { colors, fonts, tight } from "./theme";

/** Your server moves the card on. In the sample it has just been printed. */
const NOW = 0;

/** The four days of a card, one person at a time. */
export function Days({ to }: { to: string[] }) {
  const people = PEOPLE.filter((person) => to.includes(person.id));
  const [id, setId] = useState(people[0]?.id);
  const person = people.find((one) => one.id === id) ?? people[0];
  if (!person) return null;

  return (
    <Animated.View entering={FadeIn.delay(500).duration(300)}>
      <View role="radiogroup" aria-label="Card to" style={styles.tabs}>
        {people.map((one) => (
          <Pressable
            key={one.id}
            role="radio"
            aria-checked={one.id === person.id}
            onPress={() => setId(one.id)}
            style={[styles.tab, one.id === person.id && { borderColor: colors.sea }]}
          >
            <Text
              maxFontSizeMultiplier={1.15}
              style={[styles.name, one.id !== person.id && { color: colors.muted }]}
            >
              {one.name.split(" ")[0]}
            </Text>
          </Pressable>
        ))}
      </View>
      {stagesOf(person).map((stage, index) => (
        <View key={stage.name} style={styles.stage}>
          <View style={styles.rail}>
            <View style={[styles.dot, index <= NOW && { backgroundColor: colors.red }]} />
            {index < 3 && <View style={styles.thread} />}
          </View>
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.stageName, index > NOW && { fontFamily: fonts.body }]}
          >
            {stage.name}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.small}>
            {index === NOW ? "Today" : stage.day}
          </Text>
        </View>
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  name: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 25, color: colors.ink },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  tabs: { flexDirection: "row", gap: 12, paddingBottom: 12 },
  tab: {
    flex: 1,
    minHeight: 46,
    justifyContent: "center",
    borderBottomWidth: 3,
    borderColor: colors.line,
  },
  stage: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 12 },
  rail: { width: 16, alignSelf: "stretch", alignItems: "center", justifyContent: "center" },
  dot: {
    width: 16,
    height: 16,
    borderWidth: 2.5,
    borderColor: colors.red,
    borderRadius: 8,
    backgroundColor: colors.card,
  },
  thread: {
    position: "absolute",
    top: "50%",
    marginTop: 8,
    bottom: -14,
    width: 2.5,
    backgroundColor: colors.red,
  },
  stageName: {
    ...tight,
    flex: 1,
    fontFamily: fonts.fat,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
});
