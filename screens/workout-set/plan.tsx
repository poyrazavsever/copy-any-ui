import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Exercise, PLAN, PLAN_NAME, PLAN_TEXT } from "./data";
import { BlockButton, Squares } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  done: number[];
  current: number;
  onOpen: (index: number) => void;
  onReset: () => void;
};

export function Plan({ done, current, onOpen, onReset }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.2, height * 0.105, 84);
  const over = PLAN.every((exercise, index) => done[index] >= exercise.sets);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.grow}>
        <View style={[styles.top, { paddingTop: insets.top + (height < 640 ? 8 : 18) }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.05 }]}
          >
            {over ? "All done" : PLAN_NAME}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={styles.text}>
            {over ? "Every set is in. Go and drink some water." : PLAN_TEXT}
          </Text>
        </View>
        {PLAN.map((exercise, index) => (
          <Strip
            key={exercise.id}
            exercise={exercise}
            done={done[index]}
            now={index === current && !over}
            onPress={() => onOpen(index)}
          />
        ))}
      </ScrollView>
      <View style={{ paddingBottom: insets.bottom, backgroundColor: colors.orange }}>
        <BlockButton
          label={over ? "Start over" : `Start set ${done[current] + 1}`}
          color={colors.orange}
          onPress={over ? onReset : () => onOpen(current)}
        />
      </View>
    </View>
  );
}

type StripProps = { exercise: Exercise; done: number; now: boolean; onPress: () => void };

/** One exercise as a band of photo from edge to edge. The one you are on is taller. */
function Strip({ exercise, done, now, onPress }: StripProps) {
  const { name, photo, sets, reps } = exercise;
  const { width } = useWindowDimensions();
  const finished = done >= sets;
  return (
    <Pressable
      role="button"
      aria-label={`${name}, ${done} of ${sets} sets done`}
      aria-disabled={finished}
      disabled={finished}
      onPress={onPress}
      style={({ pressed }) => [styles.strip, now && styles.now, pressed && { opacity: 0.85 }]}
    >
      <Image alt="" source={photo} contentFit="cover" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.shade }]} />
      <View style={styles.words}>
        <Text
          maxFontSizeMultiplier={1.2}
          style={[
            styles.name,
            now && styles.nameNow,
            now && { fontSize: Math.min(width * 0.098, 42) },
          ]}
        >
          {name}
        </Text>
        <Text maxFontSizeMultiplier={1.2} style={styles.sets}>
          {finished ? "Done" : `${sets} sets of ${reps}`}
        </Text>
      </View>
      <Squares sets={sets} done={done} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  grow: { flexGrow: 1 },
  top: { paddingHorizontal: 20, paddingBottom: 18 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1, color: colors.ink },
  text: { ...tight, fontFamily: fonts.body, fontSize: 20, lineHeight: 26, color: colors.muted },
  strip: {
    flexGrow: 1,
    minHeight: 76,
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 12,
    padding: 16,
    paddingHorizontal: 20,
    overflow: "hidden",
    backgroundColor: colors.dark,
  },
  now: { flexGrow: 2.6, minHeight: 100 },
  words: { flex: 1 },
  name: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 27,
    lineHeight: 31,
    color: colors.onDark,
  },
  nameNow: { fontFamily: fonts.display, lineHeight: 46 },
  sets: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 22, color: colors.onDark },
});
