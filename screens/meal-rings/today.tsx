import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { count, DAY_GOAL, kcal, MEALS } from "./data";
import { MainButton } from "./parts";
import { Plates } from "./plates";
import { colors, fonts, tight } from "./theme";

type Props = {
  picked: number;
  portions: number[];
  onPick: (index: number) => void;
  onOpen: () => void;
};

export function Today({ picked, portions, onPick, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const each = MEALS.map((meal, index) => kcal(meal, portions[index]));
  const eaten = each.reduce((sum, one) => sum + one, 0);
  const left = DAY_GOAL - eaten;
  // Over the goal the ring is full and shows how the meals compare.
  const shares = each.map((one) => one / Math.max(DAY_GOAL, eaten));
  const title = Math.min(width * 0.125, height * 0.068, 54);
  const meal = MEALS[picked];

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.grow}>
        <View style={[styles.top, { paddingTop: insets.top + (height < 640 ? 12 : 26) }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.08 }]}
          >
            {count(Math.abs(left))} kcal {left < 0 ? "over" : "left"}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.text}>
            {count(eaten)} of {count(DAY_GOAL)} eaten today
          </Text>
        </View>

        <View style={styles.middle}>
          <Plates
            width={width}
            size={Math.min(width - 40, height * 0.44)}
            shares={shares}
            picked={picked}
            onPick={onPick}
          />
        </View>

        <View aria-live="polite" style={styles.meal}>
          <Text maxFontSizeMultiplier={1.2} style={styles.name}>
            {meal.name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.kcal}>
            {count(each[picked])}
          </Text>
        </View>
        <View role="tablist" style={styles.tabs}>
          {MEALS.map(({ id, when }, index) => {
            const on = index === picked;
            return (
              <Pressable
                key={id}
                role="tab"
                aria-selected={on}
                onPress={() => onPick(index)}
                style={[styles.tab, on && styles.tabOn]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.tabWord, on && { color: colors.cream }]}
                >
                  {when}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <MainButton label="Change portion" onPress={onOpen} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  grow: { flexGrow: 1 },
  top: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.6, color: colors.ink },
  text: {
    ...tight,
    marginTop: 2,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  middle: { flexGrow: 1, justifyContent: "center", paddingVertical: 14 },
  meal: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 24,
  },
  name: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.bold,
    fontSize: 25,
    lineHeight: 31,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  kcal: { ...tight, fontFamily: fonts.bold, fontSize: 25, lineHeight: 31, color: colors.tomato },
  tabs: { flexDirection: "row", gap: 6, paddingTop: 12, paddingHorizontal: 24 },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 22,
    backgroundColor: colors.creamDeep,
  },
  tabOn: { backgroundColor: colors.olive },
  tabWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  foot: { paddingTop: 14, paddingHorizontal: 24 },
});
