import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Carousel } from "./carousel";
import { FILMS, long } from "./data";
import { Main } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  pick: { film: number; show: number };
  onFilm: (index: number) => void;
  onShow: (index: number) => void;
  onNext: () => void;
};

export function Films({ pick, onFilm, onShow, onNext }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const film = FILMS[pick.film];
  // The poster takes what the words and buttons leave.
  const room = height - insets.top - Math.max(insets.bottom, 14) - 282;
  const tall = Math.min(Math.max(room, 220), width * 1.14);
  const wide = Math.min(width * 0.84, tall * 0.8);

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 8 }]}
      >
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.heading}>
          Tonight
        </Text>
        <Carousel page={width} width={wide} height={tall} index={pick.film} onIndex={onFilm} />
        {film && (
          <>
            <Text aria-live="polite" style={styles.about}>
              {film.kind}, {long(film.minutes)}
            </Text>
            <View role="radiogroup" aria-label="Time" style={styles.shows}>
              {film.shows.map((show, index) => {
                const on = index === pick.show;
                return (
                  <Pressable
                    key={show.time}
                    role="radio"
                    aria-checked={on}
                    aria-label={`${show.time}, hall ${show.hall}`}
                    onPress={() => onShow(index)}
                    style={({ pressed }) => [
                      styles.show,
                      on && styles.showOn,
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.time, on && { color: colors.ink }]}
                    >
                      {show.time}
                    </Text>
                    <Text
                      maxFontSizeMultiplier={1.2}
                      style={[styles.hall, on && { color: colors.ink }]}
                    >
                      Hall {show.hall}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Main label="Choose seats" onPress={onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.plum },
  content: { flexGrow: 1, paddingBottom: 8 },
  heading: {
    ...tight,
    marginBottom: 10,
    paddingHorizontal: 24,
    fontFamily: fonts.poster,
    fontSize: 38,
    lineHeight: 44,
    textTransform: "uppercase",
    color: colors.cream,
  },
  about: {
    ...tight,
    marginTop: 14,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    textAlign: "center",
    color: colors.muted,
  },
  shows: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 24,
  },
  show: {
    flex: 1,
    maxWidth: 130,
    minHeight: 66,
    alignItems: "center",
    justifyContent: "center",
    gap: 1,
    borderWidth: 1.5,
    borderColor: colors.seat,
    borderRadius: 18,
  },
  showOn: { backgroundColor: colors.cream, borderColor: colors.cream },
  time: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 20,
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
  hall: { ...tight, fontFamily: fonts.body, fontSize: 14.5, color: colors.muted },
  foot: { paddingHorizontal: 24, paddingTop: 10 },
});
