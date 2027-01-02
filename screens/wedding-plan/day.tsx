import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, MOMENTS, STEP, stuck, WEDDING } from "./data";
import { Row } from "./row";
import { colors, fonts, tight } from "./theme";

type Props = { starts: number[]; onStarts: (starts: number[]) => void };

/** The day as a line. Open a moment to see who must be where, move it and the rest follows. */
export function Day({ starts, onStarts }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [open, setOpen] = useState<number | null>(3);
  const flower = Math.min(width * 0.56, height * 0.32);
  const title = Math.min(width * 0.135, height * 0.075, 60);
  const moved = MOMENTS.some((moment, index) => moment.at !== starts[index]);
  const last = clock(starts[starts.length - 1] ?? 0);

  const move = (index: number, by: number) =>
    onStarts(starts.map((start, other) => (other >= index ? start + by : start)));

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + height * 0.05, paddingBottom: 16 }}
    >
      <Image
        source={require("./pictures/anemone.webp")}
        alt=""
        contentFit="contain"
        style={{
          position: "absolute",
          top: -flower * 0.12,
          right: -flower * 0.34,
          width: flower,
          height: flower,
        }}
      />
      <Text
        role="heading"
        maxFontSizeMultiplier={1.15}
        style={[styles.title, { fontSize: title, lineHeight: title * 1.02 }]}
      >
        {WEDDING.date.replace(" ", "\n")}
      </Text>
      <View style={styles.under}>
        <Text aria-live="polite" style={styles.says}>
          {moved ? `The last dance is now at ${last}.` : `The last dance is at ${last}.`}
        </Text>
        {moved && (
          <Pressable
            role="button"
            aria-label="Undo, back to the first plan"
            onPress={() => onStarts(MOMENTS.map((moment) => moment.at))}
            style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.undoWord}>Undo</Text>
          </Pressable>
        )}
      </View>
      {MOMENTS.map((moment, index) => (
        <Row
          key={moment.title}
          moment={moment}
          start={starts[index] ?? moment.at}
          index={index}
          last={index === MOMENTS.length - 1}
          open={open === index}
          early={stuck(starts, index, -STEP)}
          late={stuck(starts, index, STEP)}
          onOpen={() => setOpen(open === index ? null : index)}
          onMove={(by) => move(index, by)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { ...tight, paddingHorizontal: 24, fontFamily: fonts.serif, color: colors.onPoppy },
  under: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    marginBottom: 14,
    paddingLeft: 24,
  },
  says: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.quiet },
  undo: { minWidth: 44, minHeight: 44, justifyContent: "center", paddingHorizontal: 8 },
  undoWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    color: colors.onPoppy,
    textDecorationLine: "underline",
  },
});
