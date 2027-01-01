import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FOODS, type Food, type Ring, SPOTS, type Spot } from "./data";
import { colors, fonts, tight } from "./theme";

const MAP = 116;

type Props = {
  rings: Ring[];
  picked: Spot;
  onPick: (id: Spot) => void;
  onPut: (food: Food) => void;
};

/** Twelve usual times, shortest first. The small hob says which ring a tap goes to. */
export function Times({ rings, picked, onPick, onPut }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View style={styles.head}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
          Put on{"\n"}this ring
        </Text>
        <View role="radiogroup" aria-label="Ring" style={styles.map}>
          {SPOTS.map(({ id, x, y }) => {
            const on = id === picked;
            const food = rings.find((ring) => ring.id === id)?.food;
            return (
              <Pressable
                key={id}
                role="radio"
                aria-checked={on}
                aria-label={`${id.replace("-", " ")}, ${food || "empty"}`}
                onPress={() => onPick(id)}
                style={[styles.spot, { left: x < 0.5 ? 8 : MAP - 54, top: y < 0.5 ? 8 : MAP - 54 }]}
              >
                <View style={[styles.dot, food && styles.used, on && styles.on]} />
              </Pressable>
            );
          })}
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {FOODS.map((food) => (
          <Pressable
            key={food.name}
            role="button"
            aria-label={`${food.name}, ${food.minutes} minutes`}
            onPress={() => onPut(food)}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.night }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.minutes}>
              {food.minutes}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.food}>
              {food.name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    ...tight,
    flex: 1,
    letterSpacing: -1,
    fontFamily: fonts.big,
    fontSize: 34,
    lineHeight: 40,
    color: colors.white,
  },
  map: { width: MAP, height: MAP, borderRadius: 18, backgroundColor: colors.night },
  spot: {
    position: "absolute",
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 36, height: 36, borderRadius: 18, borderWidth: 5, borderColor: colors.ring },
  used: { borderColor: colors.hot },
  on: { borderColor: colors.white, backgroundColor: colors.white },
  list: { paddingBottom: 16 },
  row: { minHeight: 54, flexDirection: "row", alignItems: "center", paddingHorizontal: 20 },
  minutes: {
    ...tight,
    width: 58,
    fontFamily: fonts.big,
    fontSize: 28,
    lineHeight: 36,
    fontVariant: ["tabular-nums"],
    color: colors.white,
  },
  food: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 28,
    color: colors.white,
  },
});
