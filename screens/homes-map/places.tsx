import { Image } from "expo-image";
import { Map as MapIcon } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Home, TOWN } from "./data";
import { Tag } from "./parts";
import { colors, EDGE, fonts, RADIUS, tight } from "./theme";

type Props = {
  homes: Home[];
  chosen: string;
  onOpen: (id: string) => void;
  onMap: () => void;
};

export function Places({ homes, chosen, onOpen, onMap }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width - EDGE * 2;
  const title = Math.min(width * 0.115, 48);
  const bottom = Math.max(insets.bottom, 16) + 4;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          gap: 30,
          paddingTop: insets.top + 12,
          paddingBottom: bottom + 84,
          paddingHorizontal: EDGE,
        }}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
        >
          Homes in {TOWN}
        </Text>

        {homes.map((home) => {
          // A tall photo stands beside its words, a wide one above them.
          const tall = home.ratio < 1;
          const photo = tall
            ? { width: wide * 0.5, height: wide * 0.8 }
            : { width: wide, height: wide / home.ratio };
          return (
            <Pressable
              key={home.id}
              role="button"
              aria-label={`${home.name}, €${home.price} a night`}
              onPress={() => onOpen(home.id)}
              style={({ pressed }) => [
                tall ? styles.beside : styles.above,
                pressed && styles.pressed,
              ]}
            >
              <View>
                <Image
                  alt=""
                  source={home.photo}
                  contentPosition="bottom"
                  style={[styles.photo, photo]}
                />
                <View style={styles.tag}>
                  <Tag price={home.price} chosen={home.id === chosen} />
                </View>
              </View>
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {home.name}
                </Text>
                <Text maxFontSizeMultiplier={1.5} style={styles.line}>
                  {home.line}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable
        role="button"
        aria-label="Show on the map"
        onPress={onMap}
        style={({ pressed }) => [
          styles.map,
          { bottom },
          pressed && { backgroundColor: colors.pressed },
        ]}
      >
        <MapIcon size={22} strokeWidth={2} color={colors.onTerracotta} />
        <Text maxFontSizeMultiplier={1.2} style={styles.mapWord}>
          Map
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  pressed: { opacity: 0.8 },
  title: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.2, color: colors.ink },
  above: { gap: 14 },
  beside: { flexDirection: "row", alignItems: "center", gap: 18 },
  photo: { borderRadius: RADIUS, backgroundColor: colors.line },
  tag: { position: "absolute", bottom: 14, left: 16 },
  words: { flexShrink: 1, gap: 4 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 25, lineHeight: 31, color: colors.ink },
  line: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  map: {
    position: "absolute",
    alignSelf: "center",
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 28,
    backgroundColor: colors.terracotta,
    borderRadius: 28,
    boxShadow: "0px 8px 20px rgba(90, 40, 20, 0.28)",
  },
  mapWord: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.onTerracotta },
});
