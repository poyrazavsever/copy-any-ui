import { Check, Plus } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ageOn, type Item, plural, readDate, SAMPLE, VISITS, type Visit } from "./data";
import { Title } from "./parts";
import { colors, fonts, tight } from "./theme";

const DUE: Visit = {
  date: SAMPLE.due,
  title: "Due date",
  note: "A guess, not a promise",
};

type Props = { bag: Item[]; onBag: (bag: Item[]) => void };

/** What is in the diary until the due date, and what is in the bag. */
export function PlanPage({ bag, onBag }: Props) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const packed = bag.filter((item) => item.packed).length;
  const fresh = name.trim();
  const known = bag.some((item) => item.name.toLowerCase() === fresh.toLowerCase());

  const add = () => {
    if (!fresh || known) return;
    onBag([...bag, { name: fresh, packed: false }]);
    setName("");
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.page}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.inside, { paddingTop: insets.top + 16 }]}
      >
        <Title text="The weeks left" />
        <View style={styles.visits}>
          {[...VISITS, DUE].map((visit) => (
            <VisitRow key={visit.date} visit={visit} />
          ))}
        </View>

        <View style={styles.bagTop}>
          <Title text="The bag" />
          <Text aria-live="polite" style={styles.count}>
            {packed === bag.length ? "All packed" : `${packed} of ${bag.length} packed`}
          </Text>
        </View>
        {bag.map((item) => (
          <Pressable
            key={item.name}
            role="checkbox"
            aria-checked={item.packed}
            aria-label={item.name}
            onPress={() =>
              onBag(bag.map((one) => (one === item ? { ...one, packed: !one.packed } : one)))
            }
            style={({ pressed }) => [styles.item, pressed && { opacity: 0.6 }]}
          >
            <View style={[styles.box, item.packed && styles.boxOn]}>
              {item.packed && <Check size={18} strokeWidth={2.6} color={colors.plum} />}
            </View>
            <Text style={[styles.itemName, item.packed && styles.itemDone]}>{item.name}</Text>
          </Pressable>
        ))}
        <View style={styles.add}>
          <TextInput
            value={name}
            onChangeText={setName}
            onSubmitEditing={add}
            placeholder="Something else"
            placeholderTextColor={colors.muted}
            aria-label="Something else for the bag"
            returnKeyType="done"
            maxLength={40}
            style={styles.input}
          />
          <Pressable
            role="button"
            aria-label="Add to the bag"
            aria-disabled={!fresh || known}
            disabled={!fresh || known}
            onPress={add}
            style={({ pressed }) => [
              styles.plus,
              fresh !== "" && !known && styles.plusOn,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Plus size={24} strokeWidth={2} color={colors.plum} />
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function VisitRow({ visit }: { visit: Visit }) {
  const day = readDate(visit.date);
  const { weeks, over } = ageOn(visit.date);
  const when = `${weeks} weeks${over ? `, ${plural(over, "day")}` : ""}`;
  return (
    <View style={styles.visit}>
      <View style={styles.date}>
        <Text maxFontSizeMultiplier={1.15} style={styles.day}>
          {day.day}
        </Text>
        <Text maxFontSizeMultiplier={1.15} style={styles.month}>
          {day.month.slice(0, 3)}
        </Text>
      </View>
      <View style={styles.words}>
        <Text style={styles.name}>{visit.title}</Text>
        <Text style={styles.note}>
          {day.weekday.slice(0, 3)}
          {visit.time ? ` ${visit.time}` : ""}, {when}
        </Text>
        <Text style={styles.note}>{visit.note}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  inside: { paddingHorizontal: 24, paddingBottom: 28 },
  visits: { marginTop: 14 },
  visit: { flexDirection: "row", gap: 16, paddingVertical: 11 },
  date: { width: 62 },
  day: {
    ...tight,
    fontFamily: fonts.number,
    fontSize: 44,
    lineHeight: 46,
    letterSpacing: -1,
    color: colors.plum,
  },
  month: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.plum },
  words: { flex: 1, gap: 1, paddingTop: 4 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.plum },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  bagTop: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 28,
    marginBottom: 8,
  },
  count: { ...tight, fontFamily: fonts.bold, fontSize: 15, lineHeight: 20, color: colors.plum },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 52,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  box: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.plumSoft,
    borderRadius: 8,
  },
  boxOn: { borderColor: colors.green, backgroundColor: colors.green },
  itemName: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.plum,
  },
  itemDone: { color: colors.muted },
  add: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  input: {
    ...tight,
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.peachPale,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.plum,
  },
  plus: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: colors.peachPale,
  },
  plusOn: { backgroundColor: colors.green },
});
