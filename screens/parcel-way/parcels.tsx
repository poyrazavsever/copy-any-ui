import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Box, spread } from "./box";
import type { Parcel } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  parcels: Parcel[];
  onOpen: (id: string) => void;
};

/** Every box is drawn to one scale, so you see at once which one will not fit the letter box. */
export function Parcels({ parcels, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.142, height * 0.078, 60);
  const place = width * 0.37;
  const widest = Math.max(...parcels.map((parcel) => spread(parcel.size).wide));
  const tallest = Math.max(...parcels.map((parcel) => spread(parcel.size).high));
  const scale = Math.min(place / widest, (height * 0.27) / tallest);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + 22,
        paddingBottom: insets.bottom + 16,
      }}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.1}
        style={[styles.title, { fontSize: title, lineHeight: title * 1.04 }]}
      >
        {`${COUNT[parcels.length] ?? parcels.length} on\nthe way`}
      </Text>
      <View style={styles.list}>
        {parcels.map((parcel) => (
          <Pressable
            key={parcel.id}
            role="button"
            aria-label={`${parcel.name}, ${parcel.day}. ${parcel.where}`}
            onPress={() => onOpen(parcel.id)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
          >
            <View style={{ width: place }}>
              <Box size={parcel.size} scale={scale} />
            </View>
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.2} style={styles.day}>
                {parcel.day}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                {parcel.name}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.where}>
                {parcel.where}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const COUNT = ["None", "One", "Two", "Three", "Four", "Five", "Six"];

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cobalt },
  title: {
    ...tight,
    paddingHorizontal: 22,
    fontFamily: fonts.heavy,
    letterSpacing: -2,
    color: colors.white,
  },
  list: { flexGrow: 1, justifyContent: "space-evenly", marginTop: 10 },
  // The box stands on the line under its row.
  row: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 18,
    marginHorizontal: 22,
    paddingTop: 16,
    borderBottomWidth: 3,
    borderBottomColor: colors.white,
  },
  words: { flex: 1, paddingBottom: 12 },
  day: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, color: colors.yellow },
  name: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.5,
    color: colors.white,
  },
  where: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.onCobalt },
});
