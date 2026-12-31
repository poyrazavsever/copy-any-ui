import { Image } from "expo-image";
import { useRef, useState } from "react";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import type { Story } from "./data";
import { ReadBar } from "./read-bar";
import { colors, fonts, tight } from "./theme";

const SIZES = [17, 20, 24];

type Props = {
  story: Story;
  saved: boolean;
  /** Which of the three text sizes; kept for every story. */
  size: number;
  onSize: (size: number) => void;
  onSave: () => void;
  onRead: () => void;
  onBack: () => void;
};

export function Article({ story, saved, size, onSize, onSave, onRead, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [left, setLeft] = useState(story.minutes);
  const part = useSharedValue(0);
  const type = SIZES[size] ?? SIZES[0];
  const title = Math.min(width * 0.1, 46);

  // A story that fits on the screen never scrolls: seeing it is reading it.
  const tall = useRef({ page: 0, text: 0 });
  const measure = (size: { page?: number; text?: number }) => {
    tall.current = { ...tall.current, ...size };
    const { page, text } = tall.current;
    if (page > 0 && text > 0 && text <= page) part.set(1);
  };

  const onScroll = useAnimatedScrollHandler((event) => {
    const way = event.contentSize.height - event.layoutMeasurement.height;
    part.set(way > 0 ? Math.min(1, Math.max(0, event.contentOffset.y / way)) : 1);
  });
  // Only whole minutes come back to React, the line itself never leaves the UI thread.
  const reach = (minutes: number) => {
    setLeft(minutes);
    if (minutes === 0) onRead();
  };
  useAnimatedReaction(
    () => (part.get() > 0.97 ? 0 : Math.max(1, Math.ceil((1 - part.get()) * story.minutes))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(reach, now);
    },
  );

  return (
    <View style={styles.page}>
      <Animated.ScrollView
        onLayout={(event) => measure({ page: event.nativeEvent.layout.height })}
        onContentSizeChange={(_, text) => measure({ text })}
        onScroll={onScroll}
        scrollEventThrottle={16}
        tabIndex={0}
        contentContainerStyle={{ paddingTop: insets.top + 28, paddingBottom: 56 }}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.06 }]}
        >
          {story.title}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.intro}>
          {story.intro}
        </Text>
        <View style={styles.rule} />
        {story.text.map((paragraph, at) => (
          <View key={paragraph}>
            <Text style={[styles.text, { fontSize: type, lineHeight: Math.round(type * 1.52) }]}>
              {paragraph}
            </Text>
            {at === 0 && story.picture && (
              <Image
                source={story.picture.source}
                alt={story.picture.about}
                contentFit="cover"
                style={{
                  width,
                  height: Math.min(width / story.picture.ratio, height * 0.6),
                  marginTop: 8,
                  marginBottom: 28,
                }}
              />
            )}
          </View>
        ))}
        <View style={styles.stop} />
      </Animated.ScrollView>

      <ReadBar
        part={part}
        left={left}
        title={story.title}
        saved={saved}
        size={size}
        sizes={SIZES.length}
        onSize={onSize}
        onSave={onSave}
        onBack={onBack}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.bone },
  title: {
    ...tight,
    paddingHorizontal: 20,
    fontFamily: fonts.display,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  intro: {
    ...tight,
    marginTop: 16,
    paddingHorizontal: 20,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.muted,
  },
  rule: { width: 48, height: 4, margin: 20, marginVertical: 26, backgroundColor: colors.blue },
  text: {
    ...tight,
    marginBottom: 20,
    paddingHorizontal: 20,
    fontFamily: fonts.read,
    color: colors.ink,
  },
  stop: { width: 14, height: 14, marginLeft: 20, marginTop: 4, backgroundColor: colors.blue },
});
