import { Check } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, inkOn, PLACES, type Place, type PlaceId, skyAt, wordsAt } from "./data";
import { Rain, useTabSpace } from "./parts";
import { fonts, tight } from "./theme";

type Props = { chosen: PlaceId; onChoose: (id: PlaceId) => void };

/** One moment in three towns, each under its own sky. A tap opens the day there. */
export function Places({ chosen, onChoose }: Props) {
  const insets = useSafeAreaInsets();
  const bottom = useTabSpace();
  const { height } = useWindowDimensions();
  const first = skyAt(PLACES[0], PLACES[0].now);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, backgroundColor: first }}>
      <View style={{ paddingTop: insets.top + 18 }}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, height < 640 && styles.titleSmall, { color: inkOn(first) }]}
        >
          Three skies right now
        </Text>
      </View>
      {PLACES.map((place, index) => (
        <Town
          key={place.id}
          place={place}
          chosen={place.id === chosen}
          bottom={index === PLACES.length - 1 ? bottom : 0}
          onPress={() => onChoose(place.id)}
        />
      ))}
    </ScrollView>
  );
}

type TownProps = { place: Place; chosen: boolean; bottom: number; onPress: () => void };

function Town({ place, chosen, bottom, onPress }: TownProps) {
  const { height } = useWindowDimensions();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const sky = skyAt(place, place.now);
  const color = inkOn(sky);
  const size = Math.min(height * 0.175, 150);
  const says = wordsAt(place, place.now);

  return (
    <Pressable
      role="button"
      aria-label={`${place.name}, ${clock(place.now)}, ${place.degrees[place.now]} degrees. ${says}${chosen ? " Shown on the other pages." : ""}`}
      onPress={onPress}
      onLayout={(event) => setRoom(event.nativeEvent.layout)}
      style={({ pressed }) => [
        styles.town,
        { backgroundColor: sky, paddingBottom: bottom + 12 },
        pressed && { opacity: 0.85 },
      ]}
    >
      {!!place.rain[place.now] && room.height > 0 && (
        <Rain {...room} wind={place.wind[place.now]} color={`${color}59`} falling />
      )}
      <View style={styles.words}>
        <View style={styles.row}>
          <Text maxFontSizeMultiplier={1.15} style={[styles.name, { color }]}>
            {place.name}
          </Text>
          {chosen && <Check size={22} strokeWidth={2.25} color={color} />}
        </View>
        <Text maxFontSizeMultiplier={1.15} style={[styles.says, { color }]}>
          {clock(place.now)}
          {"\n"}
          {says}
        </Text>
      </View>
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.degrees, { color, fontSize: size, lineHeight: size }]}
      >
        {place.degrees[place.now]}°
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
  },
  titleSmall: { fontSize: 26, lineHeight: 31 },
  town: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 12,
    paddingHorizontal: 24,
    overflow: "hidden",
  },
  words: { flex: 1, gap: 6 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  says: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  degrees: { ...tight, fontFamily: fonts.figure },
});
