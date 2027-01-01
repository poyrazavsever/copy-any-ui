import { ArrowLeft } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CLIENTS, type Who } from "./data";
import { colors, fonts, tight } from "./theme";

type ButtonProps = { word: string; quiet?: boolean; off?: boolean; onPress: () => void };

export function Button({ word, quiet, off, onPress }: ButtonProps) {
  return (
    <Pressable
      role="button"
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        quiet && styles.quiet,
        off && { backgroundColor: colors.airDeep },
        pressed && { opacity: 0.8 },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.1}
        style={[styles.word, (quiet || off) && { color: off ? colors.muted : colors.ink }]}
      >
        {word}
      </Text>
    </Pressable>
  );
}

export function Head({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View style={styles.head}>
      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={24} strokeWidth={2.2} color={colors.ink} />
      </Pressable>
      <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

type WhoProps = {
  at?: Who;
  withBreak?: boolean;
  role: "radio" | "button";
  onPick: (who: Who) => void;
};

/** The five clients, each in the colour of their lengths on the tape. */
export function Clients({ at, withBreak, role, onPick }: WhoProps) {
  const all = [
    ...CLIENTS,
    ...(withBreak
      ? [{ id: "break" as const, name: "Break", ground: colors.airDeep, words: colors.ink }]
      : []),
  ];
  return (
    <View role={role === "radio" ? "radiogroup" : undefined} style={styles.clients}>
      {all.map((one) => (
        <Pressable
          key={one.id}
          role={role}
          aria-checked={role === "radio" ? one.id === at : undefined}
          onPress={() => onPick(one.id)}
          style={({ pressed }) => [
            styles.client,
            { backgroundColor: one.ground },
            one.id === at && styles.picked,
            pressed && { opacity: 0.75 },
          ]}
        >
          <Text maxFontSizeMultiplier={1} style={[styles.name, { color: one.words }]}>
            {one.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    backgroundColor: colors.ink,
  },
  quiet: { backgroundColor: colors.tape },
  word: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.white },
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  back: { width: 46, height: 48, justifyContent: "center" },
  title: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
  clients: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  client: {
    flexGrow: 1,
    flexBasis: "30%",
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  picked: { borderWidth: 4, borderColor: colors.vermilion },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 14 },
});
