import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MATERIALS, type Material } from "./data";
import { Back, Button } from "./parts";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  material: Material;
  used: boolean;
  onSee: (id: string) => void;
  onUse: () => void;
  onBack: () => void;
};

/** The material from very near, as wide as the phone. */
export function CloseUp({ material, used, onSee, onUse, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const name = Math.min(width * 0.115, 50);
  const other = MATERIALS.find((item) => item.part === material.part && item.id !== material.id);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <Image
          alt={`${material.name}, close up`}
          source={material.photo}
          transition={160}
          style={{ width, height: Math.min(height * 0.5, width * 1.15) }}
        />
        <View style={styles.words} aria-live="polite">
          <View>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.name, { fontSize: name, lineHeight: name * 1.1 }]}
            >
              {material.name}
            </Text>
            <Text maxFontSizeMultiplier={1.3} style={styles.price}>
              €{material.price} per m²
            </Text>
          </View>
          <Text style={styles.about}>{material.about}</Text>
          <Text style={[styles.about, { color: colors.muted }]}>
            {material.size}, ready in {material.ready}
          </Text>
          {other && (
            <Pressable
              role="button"
              aria-label={`See ${other.name} instead`}
              onPress={() => onSee(other.id)}
              style={({ pressed }) => [styles.other, pressed && { opacity: 0.6 }]}
            >
              <Image alt="" source={other.photo} style={styles.thumb} />
              <Text style={styles.otherWord}>Or {other.name}</Text>
              <Text style={[styles.otherWord, { flex: 0, color: colors.muted }]}>
                €{other.price}
              </Text>
            </Pressable>
          )}
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 8 }]}>
        <Back label="Back to the board" onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          quiet={used}
          label={used ? "Already on the board" : `Use for the ${material.part}`}
          onPress={onUse}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.table },
  back: { position: "absolute", left: EDGE - 4 },
  words: { gap: 14, paddingTop: 22, paddingHorizontal: EDGE },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.6, color: colors.ink },
  price: { ...tight, fontFamily: fonts.body, fontSize: 21, lineHeight: 28, color: colors.ink },
  about: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.ink },
  other: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginTop: 4,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  thumb: { width: 48, height: 48 },
  otherWord: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  foot: { paddingTop: 10, paddingHorizontal: EDGE },
});
