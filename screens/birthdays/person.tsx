import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Guest } from "./data";
import {
  birthdayIn,
  bornOnLeapDay,
  dateText,
  isLeapYear,
  type LeapRule,
  MONTHS,
  weekday,
} from "./dates";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  guest: Guest;
  rule: LeapRule;
  bought: boolean;
  ready: boolean;
  onRule: (rule: LeapRule) => void;
  onBought: () => void;
  onCard: () => void;
  onBack: () => void;
};

/** The new age, large, then what helps you to find a good present. */
export function PersonPage(props: Props) {
  const { guest, rule, bought, ready, onRule, onBought, onCard, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.52, height * 0.27, 230);
  const { born, date } = guest;

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.top}>
          <Back color={colors.ink} onPress={onBack} />
          <Text
            aria-label={`Turns ${guest.age}`}
            maxFontSizeMultiplier={1}
            style={[styles.age, { fontSize: size, lineHeight: size * 1.02 }]}
          >
            {guest.age}
          </Text>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.name}>
            {guest.name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.born}>
            {`${weekday(date)}, ${dateText(date)}. Born ${born.day} ${MONTHS[born.month - 1]} ${born.year}`}
          </Text>
        </View>
        <View style={styles.rest}>
          {bornOnLeapDay(born) && !isLeapYear(date.year) && (
            <View role="radiogroup" aria-label="When to celebrate" style={styles.leap}>
              <Text maxFontSizeMultiplier={1.2} style={styles.text}>
                {`No 29 February in ${date.year}. Celebrate on`}
              </Text>
              <View style={styles.choices}>
                {(["before", "after"] as const).map((one) => (
                  <Pressable
                    key={one}
                    role="radio"
                    aria-checked={one === rule}
                    onPress={() => onRule(one)}
                    style={[styles.choice, one === rule && styles.chosen]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.1}
                      style={[styles.choiceWord, one === rule && { color: colors.white }]}
                    >
                      {dateText(birthdayIn(date.year, born, one))}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
          <Pressable
            role="checkbox"
            aria-checked={bought}
            aria-label={`Idea: ${guest.idea.what}. Bought`}
            onPress={onBought}
            style={styles.idea}
          >
            <View style={styles.ideaWords}>
              <Text maxFontSizeMultiplier={1.2} style={styles.text}>
                {`Your idea from ${guest.idea.when}`}
              </Text>
              <Text maxFontSizeMultiplier={1.15} style={styles.what}>
                {guest.idea.what}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.text}>
                {bought ? "Bought. Only the paper is missing." : guest.idea.why}
              </Text>
            </View>
            <View style={[styles.box, bought && { backgroundColor: colors.ink }]}>
              {bought && <Check size={22} strokeWidth={3} color={colors.butter} />}
            </View>
          </Pressable>
          <View>
            <Text role="heading" aria-level={2} maxFontSizeMultiplier={1.2} style={styles.title}>
              Likes
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.likes}>
              {guest.likes}
            </Text>
          </View>
          <View>
            <Text role="heading" aria-level={2} maxFontSizeMultiplier={1.2} style={styles.title}>
              You gave
            </Text>
            {guest.gifts.map((gift) => (
              <View key={gift.year} style={styles.gift}>
                <Text maxFontSizeMultiplier={1.2} style={styles.year}>
                  {gift.year}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.given}>
                  {gift.what}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word={ready ? "Look at the card" : "Write the card"} onPress={onCard} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sky },
  body: { flexGrow: 1 },
  top: { paddingHorizontal: 8, paddingBottom: 24 },
  age: {
    ...tight,
    marginTop: -16,
    paddingHorizontal: 12,
    fontFamily: fonts.big,
    letterSpacing: -8,
    color: colors.raspberry,
  },
  name: {
    ...tight,
    paddingHorizontal: 14,
    fontFamily: fonts.big,
    fontSize: 32,
    lineHeight: 38,
    color: colors.ink,
  },
  born: {
    ...tight,
    paddingHorizontal: 14,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  rest: {
    flexGrow: 1,
    gap: 26,
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 24,
    backgroundColor: colors.milk,
  },
  leap: { gap: 10 },
  text: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.ink },
  choices: { flexDirection: "row", gap: 10 },
  choice: {
    flex: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.raspberry,
    borderRadius: 24,
  },
  chosen: { backgroundColor: colors.raspberry },
  choiceWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.raspberry },
  idea: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginHorizontal: -8,
    padding: 20,
    borderRadius: 28,
    backgroundColor: colors.butter,
  },
  ideaWords: { flex: 1 },
  what: { ...tight, fontFamily: fonts.big, fontSize: 26, lineHeight: 33, color: colors.ink },
  box: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: colors.ink,
    borderRadius: 19,
  },
  title: { ...tight, fontFamily: fonts.big, fontSize: 21, lineHeight: 28, color: colors.raspberry },
  likes: { ...tight, fontFamily: fonts.body, fontSize: 19, lineHeight: 26, color: colors.ink },
  gift: { flexDirection: "row", gap: 16, paddingTop: 8 },
  year: { ...tight, width: 44, fontFamily: fonts.strong, fontSize: 18, color: colors.soft },
  given: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  foot: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: colors.milk,
  },
});
