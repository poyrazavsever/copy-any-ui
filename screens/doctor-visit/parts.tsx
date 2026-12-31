import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Doctor } from "./data";
import { colors, fonts, tight } from "./theme";

type WindowProps = { doctor: Doctor; width: number; height: number; ground?: string };

/** A portrait in a window with a round top. The picture is a cut-out, the ground is ours. */
export function Window({ doctor, width, height, ground = colors.apricot }: WindowProps) {
  const top = { borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2 };
  return (
    <View style={[styles.window, top, { width, height, backgroundColor: ground }]}>
      <Image
        source={doctor.photo}
        alt=""
        contentFit="cover"
        contentPosition="top"
        // A little wider than the window, so the cut sides of the picture never show.
        style={{ width: width * 1.12, height: height * 0.88, marginLeft: width * -0.06 }}
      />
    </View>
  );
}

export function Back({ color = colors.ink, onPress }: { color?: string; onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={26} color={color} />
    </Pressable>
  );
}

type ButtonProps = {
  label: string;
  look?: "full" | "line" | "warn";
  off?: boolean;
  onPress: () => void;
};

export function Button({ label, look = "full", off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        look !== "full" && styles.line,
        look === "warn" && { borderColor: colors.warn },
        off && { backgroundColor: colors.line },
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.4}
        style={[
          styles.word,
          look === "line" && { color: colors.forest },
          look === "warn" && { color: colors.warn },
          off && { color: colors.muted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  window: { overflow: "hidden", justifyContent: "flex-end" },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: "center", justifyContent: "center" },
  button: {
    minHeight: 58,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.forest,
    borderRadius: 12,
  },
  line: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: colors.forest },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.white },
});
