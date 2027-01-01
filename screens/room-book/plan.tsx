import { useEffect } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Rect } from "react-native-svg";
import { at, type Booking, clock, FLOOR, ROOMS, type Room, type RoomId } from "./data";
import { colors, fonts, tight } from "./theme";

/** Table and seats from above. Takes the colour of whatever it stands on. */
export function Furniture({ room, scale, dark }: { room: Room; scale: number; dark?: boolean }) {
  const [, , width, height] = room.at;
  const [x, y, w, h] = room.table;
  const fill = dark ? colors.onForest : colors.forest;
  return (
    <Svg
      aria-hidden
      width={width * scale}
      height={height * scale}
      viewBox={`0 0 ${width} ${height}`}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      {room.seats.map(([cx, cy]) => (
        <Circle key={`${cx},${cy}`} cx={cx} cy={cy} r={7} fill={fill} opacity={0.3} />
      ))}
      <Rect x={x} y={y} width={w} height={h} rx={6} fill={fill} opacity={0.55} />
    </Svg>
  );
}

type PlanProps = {
  bookings: Booking[];
  minute: number;
  scale: number;
  onRoom: (room: RoomId) => void;
};

/** The floor from above. Free rooms have the light on. */
export function Plan({ bookings, minute, scale, onRoom }: PlanProps) {
  return (
    <View style={{ width: FLOOR.width * scale, height: FLOOR.height * scale }}>
      <View style={styles.slab} />
      {ROOMS.map((room) => {
        const taken = at(bookings, room.id, minute);
        const next = bookings
          .filter((one) => one.room === room.id && one.start > minute)
          .sort((a, b) => a.start - b.start)[0];
        const state = taken
          ? `${taken.mine ? "yours" : "busy"} until ${clock(taken.end)}`
          : next
            ? `free until ${clock(next.start)}`
            : "free for the rest of the day";
        return (
          <PlanRoom
            key={room.id}
            room={room}
            scale={scale}
            state={taken ? (taken.mine ? "mine" : "busy") : "free"}
            label={`${room.name}, ${room.seats.length} seats, ${state}`}
            onPress={() => onRoom(room.id)}
          />
        );
      })}
    </View>
  );
}

type RoomProps = {
  room: Room;
  scale: number;
  state: "free" | "busy" | "mine";
  label: string;
  onPress: () => void;
};

function PlanRoom({ room, scale, state, label, onPress }: RoomProps) {
  const still = useReducedMotion();
  const light = useSharedValue(state === "free" ? 1 : 0);
  useEffect(() => {
    const to = state === "free" ? 1 : 0;
    // A lamp is quick to go on and slower to go out.
    light.set(still ? to : withTiming(to, { duration: to ? 180 : 420 }));
  }, [state, still, light]);
  const lit = useAnimatedStyle(() => ({ opacity: light.get() }));
  const [x, y, width, height] = room.at;
  const mine = state === "mine";

  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.room,
        {
          left: x * scale,
          top: y * scale,
          width: width * scale,
          height: height * scale,
          backgroundColor: mine ? colors.forest : colors.dusk,
        },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.apricot }, lit]} />
      <Furniture room={room} scale={scale} dark={mine} />
      <Text
        maxFontSizeMultiplier={1}
        style={[
          styles.name,
          { paddingLeft: 10 * scale, fontSize: Math.min(15, 17 * scale) },
          mine && { color: colors.white },
        ]}
      >
        {room.name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slab: {
    position: "absolute",
    top: -8,
    bottom: -8,
    left: -8,
    right: -8,
    backgroundColor: colors.white,
    borderRadius: 16,
  },
  room: { position: "absolute", overflow: "hidden", borderRadius: 10 },
  name: {
    ...tight,
    paddingTop: 10,
    fontFamily: fonts.strong,
    color: colors.forest,
  },
});
