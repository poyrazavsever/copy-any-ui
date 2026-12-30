import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COURSES, DAYS, GUESTS, guestWords, HOURS, PRICE, TAKEN, type Table } from "./data";
import { MainButton, Plate } from "./parts";
import { Row } from "./row";
import { colors, fonts, tight } from "./theme";

type Props = {
  table: Table;
  booked: boolean;
  onTable: (table: Table) => void;
  onBooked: (booked: boolean) => void;
  onBack: () => void;
};

/** The booking is one sentence. The three rows under it change its words. */
export function Book({ table, booked, onTable, onBooked, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.118, height * 0.062);
  const day = DAYS.find((one) => one.id === table.day) ?? DAYS[0];

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4 }}>
        <Pressable
          role="button"
          aria-label="Back to the courses"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={25} color={colors.bone} />
        </Pressable>

        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.1}
          style={[styles.sentence, { fontSize: size, lineHeight: size * 1.14 }]}
        >
          {`${guestWords(table.guests)},\n${day.long}\nat ${table.hour}`}
        </Text>

        {booked ? (
          <View style={styles.done}>
            <Animated.Text entering={FadeIn.duration(300)} style={styles.note}>
              Your table is booked. We keep it for you for fifteen minutes.
            </Animated.Text>
            <Animated.View
              entering={SlideInDown.duration(520)}
              style={[styles.plate, { marginLeft: width * 0.06 }]}
            >
              <Plate course={COURSES[2]} size={width * 1.06} />
            </Animated.View>
          </View>
        ) : (
          <View style={styles.rows}>
            <Row
              label="Guests"
              options={GUESTS.map((guests) => ({ id: `${guests}`, name: `${guests}` }))}
              picked={`${table.guests}`}
              onPick={(guests) => onTable({ ...table, guests: Number(guests) })}
            />
            <Row
              label="Day"
              options={DAYS.map((one) => ({ id: one.id, name: one.id, over: one.short }))}
              picked={table.day}
              onPick={(id) => onTable({ ...table, day: id })}
            />
            <Row
              label="Hour"
              options={HOURS.map((hour) => ({
                id: hour,
                name: hour,
                off: TAKEN.includes(`${table.day} ${hour}`),
              }))}
              picked={table.hour}
              onPick={(hour) => onTable({ ...table, hour })}
            />
          </View>
        )}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View style={{ flex: 1 }}>
          <Text maxFontSizeMultiplier={1.2} style={styles.price}>
            {`€${PRICE * table.guests}`}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.for}>
            paid at the table
          </Text>
        </View>
        {booked ? (
          <MainButton quiet word="Change it" onPress={() => onBooked(false)} />
        ) : (
          <MainButton word="Book it" onPress={() => onBooked(true)} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.petrol },
  back: { width: 48, height: 48, justifyContent: "center", marginLeft: 24 },
  sentence: {
    ...tight,
    marginTop: 4,
    paddingHorizontal: 24,
    fontFamily: fonts.display,
    letterSpacing: -1,
    color: colors.bone,
  },
  rows: { flex: 1, justifyContent: "space-evenly", gap: 18, paddingVertical: 20 },
  done: { flex: 1, minHeight: 260, overflow: "hidden" },
  note: {
    ...tight,
    marginTop: 14,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  plate: { marginTop: 28 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 14,
    paddingHorizontal: 24,
    backgroundColor: colors.petrol,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  price: { ...tight, fontFamily: fonts.display, fontSize: 32, lineHeight: 36, color: colors.bone },
  for: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
});
