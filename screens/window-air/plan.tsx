import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { isDamp, isStuffy, show } from "./air";
import type { Room } from "./data";
import { colors, fonts, tight } from "./theme";

const WALL = 10;
/** Two sides of the house, and how much of its side each room takes. Names are the ids in data.ts. */
const SIDES: { wide: number; outer: "left" | "right"; rooms: [id: string, tall: number][] }[] = [
  {
    wide: 1.1,
    outer: "left",
    rooms: [
      ["living", 1.35],
      ["kitchen", 1],
    ],
  },
  {
    wide: 1,
    outer: "right",
    rooms: [
      ["bedroom", 1.15],
      ["bathroom", 1],
    ],
  },
];

/** The house from above. Blue pieces in the outer wall are windows; an open one leaves a gap. */
export function Plan({ rooms, onRoom }: { rooms: Room[]; onRoom: (id: string) => void }) {
  const { width } = useWindowDimensions();
  const small = width < 350;
  return (
    <View style={styles.house}>
      {SIDES.map(({ wide, outer, rooms: here }) => (
        <View key={outer} style={[styles.side, { flexGrow: wide }]}>
          {here.map(([id, tall]) => {
            const room = rooms.find((one) => one.id === id);
            if (!room) return null;
            const fill = isStuffy(room) ? colors.bad : isDamp(room) ? colors.glass : colors.floor;
            return (
              <Pressable
                key={id}
                role="button"
                aria-label={`${room.name}, ${show(room.ppm)} ppm, ${Math.round(room.humidity)}% humidity, window ${room.open > 0 ? "open" : "shut"}`}
                onPress={() => onRoom(id)}
                style={({ pressed }) => [
                  styles.room,
                  { flexGrow: tall, backgroundColor: fill },
                  small && { paddingHorizontal: 10 },
                  pressed && { opacity: 0.75 },
                ]}
              >
                <Text maxFontSizeMultiplier={1.1} style={styles.name}>
                  {room.name}
                </Text>
                <View>
                  <Text maxFontSizeMultiplier={1.1} style={styles.ppm}>
                    {show(room.ppm)}
                  </Text>
                  <Text
                    maxFontSizeMultiplier={1.1}
                    style={[styles.damp, small && { fontSize: 15 }]}
                  >
                    {Math.round(room.humidity)}% humidity
                  </Text>
                </View>
                <View style={[styles.window, { [outer]: -WALL }]}>
                  <View style={[styles.glass, { height: `${100 - room.open * 75}%` }]} />
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  house: {
    flexGrow: 1,
    minHeight: 254,
    flexDirection: "row",
    gap: WALL,
    padding: WALL,
    backgroundColor: colors.frame,
    borderRadius: 6,
  },
  side: { flexBasis: 0, gap: WALL },
  room: {
    flexBasis: 0,
    minHeight: 112,
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  ppm: { ...tight, fontFamily: fonts.strong, fontSize: 34, lineHeight: 40, color: colors.ink },
  damp: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.ink },
  window: {
    position: "absolute",
    top: "28%",
    width: WALL,
    height: "44%",
    backgroundColor: colors.wall,
  },
  glass: { backgroundColor: colors.curve },
});
