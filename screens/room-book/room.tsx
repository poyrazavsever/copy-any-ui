import { Image } from "expo-image";
import { Armchair, Monitor, Sun } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { at, type Booking, clock, fits, type Room, span, starts } from "./data";
import { DayLine } from "./line";
import { Back, Button } from "./parts";
import { Furniture } from "./plan";
import { colors, fonts, tight } from "./theme";

type Props = {
  room: Room;
  bookings: Booking[];
  /** The time picked on the floor. */
  minute: number;
  onTake: (start: number, end: number) => void;
  onBack: () => void;
};

const LENGTHS = [
  { long: 30, word: "30 minutes" },
  { long: 60, word: "One hour" },
];

export function RoomPage({ room, bookings, minute, onTake, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const can = (wanted: number) => starts(bookings, room.id, wanted);
  /** The picked time if it is free, else the next one that is. */
  const from = (wanted: number, minutes: number) => {
    const all = can(wanted);
    return all.find((one) => one >= minutes) ?? all[all.length - 1];
  };
  const [long, setLong] = useState(fits(bookings, room.id, minute, 60) ? 60 : 30);
  const [start, setStart] = useState(() => from(long, minute));
  const taken = at(bookings, room.id, minute);
  const high = Math.max(190, height * 0.37);
  const plan = Math.min((high - insets.top) / room.at[3], (width * 0.8) / room.at[2]) * 0.94;
  const facts = [
    { Icon: Armchair, word: `${room.seats.length} seats` },
    { Icon: Monitor, word: room.screen },
    { Icon: Sun, word: room.light },
  ];

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 18 }}>
        {room.picture ? (
          <Image source={room.picture} alt="" contentFit="cover" style={{ height: high }} />
        ) : (
          <View style={[styles.drawn, { height: high, paddingTop: insets.top }]}>
            <View style={{ width: room.at[2] * plan, height: room.at[3] * plan }}>
              <Furniture room={room} scale={plan} />
            </View>
          </View>
        )}
        <View style={styles.side}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.name}>
            {room.name}
          </Text>
          <View style={styles.facts}>
            {facts.map(({ Icon, word }) => (
              <View key={word} style={styles.fact}>
                <Icon size={18} strokeWidth={2.1} color={colors.forest} />
                <Text maxFontSizeMultiplier={1.1} style={styles.word}>
                  {word}
                </Text>
              </View>
            ))}
          </View>
          <DayLine
            bookings={bookings.filter((one) => one.room === room.id)}
            start={start}
            long={long}
            open={can(long)}
            onStart={setStart}
          />
          <View role="radiogroup" aria-label="How long" style={styles.lengths}>
            {LENGTHS.map((one) => (
              <Pressable
                key={one.long}
                role="radio"
                aria-checked={one.long === long}
                onPress={() => {
                  setLong(one.long);
                  setStart(from(one.long, start ?? minute));
                }}
                style={[styles.length, one.long === long && styles.on]}
              >
                <Text maxFontSizeMultiplier={1.1} style={styles.lengthWord}>
                  {one.word}
                </Text>
              </Pressable>
            ))}
          </View>
          {taken && (
            <Text maxFontSizeMultiplier={1.2} style={styles.word}>
              {`${taken.mine ? "Yours" : "Busy"} at ${clock(minute)}, so this is the next free time.`}
            </Text>
          )}
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 6 }]}>
        <Back onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          off={start === undefined}
          word={
            start === undefined
              ? "Nothing free today"
              : `Take it ${span({ start, end: start + long })}`
          }
          onPress={() => start !== undefined && onTake(start, start + long)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.fog },
  drawn: { alignItems: "center", justifyContent: "center", backgroundColor: colors.apricot },
  back: { position: "absolute", left: 20 },
  side: { gap: 16, paddingTop: 20, paddingHorizontal: 20 },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: colors.forest,
  },
  facts: { flexDirection: "row", flexWrap: "wrap", columnGap: 18, rowGap: 6, marginTop: -6 },
  fact: { flexDirection: "row", alignItems: "center", gap: 6 },
  word: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.forest },
  lengths: { flexDirection: "row", gap: 8 },
  length: {
    flex: 1,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderWidth: 2.5,
    borderColor: colors.white,
    borderRadius: 16,
  },
  on: { borderColor: colors.forest },
  lengthWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.forest },
  foot: { flexDirection: "row", paddingTop: 8, paddingHorizontal: 20 },
});
