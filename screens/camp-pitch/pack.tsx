import { CloudRain } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SITE } from "./data";
import { ItemRow } from "./item-row";
import { ITEMS } from "./items";
import { Back, Toggle } from "./parts";
import { colors, fonts, tight } from "./theme";

export type Packing = {
  people: 2 | 4;
  rain: boolean;
  packed: string[];
  /** What the hut keeps ready for you. */
  lent: string[];
};

type Props = {
  packing: Packing;
  /** The pitch you booked, if you did. */
  booked: number | null;
  onChange: (packing: Packing) => void;
  onBack: () => void;
};

const flip = (list: string[], name: string) =>
  list.includes(name) ? list.filter((one) => one !== name) : [...list, name];

export function Pack({ packing, booked, onChange, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { people, rain, packed, lent } = packing;
  const items = ITEMS.filter((item) => rain || !item.rain);
  const hut = items.filter((item) => lent.includes(item.name));
  const left = items.filter(
    (item) => !packed.includes(item.name) && !lent.includes(item.name),
  ).length;
  const title = Math.min(width * 0.135, 56);

  return (
    <View style={styles.page}>
      <View style={[styles.head, { paddingTop: insets.top + 8 }]}>
        <View style={styles.bar}>
          <Back onPress={onBack} />
          <Text maxFontSizeMultiplier={1.15} style={styles.trip}>
            {booked ? `Pitch ${booked} is yours, ${SITE.arrive}` : `${SITE.name}, ${SITE.arrive}`}
          </Text>
        </View>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.05}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
        >
          {left > 0 ? `${left} to pack` : "All packed"}
        </Text>
        <View style={styles.choices}>
          <View role="radiogroup" aria-label="People" style={styles.people}>
            {([2, 4] as const).map((many) => (
              <Pressable
                key={many}
                role="radio"
                aria-checked={many === people}
                onPress={() => onChange({ ...packing, people: many })}
                style={[styles.many, many === people && { backgroundColor: colors.orange }]}
              >
                <Text maxFontSizeMultiplier={1.15} style={styles.manyWord}>
                  For {many}
                </Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.rain}>
            <Toggle
              word="Rain"
              icon={CloudRain}
              on={rain}
              onPress={() => onChange({ ...packing, rain: !rain })}
            />
          </View>
        </View>
      </View>
      <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 12 }}>
        {items.map((item) => (
          <ItemRow
            key={item.name}
            item={item}
            many={people === 2 ? item.two : item.four}
            packed={packed.includes(item.name)}
            lent={lent.includes(item.name)}
            onPack={() => onChange({ ...packing, packed: flip(packed, item.name) })}
            onLend={() =>
              onChange({
                ...packing,
                lent: flip(lent, item.name),
                // What you borrow stays at home.
                packed: packed.filter((one) => one !== item.name),
              })
            }
          />
        ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.hut}>
          {hut.length > 0
            ? `From the hut, free: ${hut.map((item) => item.name.toLowerCase()).join(", ")}`
            : "The hut lends a mallet, a stove and more for free."}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  head: { paddingHorizontal: 20, paddingBottom: 16, backgroundColor: colors.grass },
  bar: { flexDirection: "row", alignItems: "center", gap: 12 },
  trip: { ...tight, flex: 1, fontFamily: fonts.strong, fontSize: 17, color: colors.pine },
  title: {
    ...tight,
    marginTop: 12,
    fontFamily: fonts.strong,
    letterSpacing: -1.8,
    color: colors.pine,
  },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  people: {
    flexGrow: 2,
    flexDirection: "row",
    overflow: "hidden",
    backgroundColor: colors.paper,
    borderRadius: 6,
  },
  many: {
    flexGrow: 1,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
  },
  manyWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.pine },
  rain: { flexGrow: 1 },
  list: { flex: 1 },
  foot: { paddingTop: 16, paddingHorizontal: 20, backgroundColor: colors.pine },
  hut: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.paper },
});
