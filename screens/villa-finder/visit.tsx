import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DAYS, HOURS, type House, SUNSET, type Visit } from "./data";
import { Button, Round } from "./parts";
import { colors, EDGE, fonts, RADIUS, tight } from "./theme";

type Props = {
  house: House;
  visit: Visit;
  booked: boolean;
  onVisit: (visit: Visit) => void;
  onBooked: (booked: boolean) => void;
  onBack: () => void;
};

export function VisitPage({ house, visit, booked, onVisit, onBooked, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const day = DAYS.find((option) => option.id === visit.day) ?? DAYS[0];
  const title = Math.min(width * 0.105, 44);

  const pickDay = (next: (typeof DAYS)[number]) => {
    // Keep the hour when it is free that day, else take the first free one.
    const hour = next.taken.includes(visit.hour)
      ? (HOURS.find((option) => !next.taken.includes(option)) ?? HOURS[0])
      : visit.hour;
    onVisit({ day: next.id, hour });
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={{ height: height * 0.3 }}>
          <Image
            alt=""
            source={house.photo}
            contentPosition={{ left: `${house.focus * 100}%`, top: "62%" }}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient colors={[colors.clear, colors.night]} style={styles.fade} />
        </View>

        <View style={styles.words}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.12 }]}
          >
            {booked ? "See you on\n" : `${house.name}\n`}
            <Text style={{ color: colors.clay }}>
              {day.name} at {visit.hour}
            </Text>
          </Text>

          <View role="radiogroup" aria-label="Day in March" style={styles.days}>
            {DAYS.map((option) => {
              const on = option.id === day.id;
              return (
                <Pressable
                  key={option.id}
                  role="radio"
                  aria-checked={on}
                  aria-label={`${option.name} ${option.id} March`}
                  onPress={() => pickDay(option)}
                  style={({ pressed }) => [styles.day, on && styles.on, pressed && styles.pressed]}
                >
                  <Text maxFontSizeMultiplier={1.1} style={[styles.short, on && styles.onWord]}>
                    {option.short}
                  </Text>
                  <Text maxFontSizeMultiplier={1.1} style={[styles.number, on && styles.onWord]}>
                    {option.id}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View role="radiogroup" aria-label="Hour" style={styles.hours}>
            {HOURS.map((hour) => {
              const on = hour === visit.hour;
              const taken = day.taken.includes(hour);
              return (
                <Pressable
                  key={hour}
                  role="radio"
                  aria-checked={on}
                  aria-disabled={taken}
                  aria-label={taken ? `${hour}, taken` : hour}
                  disabled={taken}
                  onPress={() => onVisit({ ...visit, hour })}
                  style={({ pressed }) => [styles.hour, on && styles.on, pressed && styles.pressed]}
                >
                  <Text
                    maxFontSizeMultiplier={1.2}
                    style={[styles.hourWord, taken && styles.taken, on && styles.onWord]}
                  >
                    {hour}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.note}>
            {visit.hour < SUNSET
              ? `Sunset is at ${SUNSET}. You'll see it by day, then lit up.`
              : `Sunset is at ${SUNSET}. The house will be lit when you arrive.`}
          </Text>
        </View>
      </ScrollView>

      <View style={[styles.back, { top: insets.top + 8 }]}>
        <Round label={`Back to ${house.name}`} icon={ArrowLeft} onPress={onBack} />
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          quiet={booked}
          label={booked ? "Change the visit" : "Book this visit"}
          onPress={() => onBooked(!booked)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  pressed: { opacity: 0.7 },
  fade: { position: "absolute", right: 0, bottom: -1, left: 0, height: "50%" },
  back: { position: "absolute", left: EDGE - 4 },
  words: { gap: 22, paddingHorizontal: EDGE },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1, color: colors.words },
  days: { flexDirection: "row", gap: 8 },
  day: {
    flex: 1,
    alignItems: "center",
    gap: 2,
    paddingVertical: 12,
    backgroundColor: colors.raised,
    borderRadius: RADIUS,
  },
  on: { backgroundColor: colors.words },
  onWord: { color: colors.night },
  short: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.words },
  hours: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  hour: {
    flexGrow: 1,
    flexBasis: "30%",
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: RADIUS,
  },
  hourWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.words },
  taken: { fontFamily: fonts.body, color: colors.muted, textDecorationLine: "line-through" },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  foot: { paddingTop: 10, paddingHorizontal: EDGE },
});
