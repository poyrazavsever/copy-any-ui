import { Image } from "expo-image";
import { Check, ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PHOTOS, type PhotoId, photos } from "./data";
import { IconButton } from "./parts";
import { SharePanel } from "./share-panel";
import { colors, fonts, tight } from "./theme";

type Props = { picked: PhotoId[]; onPick: (picked: PhotoId[]) => void; onBack: () => void };

const ALL = Object.values(PHOTOS);
const GAP = 3;

/** Pick photos above, say where they go below. */
export function SharePage({ picked, onPick, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const size = (width - GAP * 2) / 3;
  // A new choice of photos is a new thing to send.
  const [sent, setSent] = useState(false);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 6 }]}>
      <View style={styles.bar}>
        <IconButton icon={ChevronLeft} label="Back" onPress={onBack} />
        <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
          {picked.length ? photos(picked.length) : "Pick photos"}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.grid}>
        {ALL.map((photo) => {
          const id = photo.id as PhotoId;
          const on = picked.includes(id);
          return (
            <Pressable
              key={id}
              role="checkbox"
              aria-checked={on}
              aria-label={photo.what}
              onPress={() => {
                setSent(false);
                onPick(on ? picked.filter((other) => other !== id) : [...picked, id]);
              }}
              style={[styles.cell, { width: size, height: size }]}
            >
              <Image
                source={photo.source}
                alt=""
                contentFit="cover"
                style={[styles.photo, !on && picked.length > 0 && { opacity: 0.55 }]}
              />
              {on && (
                <View style={styles.check}>
                  <Check size={18} strokeWidth={3} color={colors.page} />
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
      <SharePanel count={picked.length} sent={sent} onSent={setSent} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { flexDirection: "row", alignItems: "center", gap: 4, paddingLeft: 5, paddingBottom: 10 },
  title: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: GAP },
  cell: { backgroundColor: colors.page },
  photo: { flex: 1, backgroundColor: colors.soft },
  check: {
    position: "absolute",
    right: 8,
    bottom: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
});
