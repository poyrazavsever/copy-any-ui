import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PLACES, type Place } from "./data";
import { People, Times } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  people: number;
  onPeople: (people: number) => void;
  onPlace: (place: Place) => void;
  onTime: (place: Place, time: string) => void;
};

export function Tonight({ people, onPeople, onPlace, onTime }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.108, 50);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        paddingTop: insets.top + 12,
        paddingBottom: insets.bottom + 20,
      }}
    >
      <View style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.15 }]}
        >
          Tonight
        </Text>
        <People people={people} onPeople={onPeople} />
      </View>

      {PLACES.map((place, index) => {
        const first = index === 0;
        return (
          <View key={place.id} style={first ? styles.first : styles.place}>
            <Pressable
              role="button"
              aria-label={`Look at ${place.name}`}
              onPress={() => onPlace(place)}
              style={({ pressed }) => [!first && styles.row, pressed && { opacity: 0.7 }]}
            >
              <Image
                source={place.picture}
                alt=""
                contentFit="cover"
                contentPosition={first ? { top: "14%", left: "50%" } : "center"}
                style={first ? { height: Math.min(230, height * 0.25) } : styles.round}
              />
              <View style={first ? styles.firstWords : styles.words}>
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[styles.name, first && { fontSize: 32, lineHeight: 40 }]}
                >
                  {place.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.kind}>
                  {`${place.kind}, ${place.walk} min walk`}
                </Text>
              </View>
            </Pressable>
            <View style={styles.times}>
              <Times
                times={place.times}
                place={place.name}
                onPick={(time) => onTime(place, time)}
              />
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  head: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    rowGap: 8,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -0.8, color: colors.cream },
  first: { paddingBottom: 26 },
  firstWords: { paddingHorizontal: 20, paddingTop: 16 },
  place: { paddingBottom: 26 },
  row: { flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 20 },
  round: { width: 76, height: 76, borderRadius: 38 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.name, fontSize: 24, lineHeight: 31, color: colors.cream },
  kind: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.dim },
  times: { paddingHorizontal: 20, paddingTop: 14 },
});
