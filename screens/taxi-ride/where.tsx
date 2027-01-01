import { Search } from "lucide-react-native";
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
import { Car, carLong } from "./car";
import { HERE, PLACES } from "./data";
import { colors, fonts, tight } from "./theme";

export function Where({ onPlace }: { onPlace: (id: string) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [typed, setTyped] = useState("");
  const words = typed.trim().toLowerCase();
  const found = words
    ? PLACES.filter((one) => `${one.name} ${one.street}`.toLowerCase().includes(words))
    : PLACES.slice(0, 3);

  const title = Math.min(width * 0.155, 66);
  const car = Math.min(height * 0.19, width * 0.42);
  const long = carLong("saloon", car);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: insets.bottom + 12 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.top, { paddingTop: insets.top + height * 0.025 }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
        >
          Where to?
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.from}>
          From {HERE.street}
        </Text>
        {/* The car is drawn looking up; here it drives to the left, out of the edge of the phone. */}
        <View aria-hidden style={{ height: car, marginVertical: height * 0.028 }}>
          <View
            style={{
              position: "absolute",
              right: -long * 0.13 - 20,
              width: long,
              height: car,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View style={{ transform: [{ rotate: "-90deg" }] }}>
              <Car kind="saloon" width={car} />
            </View>
          </View>
        </View>
        <View style={styles.field}>
          <Search size={22} strokeWidth={2.4} color={colors.ink} />
          <TextInput
            aria-label="Where to"
            value={typed}
            onChangeText={setTyped}
            placeholder="Street or place"
            placeholderTextColor={colors.muted}
            returnKeyType="search"
            onSubmitEditing={() => found[0] && onPlace(found[0].id)}
            maxFontSizeMultiplier={1.3}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.list}>
        {found.map((place, index) => (
          <Pressable
            key={place.id}
            role="button"
            onPress={() => onPlace(place.id)}
            style={({ pressed }) => [
              styles.place,
              { minHeight: Math.min(104, Math.max(68, height * 0.118)) },
              index > 0 && styles.ruled,
              pressed && { opacity: 0.55 },
            ]}
          >
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                {place.name}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.street}>
                {place.street}
              </Text>
            </View>
            <Text maxFontSizeMultiplier={1.2} style={styles.minutes}>
              {place.minutes}
              <Text style={styles.unit}> min</Text>
            </Text>
          </Pressable>
        ))}
        {found.length === 0 && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.none}>
            Nothing by that name. Try the street.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  top: {
    overflow: "hidden",
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: colors.lime,
  },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -2, color: colors.ink },
  from: { ...tight, marginTop: 4, fontFamily: fonts.medium, fontSize: 17, color: colors.ink },
  field: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 18,
    backgroundColor: colors.white,
    borderRadius: 16,
  },
  input: {
    ...tight,
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    fontFamily: fonts.medium,
    fontSize: 18,
    color: colors.ink,
  },
  list: { paddingHorizontal: 20, paddingTop: 6 },
  place: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
  ruled: { borderTopWidth: 1, borderTopColor: colors.line },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 19, lineHeight: 25, color: colors.ink },
  street: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  minutes: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 30,
    color: colors.ink,
  },
  unit: { fontFamily: fonts.medium, fontSize: 15, color: colors.muted },
  none: {
    ...tight,
    paddingVertical: 26,
    fontFamily: fonts.medium,
    fontSize: 17,
    color: colors.muted,
  },
});
