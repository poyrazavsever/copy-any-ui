import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Friend } from "./data";
import { colors, fonts, tight } from "./theme";

/** A round portrait. Without a friend it is you. */
export function Face({ friend, size, ground }: { friend?: Friend; size: number; ground: string }) {
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (!friend) {
    return (
      <View style={[styles.face, round, { backgroundColor: colors.brown }]}>
        <Text maxFontSizeMultiplier={1} style={[styles.you, { fontSize: size * 0.32 }]}>
          You
        </Text>
      </View>
    );
  }
  return (
    // Not touchable itself, so a browser never starts dragging the picture.
    <View pointerEvents="none" style={[styles.face, round, { backgroundColor: ground }]}>
      <Image
        alt=""
        source={friend.picture}
        contentFit="contain"
        contentPosition="bottom"
        style={styles.picture}
      />
    </View>
  );
}

export function Back({ onBack }: { onBack: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onBack}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} color={colors.brown} />
    </Pressable>
  );
}

type Props = { word: string; off?: boolean; onPress: () => void };

export function BigButton({ word, off = false, onPress }: Props) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.button, off && styles.off, pressed && { opacity: 0.8 }]}
    >
      <Text maxFontSizeMultiplier={1.3} style={[styles.word, off && { color: colors.brown }]}>
        {word}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { alignItems: "center", justifyContent: "center", overflow: "hidden" },
  picture: { position: "absolute", top: "8%", left: 0, width: "100%", height: "100%" },
  you: { ...tight, fontFamily: fonts.bold, color: colors.onBrown },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    minHeight: 62,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.brown,
    borderRadius: 31,
  },
  off: { backgroundColor: "transparent", borderWidth: 2, borderColor: colors.brown },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onBrown },
});
