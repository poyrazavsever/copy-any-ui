import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Booking, DAYS, HOURS, minutesOf, priceOf, roomsOf, time } from "./data";
import { BigButton, Foot, SquareButton, Sum } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  booking: Booking;
  onChange: (part: Partial<Booking>) => void;
  onNext: () => void;
  onBack: () => void;
};

export function Time({ booking, onChange, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { day, hour, repeat } = booking;
  const rooms = roomsOf(booking.rooms);
  const today = DAYS[day];
  const size = Math.min(width * 0.094, 40);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Image
          source={require("./pictures/room.webp")}
          alt=""
          contentFit="cover"
          style={{ width, height: insets.top + Math.max(96, height * 0.17) }}
        />
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          When should we come?
        </Text>

        <View role="radiogroup" aria-label="Day" style={styles.days}>
          {DAYS.map((one, i) => (
            <Pressable
              key={one.date}
              role="radio"
              aria-checked={i === day}
              aria-label={`${one.name} ${one.date} April`}
              onPress={() =>
                // An hour that is taken on the new day has to be picked again.
                onChange({ day: i, hour: hour && one.taken.includes(hour) ? undefined : hour })
              }
              style={({ pressed }) => [
                styles.day,
                i === day && styles.on,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text maxFontSizeMultiplier={1.1} style={styles.short}>
                {one.short}
              </Text>
              <Text maxFontSizeMultiplier={1.1} style={styles.date}>
                {one.date}
              </Text>
            </Pressable>
          ))}
        </View>

        <View role="radiogroup" aria-label="Hour" style={styles.hours}>
          {HOURS.map((one) => {
            const taken = today?.taken.includes(one) ?? false;
            return (
              <Pressable
                key={one}
                role="radio"
                aria-checked={one === hour}
                aria-disabled={taken}
                aria-label={taken ? `${one}, taken` : one}
                disabled={taken}
                onPress={() => onChange({ hour: one })}
                style={({ pressed }) => [
                  styles.hour,
                  taken && styles.taken,
                  one === hour && styles.on,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.hourWord, taken && styles.takenWord]}
                >
                  {one}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View role="radiogroup" aria-label="How often" style={styles.often}>
          <Often word="Only this time" on={!repeat} onPress={() => onChange({ repeat: false })} />
          <Often word="Every two weeks" on={repeat} onPress={() => onChange({ repeat: true })} />
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 8 }]}>
        <SquareButton icon={ArrowLeft} label="Back to the rooms" onPress={onBack} />
      </View>
      <Foot>
        <Sum price={priceOf(rooms)} time={repeat ? "every two weeks" : time(minutesOf(rooms))} />
        <BigButton
          word={hour && today ? `Book ${today.short} ${hour}` : "Pick an hour"}
          off={!hour}
          onPress={onNext}
        />
      </Foot>
    </View>
  );
}

function Often({ word, on, onPress }: { word: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={styles.rowWord}>
        {word}
      </Text>
      <View style={[styles.circle, on && styles.circleOn]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingBottom: 8 },
  back: { position: "absolute", left: 20 },
  title: {
    ...tight,
    marginTop: 22,
    marginHorizontal: 20,
    fontFamily: fonts.bold,
    letterSpacing: -1,
    color: colors.ink,
  },
  days: { flexDirection: "row", gap: 4, marginTop: 20, paddingHorizontal: 14 },
  day: { flex: 1, alignItems: "center", gap: 2, paddingVertical: 12, borderRadius: 14 },
  on: { backgroundColor: colors.pool },
  short: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.ink },
  date: { ...tight, fontFamily: fonts.bold, fontSize: 23, color: colors.ink },
  hours: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 20,
  },
  hour: {
    flexGrow: 1,
    flexBasis: "45%",
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mist,
    borderRadius: 14,
  },
  hourWord: { ...tight, fontFamily: fonts.medium, fontSize: 20, color: colors.ink },
  taken: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.line },
  takenWord: { color: colors.muted, textDecorationLine: "line-through" },
  often: { flexGrow: 1, justifyContent: "center", marginTop: 12, paddingHorizontal: 20 },
  row: { minHeight: 52, flexDirection: "row", alignItems: "center" },
  rowWord: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  circle: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderColor: colors.muted,
    borderRadius: 13,
  },
  circleOn: { borderWidth: 8, borderColor: colors.ink },
});
