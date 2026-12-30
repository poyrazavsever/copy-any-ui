import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { type Day, type Hours, hours, type Person } from "./data";
import { colors, fonts, tight } from "./theme";

export function Face({ person, size, ground }: { person: Person; size: number; ground: string }) {
  const round = { width: size, height: size, borderRadius: size / 2, backgroundColor: ground };
  return (
    <View style={[styles.face, round]}>
      <Image
        alt=""
        source={person.photo}
        contentFit="cover"
        contentPosition="top"
        style={styles.photo}
      />
    </View>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      role="button"
      aria-label="Back to the week"
      onPress={onPress}
      style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
    >
      <ArrowLeft size={27} strokeWidth={2.4} color={colors.onBlack} />
    </Pressable>
  );
}

/** One shift as a long marigold pill. */
export function ShiftPill({ day, shift }: { day: Day; shift: Hours }) {
  return (
    <View style={styles.pill}>
      <Text maxFontSizeMultiplier={1.15} style={styles.pillDay}>
        {day.name.slice(0, 3)} {day.date}
      </Text>
      <Text maxFontSizeMultiplier={1.15} style={styles.pillHours}>
        {hours(shift)}
      </Text>
    </View>
  );
}

type ButtonProps = { label: string; onPress: () => void; off?: boolean; quiet?: boolean };

export function RoundButton({ label, onPress, off = false, quiet = false }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        (off || quiet) && { backgroundColor: colors.coal },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.25}
        style={[
          styles.buttonWord,
          quiet && { color: colors.onBlack },
          off && { color: colors.onBlackMuted },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: { overflow: "hidden" },
  /** A little larger than the circle, so the cut edges of the picture stay outside. */
  photo: { position: "absolute", top: "8%", left: "-8%", width: "116%", height: "116%" },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  pill: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 26,
    backgroundColor: colors.marigold,
    borderRadius: 34,
  },
  pillDay: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 27,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  pillHours: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  button: {
    minHeight: 64,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.marigold,
    borderRadius: 32,
  },
  buttonWord: { ...tight, fontFamily: fonts.heavy, fontSize: 19, color: colors.ink },
});
