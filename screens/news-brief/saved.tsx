import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { minutes, minutesOf, STORIES } from "./data";
import { Heads, SaveButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  saved: string[];
  onOpen: (id: string) => void;
  onSave: (id: string) => void;
  onToday: () => void;
};

export function Saved({ saved, onOpen, onSave, onToday }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  // A story you take off the list stays in its place until you leave, so a slip is easy to undo.
  const [shown] = useState(saved);
  const side = Math.min(132, width * 0.32);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + 8,
        paddingBottom: insets.bottom + 40,
      }}
    >
      <Heads page="saved" onPage={(page) => page === "today" && onToday()} />
      <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.count}>
        {saved.length === 0 ? "Nothing kept" : `${minutes(minutesOf(saved))} of reading`}
      </Text>

      {shown.map((id) => {
        const story = STORIES.find((one) => one.id === id);
        if (!story) return null;
        const on = saved.includes(id);
        return (
          <View key={id} style={styles.row}>
            <Pressable
              role="button"
              aria-label={`${story.title}, ${minutes(story.minutes)}`}
              onPress={() => onOpen(id)}
              style={({ pressed }) => [
                styles.story,
                !on && { opacity: 0.45 },
                pressed && { opacity: 0.5 },
              ]}
            >
              {story.picture ? (
                <Image
                  source={story.picture.source}
                  alt=""
                  contentFit="cover"
                  style={{ width: side, height: side }}
                />
              ) : (
                <View style={[styles.plain, { width: side, height: side }]}>
                  <Text maxFontSizeMultiplier={1} style={styles.letter}>
                    {story.title.replace("The ", "").charAt(0)}
                  </Text>
                </View>
              )}
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.2} style={styles.title}>
                  {story.title}
                </Text>
                <Text maxFontSizeMultiplier={1.3} style={styles.time}>
                  {minutes(story.minutes)}
                </Text>
              </View>
            </Pressable>
            <SaveButton saved={on} title={story.title} onPress={() => onSave(id)} />
          </View>
        );
      })}
      {shown.length === 0 && (
        <Text maxFontSizeMultiplier={1.3} style={styles.empty}>
          Stories you mark for later wait here.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bone },
  count: {
    ...tight,
    marginBottom: 14,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  row: { flexDirection: "row", alignItems: "flex-start", marginBottom: 22, paddingRight: 8 },
  story: { flex: 1, flexDirection: "row", gap: 16 },
  plain: { alignItems: "center", justifyContent: "center", backgroundColor: colors.blue },
  letter: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 76,
    lineHeight: 92,
    color: colors.onBlue,
  },
  words: { flex: 1, paddingTop: 8 },
  title: {
    ...tight,
    fontFamily: fonts.title,
    fontSize: 21,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  time: { ...tight, marginTop: 8, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  empty: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.title,
    fontSize: 26,
    lineHeight: 32,
    color: colors.ink,
  },
});
