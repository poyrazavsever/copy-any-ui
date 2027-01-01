import { Image } from "expo-image";
import { Hash } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MUSEUM, type Room } from "./data";
import { Button } from "./parts";
import { Plan } from "./plan";
import { fonts, tight } from "./theme";

type Props = {
  room: Room;
  onRoom: (number: string) => void;
  onPicture: (number: string) => void;
  onListen: () => void;
};

/** The plan of the museum and what hangs in the room you picked. */
export function Rooms({ room, onRoom, onPicture, onListen }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const { paint } = room;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 16 }]}>
        <Text style={[styles.museum, { color: paint.ink }]}>{MUSEUM}</Text>
        <View style={{ maxWidth: height * 0.42 }}>
          <Plan open={room.number} paint={paint} onOpen={onRoom} />
        </View>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.2}
          style={[styles.name, { color: paint.ink }]}
        >
          {room.name}
        </Text>
        <View style={styles.pictures}>
          {room.paintings.map((painting) => (
            <Pressable
              key={painting.number}
              role="button"
              aria-label={`${painting.number}, ${painting.title}, ${painting.painter}`}
              onPress={() => onPicture(painting.number)}
              style={({ pressed }) => [styles.picture, pressed && { opacity: 0.75 }]}
            >
              <Image source={painting.picture} alt="" contentFit="cover" style={styles.image} />
              <Text style={[styles.painter, { color: paint.ink }]}>{painting.painter}</Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        <Button label="Type a number to listen" icon={Hash} paint={paint} onPress={onListen} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  museum: { ...tight, marginBottom: 16, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  name: { ...tight, marginTop: 20, fontFamily: fonts.light, fontSize: 36, lineHeight: 42 },
  pictures: { flexDirection: "row", gap: 16, marginTop: 16 },
  picture: { flex: 1 },
  image: { width: "100%", aspectRatio: 0.78 },
  painter: { ...tight, marginTop: 10, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  foot: { paddingHorizontal: 20, paddingTop: 8 },
});
