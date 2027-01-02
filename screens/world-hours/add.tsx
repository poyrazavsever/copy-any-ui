import { X } from "lucide-react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CITIES, NOW, type Place, placeIn } from "./data";
import { skyAt } from "./sky";
import { colors, fonts, tight } from "./theme";
import { aheadOf, clock, longGap } from "./time";

type Props = {
  places: Place[];
  home: Place;
  onAdd: (place: Place) => void;
  onClose: () => void;
};

/** Who and where. A tap on a city adds it. */
export function AddCity({ places, home, onAdd, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [who, setWho] = useState("");
  const [find, setFind] = useState("");
  const size = Math.min(width * 0.145, height * 0.074, 62);
  const found = CITIES.filter(
    ({ id, city }) =>
      !places.some((one) => one.id === id) &&
      city.toLowerCase().includes(find.trim().toLowerCase()),
  );

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: 16 }}
    >
      <View style={styles.head}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]}
        >
          Add a city
        </Text>
        <Pressable
          role="button"
          aria-label="Close"
          onPress={onClose}
          style={({ pressed }) => [styles.close, pressed && { opacity: 0.6 }]}
        >
          <X size={26} color={colors.ink} />
        </Pressable>
      </View>
      <View style={styles.fields}>
        <TextInput
          aria-label="Name, if you like"
          placeholder="Name, if you like"
          placeholderTextColor={colors.muted}
          value={who}
          onChangeText={setWho}
          maxLength={10}
          maxFontSizeMultiplier={1.3}
          style={styles.field}
        />
        <TextInput
          aria-label="Find a city"
          placeholder="Find a city"
          placeholderTextColor={colors.muted}
          value={find}
          onChangeText={setFind}
          autoCorrect={false}
          maxFontSizeMultiplier={1.3}
          style={styles.field}
        />
      </View>
      {found.map((one) => (
        <Pressable
          key={one.id}
          role="button"
          aria-label={`Add ${one.city}, ${clock(one.zone, NOW)}`}
          onPress={() => onAdd(placeIn(one.id, who.trim()))}
          style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
        >
          <View style={[styles.sky, { backgroundColor: skyAt(one, NOW) }]} />
          <Text maxFontSizeMultiplier={1.2} style={styles.city}>
            {one.city}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.gap}>
            {longGap(aheadOf(home.zone, one.zone, NOW))}
          </Text>
        </Pressable>
      ))}
      {found.length === 0 && <Text style={styles.none}>No city by that name here.</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", paddingLeft: 20, paddingRight: 8 },
  title: { ...tight, flex: 1, fontFamily: fonts.numeral, color: colors.ink },
  close: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  fields: { gap: 2, marginTop: 16, marginBottom: 20 },
  field: {
    ...tight,
    minHeight: 58,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.ink,
    backgroundColor: colors.white,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 54,
    paddingRight: 20,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  sky: { width: 12, alignSelf: "stretch" },
  city: {
    ...tight,
    flex: 1,
    paddingLeft: 8,
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.ink,
  },
  gap: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  none: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.muted,
  },
});
