import { useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ON_CLOCK, type Place } from "./data";
import { MainButton } from "./parts";
import { PlaceRow, topOf } from "./row";
import { colors, fonts, tight } from "./theme";

type Props = {
  places: Place[];
  home: Place;
  onPlaces: (places: Place[]) => void;
  onAdd: () => void;
};

/** Everyone, in the order of the clock. Drag a row by its grip, or tap it for buttons. */
export function PlacesPage({ places, home, onPlaces, onAdd }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState<string>();
  const [dragging, setDragging] = useState(false);
  const size = Math.min(width * 0.145, height * 0.074, 62);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= places.length || to === from) return;
    const next = places.filter((_, i) => i !== from);
    next.splice(to, 0, places[from]);
    onPlaces(next);
  };

  return (
    <View style={styles.page}>
      <ScrollView
        scrollEnabled={!dragging}
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 14 }]}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
        >
          Who is where
        </Text>
        <Text style={styles.hint}>The first four are on your clock.</Text>
        <View style={{ height: topOf(places.length) }}>
          {places.length > ON_CLOCK && (
            <Text maxFontSizeMultiplier={1.1} style={[styles.later, { top: topOf(ON_CLOCK) - 32 }]}>
              Not on the clock
            </Text>
          )}
          {places.map((place, index) => (
            <PlaceRow
              key={place.id}
              place={place}
              home={home}
              index={index}
              count={places.length}
              open={open === place.id}
              onOpen={() => setOpen(open === place.id ? undefined : place.id)}
              onHold={setDragging}
              onMove={(to) => move(index, to)}
              // Two are needed for a talk, and you are always one of them.
              onRemove={
                place.home || places.length < 3
                  ? undefined
                  : () => onPlaces(places.filter((one) => one !== place))
              }
            />
          ))}
        </View>
      </ScrollView>
      <View style={styles.foot}>
        <MainButton word="Add a city" onPress={onAdd} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 16 },
  title: { ...tight, paddingHorizontal: 20, fontFamily: fonts.numeral, color: colors.ink },
  hint: {
    ...tight,
    paddingHorizontal: 20,
    marginTop: 6,
    marginBottom: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  later: {
    ...tight,
    position: "absolute",
    left: 20,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.muted,
  },
  foot: { paddingHorizontal: 20, paddingVertical: 8 },
});
