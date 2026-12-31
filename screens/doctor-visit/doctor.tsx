import { Languages, MapPin } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, type Doctor, dayOf, firstFree, type Slot } from "./data";
import { Back, Button, Window } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  doctor: Doctor;
  /** Already booked: the page then moves the visit. */
  visit?: Slot;
  first?: Slot;
  onBook: (slot: Slot) => void;
  onBack: () => void;
};

export function DoctorPage({ doctor, visit, first, onBook, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [day, setDay] = useState(first?.day ?? firstFree(doctor) ?? DAYS[0]?.id ?? "");
  const [hour, setHour] = useState(first?.hour ?? "");
  const size = Math.min(width * 0.108, 46);
  const pane = Math.min(width * 0.49, height * 0.27, 216);
  const hours = doctor.free[day] ?? [];
  const same = visit?.day === day && visit.hour === hour;
  const chosen = `${dayOf(day)?.short} ${day}, ${hour}`;

  return (
    <View style={styles.page}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content}>
        <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
          <View style={styles.title}>
            <Back onPress={onBack} />
            <View style={{ flex: 1, minHeight: 20 }} />
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.name, { fontSize: size, lineHeight: size * 1.08 }]}
            >
              {doctor.first}
              {"\n"}
              {doctor.last}
            </Text>
            <Text style={styles.field}>{doctor.field}</Text>
          </View>
          <Window doctor={doctor} width={pane} height={pane * 1.24} />
        </View>
        <View style={styles.facts}>
          <View style={styles.fact}>
            <Languages size={20} color={colors.forest} />
            <Text style={styles.factWord}>{doctor.speaks}</Text>
          </View>
          <View style={styles.fact}>
            <MapPin size={20} color={colors.forest} />
            <Text style={styles.factWord}>{doctor.street}</Text>
          </View>
        </View>

        <View role="radiogroup" aria-label="Day in May" style={styles.days}>
          {DAYS.map((one) => {
            const full = !doctor.free[one.id];
            const on = one.id === day;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-disabled={full}
                aria-label={`${one.long} ${one.id}${full ? ", full" : ""}`}
                disabled={full}
                onPress={() => {
                  setDay(one.id);
                  setHour("");
                }}
                style={[styles.day, on && styles.dayOn]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.dayWord, on && { color: colors.white }]}
                >
                  {one.short}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.dayNumber, on && { color: colors.white }, full && styles.full]}
                >
                  {one.id}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View role="radiogroup" aria-label="Hour" style={styles.hours}>
          {hours.map((one) => {
            const on = one === hour;
            return (
              <Pressable
                key={one}
                role="radio"
                aria-checked={on}
                onPress={() => setHour(one)}
                style={({ pressed }) => [
                  styles.hour,
                  on && styles.hourOn,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text maxFontSizeMultiplier={1.3} style={styles.hourWord}>
                  {one}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Button
          label={
            same
              ? "This is your time now"
              : hour
                ? `${visit ? "Move to" : "Book"} ${chosen}`
                : "Pick an hour"
          }
          off={!hour || same}
          onPress={() => onBook({ day, hour })}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 12 },
  top: { flexDirection: "row", gap: 8 },
  title: { flex: 1 },
  field: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 18,
    lineHeight: 26,
    marginBottom: 12,
    color: colors.muted,
  },
  name: { ...tight, fontFamily: fonts.medium, letterSpacing: -1.2, color: colors.forest },
  facts: {
    gap: 8,
    paddingVertical: 20,
    borderTopWidth: 1.5,
    borderTopColor: colors.forest,
  },
  fact: { flexDirection: "row", alignItems: "center", gap: 10 },
  factWord: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  days: { flexDirection: "row", marginHorizontal: -6 },
  day: {
    flex: 1,
    minHeight: 72,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    borderRadius: 12,
  },
  dayOn: { backgroundColor: colors.forest },
  dayWord: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  dayNumber: { ...tight, fontFamily: fonts.bold, fontSize: 23, color: colors.ink },
  full: { fontFamily: fonts.body, textDecorationLine: "line-through", color: colors.muted },
  hours: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 18 },
  hour: {
    flexGrow: 1,
    flexBasis: "30%",
    maxWidth: "32%",
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: 12,
  },
  hourOn: { backgroundColor: colors.apricot, borderColor: colors.apricot },
  hourWord: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  foot: { paddingHorizontal: 24, paddingTop: 12 },
});
