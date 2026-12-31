import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Booking, DAYS, MONTH, minutesOf, PEOPLE, priceOf, time } from "./data";
import { BigButton, RoundButton } from "./parts";
import { Portraits } from "./portraits";
import { colors, fonts, tight } from "./theme";

type Props = {
  booking: Booking;
  /** An appointment exists and is only being moved. */
  moving: boolean;
  onChange: (part: Partial<Booking>) => void;
  onNext: () => void;
  onBack: () => void;
};

export function PersonPage({ booking, moving, onChange, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { day, hour } = booking;
  const person = PEOPLE.find((one) => one.id === booking.person) ?? PEOPLE[0];
  if (!person) return null;
  const hours = person.free[day] ?? [];
  const size = Math.min(width * 0.13, 54);

  /** The first free day of somebody, starting from the one that is open. */
  const pick = (id: string) => {
    const free = PEOPLE.find((one) => one.id === id)?.free ?? [];
    const next = free[day]?.length ? day : free.findIndex((list) => list.length > 0);
    if (id !== booking.person) onChange({ person: id, day: next, hour: undefined });
  };

  return (
    <View style={styles.page}>
      <View style={[styles.bar, { paddingTop: insets.top + 6 }]}>
        <RoundButton icon={ArrowLeft} label="Back" onPress={onBack} />
        <Text maxFontSizeMultiplier={1.2} style={styles.sum}>
          {priceOf(booking.services)}, {time(minutesOf(booking.services))}
        </Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <Portraits
          width={width}
          height={Math.max(200, height * 0.34)}
          chosen={person.id}
          onPerson={pick}
        />
        <View aria-live="polite" style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: size, lineHeight: size * 1.12 }]}
          >
            {person.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.line}>
            {person.line}
          </Text>
        </View>

        <View role="radiogroup" aria-label="Day" style={styles.days}>
          {DAYS.map((one, i) => {
            const none = !person.free[i]?.length;
            const on = i === day;
            return (
              <Pressable
                key={one.date}
                role="radio"
                aria-checked={on}
                aria-disabled={none}
                aria-label={`${one.name} ${one.date} ${MONTH}${none ? ", nothing free" : ""}`}
                disabled={none}
                onPress={() => onChange({ day: i, hour: undefined })}
                style={({ pressed }) => [
                  styles.day,
                  on && { borderColor: colors.oxblood },
                  pressed && { opacity: 0.6 },
                ]}
              >
                <Text maxFontSizeMultiplier={1.1} style={styles.short}>
                  {one.short}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.date, on && { color: colors.oxblood }, none && styles.none]}
                >
                  {one.date}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View role="radiogroup" aria-label="Hour" style={styles.hours}>
          {hours.map((one) => (
            <Pressable
              key={one}
              role="radio"
              aria-checked={one === hour}
              onPress={() => onChange({ hour: one })}
              style={({ pressed }) => [
                styles.hour,
                one === hour && { backgroundColor: colors.oxblood },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.2}
                style={[styles.hourWord, one === hour && { color: colors.chalk }]}
              >
                {one}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <BigButton
          word={
            hour ? `${moving ? "Change to" : "Book"} ${DAYS[day]?.name} ${hour}` : "Pick an hour"
          }
          off={!hour}
          onPress={onNext}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.chalk },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 10,
    paddingRight: 22,
    paddingBottom: 6,
  },
  sum: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.oxblood },
  head: { paddingHorizontal: 22, paddingTop: 16 },
  name: { ...tight, fontFamily: fonts.display, letterSpacing: -0.8, color: colors.oxblood },
  line: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  days: { flexDirection: "row", marginTop: 18, paddingHorizontal: 22 },
  day: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingTop: 6,
    paddingBottom: 10,
    borderBottomWidth: 2,
    borderColor: colors.line,
  },
  short: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  date: { ...tight, fontFamily: fonts.display, fontSize: 28, color: colors.ink },
  none: { textDecorationLine: "line-through", color: colors.muted },
  hours: { flexDirection: "row", gap: 8, marginTop: 20, paddingHorizontal: 22 },
  hour: {
    flex: 1,
    maxWidth: 140,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.blush,
    borderRadius: 27,
  },
  hourWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.oxblood },
  foot: { flexDirection: "row", paddingTop: 12, paddingHorizontal: 22 },
});
