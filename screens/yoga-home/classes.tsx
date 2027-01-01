import { Image } from "expo-image";
import { ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLASSES, type YogaClass } from "./data";
import { colors, fonts, tight } from "./theme";

/** One class for today, large, and one each for when you have less time or more. */
export function Classes({ onOpen }: { onOpen: (one: YogaClass) => void }) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [today, ...others] = CLASSES;

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }}
    >
      <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
        Tonight at home
      </Text>
      {today && (
        <Pressable
          role="button"
          aria-label={`${today.name}, ${today.minutes} minutes`}
          onPress={() => onOpen(today)}
          style={({ pressed }) => pressed && { opacity: 0.85 }}
        >
          <Image
            source={today.photo}
            alt=""
            contentFit="cover"
            contentPosition="top"
            style={[styles.photo, { height: Math.max(height * 0.35, 220) }]}
          />
          <View style={styles.today}>
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                {today.name}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.about}>
                {today.minutes} minutes, {today.poses.length} poses
              </Text>
            </View>
            <View style={styles.go}>
              <ArrowRight size={26} strokeWidth={1.5} color={colors.white} />
            </View>
          </View>
        </Pressable>
      )}

      <View style={styles.list}>
        {others.map((one) => (
          <Pressable
            key={one.id}
            role="button"
            aria-label={`${one.name}, ${one.minutes} minutes`}
            onPress={() => onOpen(one)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.5 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.minutes}>
              {one.minutes}
            </Text>
            <View style={styles.words}>
              <Text maxFontSizeMultiplier={1.3} style={styles.rowName}>
                {one.name}
              </Text>
              <Text maxFontSizeMultiplier={1.3} style={styles.about}>
                minutes, {one.poses.length} poses
              </Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: {
    ...tight,
    paddingHorizontal: 24,
    paddingBottom: 20,
    fontFamily: fonts.light,
    fontSize: 38,
    lineHeight: 46,
    letterSpacing: -0.8,
    color: colors.ink,
  },
  photo: { marginLeft: 24, backgroundColor: colors.eucalyptus },
  today: { flexDirection: "row", alignItems: "flex-start", paddingLeft: 24 },
  words: { flex: 1, gap: 1 },
  name: {
    ...tight,
    paddingTop: 18,
    fontFamily: fonts.body,
    fontSize: 25,
    lineHeight: 31,
    color: colors.ink,
  },
  about: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 23, color: colors.muted },
  /** Hangs on the corner of the photo. */
  go: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.clay,
  },
  list: { marginTop: 18, paddingHorizontal: 24 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 88,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  minutes: {
    ...tight,
    width: 94,
    fontFamily: fonts.light,
    fontSize: 54,
    lineHeight: 62,
    color: colors.clay,
  },
  rowName: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 26,
    color: colors.ink,
  },
});
