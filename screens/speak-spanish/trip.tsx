import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type PictureName, SCENES } from "./data";
import { Button, Tabs } from "./parts";
import { Picture } from "./pictures";
import { colors, fonts, tight } from "./theme";

type Props = { done: PictureName[]; onOpen: (id: PictureName) => void; onWords: () => void };

/** The next scene as a poster, then all ten along the line of the journey. */
export function Trip({ done, onOpen, onWords }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const ahead = SCENES.find((scene) => !done.includes(scene.id));
  const scene = ahead ?? SCENES[SCENES.length - 1];
  const size = Math.min(width * 0.136, height * 0.076, 64);
  const picture = Math.min(width * 0.62, height * 0.33);

  return (
    <View style={styles.page}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {scene && (
          <View style={[styles.poster, { paddingTop: insets.top + 20, minHeight: height * 0.56 }]}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.15}
              style={[styles.title, { fontSize: size, lineHeight: size * 1.06 }]}
            >
              {ahead ? scene.name : "All ten done"}
            </Text>
            <Text maxFontSizeMultiplier={1.4} style={styles.goal}>
              {ahead ? scene.goal : "You can say it all. Have a good trip."}
            </Text>
            <View style={{ flex: 1, minHeight: picture * 0.9 }} />
            <View style={[styles.picture, { right: -picture * 0.12, bottom: -picture * 0.07 }]}>
              <Picture name={scene.id} size={picture} />
            </View>
            <View style={styles.start}>
              <Button
                label={ahead ? "Start" : "Again"}
                fill={colors.white}
                color={colors.cobalt}
                onPress={() => onOpen(scene.id)}
              />
            </View>
          </View>
        )}

        <Text role="heading" aria-level={2} style={styles.count}>
          {done.length} of {SCENES.length} scenes done
        </Text>
        <View style={styles.list}>
          {SCENES.map((one, index) => {
            const over = done.includes(one.id);
            const now = one.id === ahead?.id;
            const nextOver = done.includes(SCENES[index + 1]?.id ?? one.id);
            return (
              <Pressable
                key={one.id}
                role="button"
                aria-label={`${one.name}, ${over ? "done" : now ? "next" : "ahead"}`}
                onPress={() => onOpen(one.id)}
                style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
              >
                {index < SCENES.length - 1 && (
                  <View
                    style={[
                      styles.line,
                      over && (nextOver || SCENES[index + 1]?.id === ahead?.id) && styles.lineDone,
                    ]}
                  />
                )}
                <View style={[styles.stop, over && styles.stopDone, now && styles.stopNow]}>
                  {over ? (
                    <Check size={17} strokeWidth={3.4} color={colors.white} />
                  ) : (
                    <Text
                      maxFontSizeMultiplier={1}
                      style={[styles.number, now && { color: colors.white }]}
                    >
                      {index + 1}
                    </Text>
                  )}
                </View>
                <Text style={styles.name}>{one.name}</Text>
                <Text style={styles.spanish}>{one.es}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <Tabs open="trip" onOther={onWords} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  poster: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    overflow: "hidden",
    backgroundColor: colors.cobalt,
  },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -1.6, color: colors.white },
  goal: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 27,
    color: colors.onCobalt,
  },
  picture: { position: "absolute" },
  start: { position: "absolute", left: 24, bottom: 24 },
  count: {
    ...tight,
    marginTop: 30,
    marginBottom: 10,
    paddingHorizontal: 24,
    fontFamily: fonts.heavy,
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: colors.ink,
  },
  list: { paddingHorizontal: 24, paddingBottom: 20 },
  row: { flexDirection: "row", alignItems: "center", minHeight: 62, gap: 14 },
  line: {
    position: "absolute",
    left: 14,
    top: "50%",
    width: 4,
    height: "100%",
    backgroundColor: colors.line,
  },
  lineDone: { backgroundColor: colors.chilli },
  stop: {
    zIndex: 1,
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    backgroundColor: colors.line,
  },
  stopDone: { backgroundColor: colors.chilli },
  stopNow: { backgroundColor: colors.cobalt },
  number: { ...tight, fontFamily: fonts.heavy, fontSize: 15, color: colors.ink },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
  spanish: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
});
