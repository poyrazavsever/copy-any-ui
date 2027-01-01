import { Image } from "expo-image";
import { Frame, ZoomIn } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { type Front, LINE, PHOTOS } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { front: Front; onFront: (front: Front) => void };

/** Everything for the front: the photo, how much of it, a border, a line of words. */
export function PictureTools({ front, onFront }: Props) {
  return (
    <View style={styles.tools}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        role="radiogroup"
        aria-label="Photo"
        contentContainerStyle={styles.photos}
      >
        {PHOTOS.map((photo) => {
          const on = photo.id === front.photo;
          return (
            <Pressable
              key={photo.id}
              role="radio"
              aria-checked={on}
              aria-label={photo.what}
              onPress={() =>
                onFront({ ...front, photo: photo.id, crop: { x: 0.5, y: 0.5, close: false } })
              }
              style={[styles.photo, on && { borderColor: colors.sea }]}
            >
              <Image source={photo.source} alt="" contentFit="cover" style={styles.thumb} />
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.row}>
        <Choice
          word="White border"
          icon={<Frame size={20} strokeWidth={2} color={front.border ? colors.card : colors.sea} />}
          on={front.border}
          onPress={() => onFront({ ...front, border: !front.border })}
        />
        <Choice
          word="Closer"
          icon={
            <ZoomIn size={20} strokeWidth={2} color={front.crop.close ? colors.card : colors.sea} />
          }
          on={front.crop.close}
          onPress={() => onFront({ ...front, crop: { ...front.crop, close: !front.crop.close } })}
        />
      </View>
      <TextInput
        aria-label="Words on the picture"
        value={front.words}
        maxLength={LINE}
        onChangeText={(words) => onFront({ ...front, words })}
        placeholder="A few words on the picture"
        placeholderTextColor={colors.muted}
        maxFontSizeMultiplier={1.2}
        returnKeyType="done"
        style={styles.input}
      />
    </View>
  );
}

type ChoiceProps = { word: string; icon: ReactNode; on: boolean; onPress: () => void };

function Choice({ word, icon, on, onPress }: ChoiceProps) {
  return (
    <Pressable
      role="switch"
      aria-checked={on}
      onPress={onPress}
      style={[styles.choice, on && { backgroundColor: colors.sea }]}
    >
      {icon}
      <Text maxFontSizeMultiplier={1.15} style={[styles.choiceWord, on && { color: colors.card }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tools: { gap: 14 },
  photos: { gap: 6, paddingHorizontal: 13 },
  photo: { padding: 2, borderWidth: 3, borderColor: "transparent", borderRadius: 5 },
  thumb: { width: 72, height: 54, borderRadius: 1 },
  row: { flexDirection: "row", gap: 10, paddingHorizontal: 16 },
  choice: {
    flexGrow: 1,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderColor: colors.sea,
    borderRadius: 4,
  },
  choiceWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.sea },
  input: {
    ...tight,
    minHeight: 52,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    borderRadius: 4,
    backgroundColor: colors.card,
    fontFamily: fonts.body,
    fontSize: 17,
    color: colors.ink,
  },
});
