import { Check, Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Measures, metres, type Need, type Paint, shopping, tinWords } from "./data";
import { Back, Button } from "./parts";
import { Shelf } from "./shelf";
import { colors, fonts, tight } from "./theme";

type Props = {
  wall: Paint;
  wood: Paint;
  ceiling: Paint;
  measures: Measures;
  onMeasures: (next: Measures) => void;
  onBack: () => void;
};

/** What can be changed, in which steps and how far. Lengths are centimetres. */
const ROWS: { key: keyof Measures; name: string; step: number; min: number; max: number }[] = [
  { key: "long", name: "Long walls", step: 10, min: 150, max: 900 },
  { key: "short", name: "Short walls", step: 10, min: 150, max: 900 },
  { key: "height", name: "Height", step: 10, min: 200, max: 400 },
  { key: "doors", name: "Doors", step: 1, min: 0, max: 4 },
  { key: "windows", name: "Windows", step: 1, min: 0, max: 5 },
];

/** Measures in, tins out. Then the same page becomes the list for the shop. */
export function Tins({ wall, wood, ceiling, measures, onMeasures, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const [list, setList] = useState(false);
  const [got, setGot] = useState<string[]>([]);
  const buy = shopping(measures);
  const items: { part: string; one: Paint; need: Need }[] = [
    { part: "walls", one: wall, need: buy.walls },
    { part: "woodwork", one: wood, need: buy.wood },
    { part: "ceiling", one: ceiling, need: buy.ceiling },
  ];

  return (
    <View style={[styles.page, { paddingTop: insets.top + 4 }]}>
      <View style={styles.bar}>
        <Back color={colors.ink} onPress={list ? () => setList(false) : onBack} />
        <Text maxFontSizeMultiplier={1.2} style={styles.barWord}>
          {list ? "For the shop" : wall.name}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.sum} aria-live="polite">
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.litres}>
            {`${buy.walls.litres} litres`}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.area}>
            {`${buy.walls.area} m² of wall, two coats`}
          </Text>
        </View>
        <Shelf need={buy.walls} hex={wall.hex} />
        {!list &&
          ROWS.map(({ key, name, step, min, max }) => {
            const value = measures[key];
            const words = step > 1 ? metres(value) : `${value}`;
            return (
              <View key={key} style={styles.row}>
                <Text maxFontSizeMultiplier={1.3} style={styles.rowName}>
                  {name}
                </Text>
                <Step
                  label={`${name}, less`}
                  off={value - step < min}
                  onPress={() => onMeasures({ ...measures, [key]: value - step })}
                />
                <Text maxFontSizeMultiplier={1.2} style={styles.value}>
                  {words}
                </Text>
                <Step
                  more
                  label={`${name}, more`}
                  off={value + step > max}
                  onPress={() => onMeasures({ ...measures, [key]: value + step })}
                />
              </View>
            );
          })}
        {list &&
          items.map(({ part, one, need }) => {
            const has = got.includes(part);
            return (
              <Pressable
                key={part}
                role="checkbox"
                aria-checked={has}
                aria-label={`${one.name} for the ${part}, ${tinWords(need)}`}
                onPress={() => setGot(has ? got.filter((it) => it !== part) : [...got, part])}
                style={({ pressed }) => [styles.item, pressed && { opacity: 0.6 }]}
              >
                <View style={[styles.swatch, { backgroundColor: one.hex }]} />
                <View style={{ flex: 1 }}>
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.itemName, has && { textDecorationLine: "line-through" }]}
                  >
                    {tinWords(need)}
                  </Text>
                  <Text maxFontSizeMultiplier={1.2} style={styles.itemPart}>
                    {`${one.name}, ${part}`}
                  </Text>
                </View>
                <View style={[styles.tick, has && { backgroundColor: colors.ink }]}>
                  {has && <Check size={20} strokeWidth={2.6} color={colors.white} />}
                </View>
              </Pressable>
            );
          })}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button
          quiet={list}
          word={list ? "Change the measures" : "Make the shopping list"}
          onPress={() => setList(!list)}
        />
      </View>
    </View>
  );
}

type StepProps = { more?: boolean; label: string; off: boolean; onPress: () => void };

function Step({ more, label, off, onPress }: StepProps) {
  const Icon = more ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (pressed || off) && { opacity: 0.45 }]}
    >
      <Icon size={20} strokeWidth={2} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.floor },
  bar: { flexDirection: "row", alignItems: "center", paddingHorizontal: 20 },
  barWord: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  scroll: { flexGrow: 1, paddingBottom: 12 },
  sum: { paddingHorizontal: 20 },
  litres: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 54,
    lineHeight: 62,
    letterSpacing: -1.8,
    color: colors.ink,
  },
  area: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  row: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: colors.sunk,
  },
  rowName: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.ink },
  value: {
    ...tight,
    minWidth: 68,
    textAlign: "center",
    fontFamily: fonts.medium,
    fontSize: 19,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  step: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sunk,
  },
  item: {
    minHeight: 84,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: colors.sunk,
  },
  swatch: { width: 52, height: 52, borderWidth: 1, borderColor: "#00000018" },
  itemName: { ...tight, fontFamily: fonts.medium, fontSize: 20, lineHeight: 26, color: colors.ink },
  itemPart: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.muted },
  tick: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
  },
  foot: { flexDirection: "row", paddingTop: 12, paddingHorizontal: 20 },
});
