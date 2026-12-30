import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { House } from "./data";
import { Button } from "./parts";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  studio: string;
  houses: House[];
  onOpen: (index: number) => void;
  onVisit: () => void;
};

/** Every house as one photo from edge to edge. The photos keep their own heights, which gives the page its rhythm. */
export function Projects({ studio, houses, onOpen, onVisit }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const name = Math.min(width * 0.102, 44);

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 12 }}>
      <View style={[styles.head, { paddingTop: insets.top + 6 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.studio}>
          {studio}
        </Text>
        <Pressable
          role="button"
          onPress={onVisit}
          style={({ pressed }) => [styles.visit, pressed && styles.pressed]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.visitWord}>
            Visit a house
          </Text>
        </Pressable>
      </View>

      {houses.map((house, index) => (
        <Pressable
          key={house.id}
          role="button"
          aria-label={`${house.name}, ${house.place}, ${house.year}`}
          onPress={() => onOpen(index)}
          style={({ pressed }) => pressed && { opacity: 0.85 }}
        >
          <Image alt="" source={house.photo} style={{ width, height: width / house.ratio }} />
          <View style={styles.caption}>
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.name, { fontSize: name, lineHeight: name * 1.12 }]}
            >
              {house.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.place}>
              {house.place}, {house.year}
            </Text>
          </View>
        </Pressable>
      ))}

      <View style={styles.end}>
        <Text maxFontSizeMultiplier={1.3} style={styles.invite}>
          Photos only say so much. Three times a month the owners let us show you around.
        </Text>
        <Button label="Visit a house" onPress={onVisit} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 10,
    paddingHorizontal: EDGE,
  },
  studio: { ...tight, fontFamily: fonts.strong, fontSize: 26, lineHeight: 32, color: colors.ink },
  visit: { minHeight: 48, justifyContent: "center" },
  visitWord: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    color: colors.ink,
    textDecorationLine: "underline",
  },
  caption: { gap: 2, paddingTop: 14, paddingBottom: 44, paddingHorizontal: EDGE },
  name: { ...tight, fontFamily: fonts.light, letterSpacing: -1, color: colors.ink },
  place: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
  end: { gap: 24, paddingTop: 28, paddingHorizontal: EDGE },
  invite: { ...tight, fontFamily: fonts.light, fontSize: 27, lineHeight: 35, color: colors.ink },
});
