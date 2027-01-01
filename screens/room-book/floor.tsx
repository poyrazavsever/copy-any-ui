import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { at, type Booking, clock, FLOOR, ROOMS, type RoomId } from "./data";
import { Plan } from "./plan";
import { Slide } from "./slide";
import { colors, fonts, tight } from "./theme";

type Props = {
  bookings: Booking[];
  minute: number;
  onMinute: (minute: number) => void;
  onRoom: (room: RoomId) => void;
  onMine: () => void;
};

/** Slide through the day and watch the rooms light up. */
export function Floor({ bookings, minute, onMinute, onRoom, onMine }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const free = ROOMS.filter((room) => !at(bookings, room.id, minute)).length;
  const foot = Math.max(insets.bottom, 12);
  const big = Math.min(72, height * 0.085, width * 0.19);
  const room = height - insets.top - foot - big - 184;
  const scale = Math.max(0.76, Math.min((width - 50) / FLOOR.width, room / FLOOR.height, 1.25));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 10 }}>
        <View style={styles.head}>
          <View style={{ flex: 1 }}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1}
              style={[styles.time, { fontSize: big, lineHeight: big * 1.12 }]}
            >
              {clock(minute)}
            </Text>
            <Text aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.free}>
              {free === 0
                ? "No room is free"
                : free === 1
                  ? "1 room is free"
                  : `${free} rooms are free`}
            </Text>
          </View>
          <Pressable
            role="button"
            onPress={onMine}
            style={({ pressed }) => [styles.mine, pressed && { opacity: 0.7 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.mineWord}>
              My rooms
            </Text>
          </Pressable>
        </View>
        <View style={styles.plan}>
          <Plan bookings={bookings} minute={minute} scale={scale} onRoom={onRoom} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: foot }]}>
        <Slide minute={minute} onMinute={onMinute} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.fog },
  head: { flexDirection: "row", paddingHorizontal: 20 },
  time: {
    ...tight,
    fontFamily: fonts.strong,
    letterSpacing: -3,
    color: colors.forest,
  },
  free: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.forest },
  mine: {
    height: 48,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.forest,
    borderRadius: 16,
  },
  mineWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.white },
  plan: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 18 },
  foot: { paddingTop: 4, paddingHorizontal: 20 },
});
