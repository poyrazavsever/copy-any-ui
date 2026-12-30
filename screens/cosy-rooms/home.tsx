import { Moon } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Room, type RoomId, summary } from "./data";
import { Photo } from "./photo";
import { colors, fonts, tight } from "./theme";

const SIDE = 20;
const GAP = 14;
const WORDS = 62;

type Props = {
  rooms: Room[];
  evening: boolean;
  onEvening: () => void;
  onOpen: (id: RoomId) => void;
};

/** All rooms in two uneven columns, and one button that readies them for the evening. */
export function Home({ rooms, evening, onEvening, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tall, setTall] = useState(0);
  const column = (width - SIDE * 2 - GAP) / 2;
  const photos = Math.max(300, tall - GAP - WORDS * 2 - 16);
  // Tall above short on the left, short above tall on the right.
  const columns = [
    { rooms: [rooms[0], rooms[3]], heights: [0.6, 0.4] },
    { rooms: [rooms[1], rooms[2]], heights: [0.42, 0.58] },
  ];

  return (
    <View style={styles.page}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.2}
        style={[styles.title, { paddingTop: insets.top + 16 }]}
      >
        {evening ? "Evening at home" : "At home"}
      </Text>
      <ScrollView
        alwaysBounceVertical={false}
        onLayout={(event) => setTall(event.nativeEvent.layout.height)}
        contentContainerStyle={styles.columns}
      >
        {tall > 0 &&
          columns.map(({ rooms: pair, heights }) => (
            <View key={pair[0]?.id} style={{ width: column, gap: GAP }}>
              {pair.map(
                (room, i) =>
                  room && (
                    <Pressable
                      key={room.id}
                      role="button"
                      aria-label={`${room.name}, ${summary(room)}`}
                      onPress={() => onOpen(room.id)}
                      style={({ pressed }) => pressed && { opacity: 0.8 }}
                    >
                      <View style={styles.frame}>
                        <Photo room={room} width={column} height={photos * (heights[i] ?? 0.5)} />
                      </View>
                      <View style={styles.words}>
                        <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={styles.name}>
                          {room.name}
                        </Text>
                        <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={styles.now}>
                          {summary(room)}
                        </Text>
                      </View>
                    </Pressable>
                  ),
              )}
            </View>
          ))}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        <Pressable
          role="button"
          onPress={onEvening}
          style={({ pressed }) => [
            styles.button,
            evening && { backgroundColor: colors.card },
            pressed && { opacity: 0.8 },
          ]}
        >
          <Moon
            size={22}
            strokeWidth={2}
            color={evening ? colors.red : colors.onRed}
            fill={evening ? colors.red : "transparent"}
          />
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.buttonWord, evening && { color: colors.red }]}
          >
            {evening ? "Back to before" : "Start the evening"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  title: {
    ...tight,
    paddingHorizontal: SIDE,
    paddingBottom: 16,
    fontFamily: fonts.display,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.6,
    color: colors.red,
  },
  columns: { flexDirection: "row", gap: GAP, paddingHorizontal: SIDE },
  frame: { overflow: "hidden", borderRadius: 26 },
  words: { height: WORDS, paddingTop: 8, paddingHorizontal: 4 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  now: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  foot: { paddingTop: 10, paddingHorizontal: SIDE },
  button: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.red,
    borderRadius: 30,
  },
  buttonWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onRed },
});
