import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { STORIES } from "./data";
import { Scene, SKY } from "./scene";
import { colors, fonts, tight } from "./theme";

/** Three landscapes. The longer the story, the taller its picture. */
export function Shelf({ onOpen }: { onOpen: (index: number) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.2}
        style={[styles.ask, { marginTop: insets.top + 14 }]}
      >
        How long is tonight?
      </Text>
      {STORIES.map(({ id, title, minutes }, index) => (
        <Pressable
          key={id}
          role="button"
          aria-label={`${title}, ${minutes} minutes`}
          onPress={() => onOpen(index)}
          style={({ pressed }) => [
            styles.story,
            { flexGrow: minutes, minHeight: minutes * 23, backgroundColor: SKY[id] },
            pressed && { opacity: 0.8 },
          ]}
        >
          <View style={StyleSheet.absoluteFill}>
            <Scene place={id} only="land" shelf />
          </View>
          <View style={StyleSheet.absoluteFill}>
            <Scene place={id} only="light" shelf />
          </View>
          <Text maxFontSizeMultiplier={1.1} style={styles.minutes}>
            {minutes} minutes
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.title}>
            {title}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  ask: {
    ...tight,
    paddingHorizontal: 22,
    paddingBottom: 18,
    fontFamily: fonts.strong,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.6,
    color: colors.cream,
  },
  story: { flexBasis: 0, overflow: "hidden", paddingHorizontal: 22, paddingTop: 14 },
  minutes: { ...tight, fontFamily: fonts.strong, fontSize: 22, lineHeight: 28, color: colors.lamp },
  title: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.cream },
});
