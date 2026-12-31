import { ArrowLeft, Check, Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { amountFor, type Dish, type Ingredient } from "./data";
import { BigButton, Plate, RoundButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const MOST = 8;

type Props = {
  dish: Dish;
  people: number;
  ticked: string[];
  onPeople: (people: number) => void;
  onTick: (name: string) => void;
  onCook: () => void;
  onBack: () => void;
};

export function Recipe({ dish, people, ticked, onPeople, onTick, onCook, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const top = Math.max(270, Math.min(height * 0.4, width * 0.86));
  const plate = top * 0.94;
  const size = Math.min(width * 0.089, 40);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
        <View style={{ height: top + insets.top, backgroundColor: dish.ground }}>
          <View style={[styles.above, { backgroundColor: dish.ground }]} />
          {/* Half of the plate lies on the page, the other half is past its edge. */}
          <View
            aria-hidden
            style={{ position: "absolute", top: insets.top - 6, left: width * 0.55 }}
          >
            <Plate dish={dish} size={plate} />
          </View>
          <View style={[styles.words, { width: width * 0.52 }]}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.name, { fontSize: size, lineHeight: size * 1.06 }]}
            >
              {dish.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.facts}>
              {`${dish.minutes} minutes,\n${dish.level}`}
            </Text>
          </View>
        </View>

        <View style={styles.people}>
          <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.count}>
            {people === 1 ? "For 1 person" : `For ${people} people`}
          </Text>
          <Step
            label="One person less"
            off={people === 1}
            onPress={() => onPeople(people - 1)}
            icon={Minus}
          />
          <Step
            label="One person more"
            off={people === MOST}
            onPress={() => onPeople(people + 1)}
            icon={Plus}
          />
        </View>

        {dish.ingredients.map((one) => (
          <Row
            key={one.name}
            ingredient={one}
            people={people}
            on={ticked.includes(one.name)}
            onPress={() => onTick(one.name)}
          />
        ))}
      </ScrollView>

      <View style={[styles.back, { top: insets.top + 8 }]}>
        <RoundButton icon={ArrowLeft} label="Back to all dishes" onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <BigButton word="Start cooking" color={colors.tomato} onPress={onCook} />
      </View>
    </View>
  );
}

type StepProps = { label: string; off: boolean; onPress: () => void; icon: typeof Plus };

function Step({ label, off, onPress, icon: Icon }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, off && { opacity: 0.35 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={22} strokeWidth={2.6} color={colors.olive} />
    </Pressable>
  );
}

type RowProps = { ingredient: Ingredient; people: number; on: boolean; onPress: () => void };

function Row({ ingredient, people, on, onPress }: RowProps) {
  const amount = amountFor(ingredient, people);
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`${ingredient.name}, ${amount}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
    >
      <View style={[styles.box, on && styles.boxOn]}>
        {on && <Check size={17} strokeWidth={3.4} color={colors.onDark} />}
      </View>
      <Text maxFontSizeMultiplier={1.4} style={[styles.item, on && styles.done]}>
        {ingredient.name}
      </Text>
      <Text maxFontSizeMultiplier={1.4} style={[styles.amount, on && { color: colors.muted }]}>
        {amount}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
  // Pulling the page down shows more of the ground, not the cream.
  above: { position: "absolute", top: -600, right: 0, left: 0, height: 600 },
  words: { position: "absolute", bottom: 24, left: 22 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -0.3, color: colors.olive },
  facts: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.olive,
  },
  people: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 18,
    marginBottom: 10,
    paddingHorizontal: 22,
  },
  count: { ...tight, flex: 1, fontFamily: fonts.display, fontSize: 27, color: colors.olive },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.butter,
    borderRadius: 18,
  },
  row: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 22,
    paddingVertical: 8,
  },
  box: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2.5,
    borderColor: colors.faint,
    borderRadius: 10,
  },
  boxOn: { borderColor: colors.olive, backgroundColor: colors.olive },
  item: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.olive },
  done: { color: colors.muted, textDecorationLine: "line-through" },
  amount: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.olive,
  },
  back: { position: "absolute", left: 16 },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 16 },
});
