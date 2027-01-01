import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Place as PlaceData } from "./data";
import { Back, Foot, Times } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  place: PlaceData;
  time: string;
  onTime: (time: string) => void;
  onNext: () => void;
  onBack: () => void;
};

export function Place({ place, time, onTime, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const high = Math.min(height * 0.36, width * 0.92);
  const name = Math.min(width * 0.115, 48);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {place.plate ? (
          <View style={[styles.plate, { height: high, paddingTop: insets.top + 6 }]}>
            <Image source={place.picture} alt="" contentFit="contain" style={styles.whole} />
          </View>
        ) : (
          <Image
            source={place.picture}
            alt=""
            contentFit="cover"
            contentPosition="top"
            style={{ height: high }}
          />
        )}
        <View style={styles.side}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: name, lineHeight: name * 1.24 }]}
          >
            {place.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.facts}>
            {`${place.hours}\n${place.street}, ${place.walk} min walk`}
          </Text>
          <Times times={place.times} picked={time} place={place.name} onPick={onTime} />
          <View style={styles.dishes}>
            {place.dishes.map((dish) => (
              <View key={dish.name} style={styles.dish}>
                {dish.picture && (
                  <Image source={dish.picture} alt="" contentFit="contain" style={styles.small} />
                )}
                <Text maxFontSizeMultiplier={1.2} style={styles.dishName}>
                  {dish.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.price}>
                  {`€${dish.price}`}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 6 }]}>
        <Back onPress={onBack} />
      </View>
      <Foot word={`Choose a table at ${time}`} onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  scroll: { paddingBottom: 8 },
  plate: { backgroundColor: colors.room, paddingBottom: 14 },
  whole: { flex: 1 },
  back: { position: "absolute", left: 16 },
  side: { paddingHorizontal: 20, paddingTop: 18 },
  name: { ...tight, fontFamily: fonts.name, color: colors.cream },
  facts: {
    ...tight,
    paddingTop: 4,
    paddingBottom: 18,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.dim,
  },
  dishes: { paddingTop: 20 },
  dish: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 14 },
  small: { width: 56, height: 56 },
  dishName: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 23,
    color: colors.cream,
  },
  price: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.cream },
});
