import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DOCTORS, dayOf, doctorOf, firstFree, MONTH, nextVisit, type Slot, shortDay } from "./data";
import { Button, Window } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { visits: Record<string, Slot>; onOpen: (id: string) => void };

export function Home({ visits, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.118, height * 0.062, 50);
  const doctor = doctorOf(nextVisit(visits) ?? "");
  const visit = doctor && visits[doctor.id];
  const photo = Math.min(width * 0.56, height * 0.29, 250);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
    >
      {/* Keeps the ground apricot when the page is pulled down. */}
      <View style={styles.above} />
      <View style={[styles.next, { paddingTop: insets.top + (height < 640 ? 16 : 28) }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.when, { fontSize: size, lineHeight: size * 1.12 }]}
        >
          {visit
            ? `${dayOf(visit.day)?.long}\n${visit.day} ${MONTH}, ${visit.hour}`
            : "No visit\nplanned"}
        </Text>
        {doctor ? (
          <View style={styles.who}>
            <View style={styles.words}>
              <Text style={styles.nextName}>
                Dr. {doctor.first}
                {"\n"}
                {doctor.last}
              </Text>
              <Text style={styles.nextField}>{doctor.field}</Text>
              <View style={styles.see}>
                <Button label="Your visit" onPress={() => onOpen(doctor.id)} />
              </View>
            </View>
            <View style={[styles.photo, { width: photo, height: photo * 0.94 }]}>
              <Image
                source={doctor.photo}
                alt=""
                contentFit="cover"
                contentPosition="top left"
                style={{ width: photo * 1.06, height: photo * 0.96, marginLeft: photo * -0.06 }}
              />
            </View>
          </View>
        ) : (
          <Text style={[styles.nextField, styles.none]}>Pick someone below to book one.</Text>
        )}
      </View>

      <View style={styles.list}>
        <Text role="heading" style={styles.heading}>
          Who do you need?
        </Text>
        {DOCTORS.map((one, index) => {
          const booked = visits[one.id];
          const free = firstFree(one);
          const note = booked ? shortDay(booked.day) : free ? `Free ${shortDay(free)}` : "Full";
          return (
            <Pressable
              key={one.id}
              role="button"
              aria-label={`${one.field}, Dr. ${one.first} ${one.last}. ${booked ? "Booked" : ""} ${note}`}
              onPress={() => onOpen(one.id)}
              style={({ pressed }) => [
                styles.row,
                index > 0 && styles.divided,
                pressed && { opacity: 0.6 },
              ]}
            >
              <Window doctor={one} width={54} height={62} ground={colors.apricotSoft} />
              <View style={styles.words}>
                <Text style={styles.field}>{one.field}</Text>
                <Text style={styles.name}>
                  Dr. {one.first} {one.last}
                </Text>
              </View>
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.free, booked && { fontFamily: fonts.bold, color: colors.forest }]}
              >
                {booked ? `Booked\n${note}` : note.replace("Free ", "Free\n")}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  above: {
    position: "absolute",
    top: -600,
    left: 0,
    right: 0,
    height: 601,
    backgroundColor: colors.apricot,
  },
  next: { paddingHorizontal: 24, overflow: "hidden", backgroundColor: colors.apricot },
  when: { ...tight, fontFamily: fonts.medium, letterSpacing: -1.4, color: colors.forest },
  who: { flexDirection: "row", alignItems: "flex-end", marginTop: 12 },
  words: { flex: 1 },
  nextName: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 25,
    color: colors.forest,
  },
  nextField: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.ink },
  none: { marginTop: 12, marginBottom: 32 },
  photo: { overflow: "hidden", marginRight: -24 },
  see: { marginTop: 18, marginBottom: 24 },
  list: { paddingHorizontal: 24, paddingTop: 28 },
  heading: { ...tight, marginBottom: 8, fontFamily: fonts.bold, fontSize: 23, color: colors.ink },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 86, paddingVertical: 12 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  field: { ...tight, fontFamily: fonts.bold, fontSize: 19, lineHeight: 25, color: colors.ink },
  name: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  free: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "right",
    color: colors.muted,
  },
});
