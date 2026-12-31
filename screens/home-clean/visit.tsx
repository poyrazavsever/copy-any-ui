import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useReducedMotion, ZoomIn } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Booking, CLEANER, DAYS, minutesOf, priceOf, type Room, roomsOf, time } from "./data";
import { BigButton, Foot, Sum } from "./parts";
import { colors, fonts, tight } from "./theme";

/** Seconds between two steps of the sample visit. Your server says when a room is done. */
const STEP = 3;

type Props = {
  booking: Booking;
  /** Rooms that are done; undefined while the cleaner is still on the way. */
  done?: number;
  onDone: (done: number) => void;
  onMove: () => void;
  onCancel: () => void;
  onAgain: () => void;
};

export function Visit({ booking, done, onDone, onMove, onCancel, onAgain }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const rooms = roomsOf(booking.rooms);
  const day = DAYS[booking.day];
  const coming = done === undefined;
  const ready = done === rooms.length;
  const size = Math.min(width * 0.094, 40);
  const face = Math.min(width * 0.82, height * 0.36, 360);

  useEffect(() => {
    if (ready) return;
    const next = setTimeout(() => onDone(done === undefined ? 0 : done + 1), STEP * 1000);
    return () => clearTimeout(next);
  }, [done, ready, onDone]);

  const title = coming
    ? `${CLEANER.name} is on the way`
    : ready
      ? "Your home is clean"
      : `${CLEANER.name} is cleaning`;
  const line = coming
    ? `${day?.name} at ${booking.hour}, ${booking.repeat ? "then every two weeks" : time(minutesOf(rooms))}`
    : ready
      ? booking.repeat
        ? `See you in two weeks, ${day?.name} at ${booking.hour}`
        : `${CLEANER.name} has left and pulled the door shut`
      : `${time(minutesOf(rooms.slice(done)))} to go`;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.top, { paddingTop: insets.top + 10 }]}>
          <View style={styles.above} />
          <Image
            source={CLEANER.picture}
            alt={CLEANER.name}
            contentFit="contain"
            contentPosition="bottom"
            style={{ width: face, height: (face * 387) / 394 }}
          />
        </View>
        <View aria-live="polite">
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {title}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.line}>
            {line}
          </Text>
        </View>
        <View style={styles.rooms}>
          {rooms.map((room, i) => (
            <RoomRow key={room.id} room={room} state={mark(i, done)} />
          ))}
        </View>
      </ScrollView>
      <Foot>
        {coming ? (
          <>
            <BigButton word="Cancel" quiet onPress={onCancel} />
            <BigButton word="Change time" onPress={onMove} />
          </>
        ) : (
          <>
            <Sum price={priceOf(rooms)} time={ready ? "paid by card" : "when it is done"} />
            {ready && <BigButton word="Book again" onPress={onAgain} />}
          </>
        )}
      </Foot>
    </View>
  );
}

type State = "waiting" | "now" | "done";
const mark = (place: number, done?: number): State =>
  done === undefined || place > done ? "waiting" : place === done ? "now" : "done";

function RoomRow({ room, state }: { room: Room; state: State }) {
  const still = useReducedMotion();
  return (
    <View style={styles.room}>
      <View style={[styles.box, state !== "waiting" && styles.boxOn]}>
        {state === "done" && (
          <Animated.View entering={still ? undefined : ZoomIn.springify().damping(14)}>
            <Check size={20} strokeWidth={3} color={colors.ink} />
          </Animated.View>
        )}
        {state === "now" && <View style={styles.dot} />}
      </View>
      <Text maxFontSizeMultiplier={1.3} style={styles.name}>
        {room.name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.minutes}>
        {state === "done" ? "Done" : state === "now" ? "Now" : time(room.minutes)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1, paddingBottom: 8 },
  // The picture is cut at the shoulder, so it stands at the edge of the page.
  top: { alignItems: "flex-end", backgroundColor: colors.lemon },
  // Pulling the page down shows more lemon, not white.
  above: {
    position: "absolute",
    top: -600,
    right: 0,
    left: 0,
    height: 600,
    backgroundColor: colors.lemon,
  },
  title: {
    ...tight,
    marginTop: 22,
    marginHorizontal: 20,
    fontFamily: fonts.bold,
    letterSpacing: -1,
    color: colors.ink,
  },
  line: {
    ...tight,
    marginTop: 4,
    marginHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.muted,
  },
  rooms: { marginTop: 16, paddingHorizontal: 20 },
  room: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 14 },
  box: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mist,
    borderRadius: 11,
  },
  boxOn: { backgroundColor: colors.pool },
  dot: { width: 10, height: 10, backgroundColor: colors.ink, borderRadius: 5 },
  name: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 19, color: colors.ink },
  minutes: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
});
