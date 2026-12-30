import { ArrowLeft } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolateColor,
  type SharedValue,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import type { Moment, Place } from "./data";
import { Land } from "./land";
import { Pill, Round } from "./parts";
import { colors, fonts, hours, tight } from "./theme";

/** The words change from dark to light only once the sky is dark enough to carry them. */
const TEXT_STOPS = [0, 1, 2, 3.42, 3.58];

type Props = { place: Place; booked: boolean; onBook: () => void; onBack: () => void };

export function Day({ place, booked, onBook, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const still = useReducedMotion();
  const scroller = useRef<Animated.ScrollView>(null);
  const [now, setNow] = useState(0);
  const y = useSharedValue(0);
  const low = height < 640;

  const onScroll = useAnimatedScrollHandler((event) => {
    y.set(event.contentOffset.y / height);
  });
  useAnimatedReaction(
    () => Math.round(y.get()),
    (at, before) => {
      if (before !== null && at !== before) scheduleOnRN(setNow, at);
    },
  );
  const word = useAnimatedStyle(() => ({
    color: interpolateColor(y.get(), TEXT_STOPS, hours.text),
  }));

  return (
    <View style={styles.page}>
      <Land y={y} />
      <Animated.ScrollView
        ref={scroller}
        pagingEnabled
        tabIndex={0}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        style={StyleSheet.absoluteFill}
      >
        {place.day.map((moment, index) => (
          <Hour
            key={moment.time}
            moment={moment}
            index={index}
            y={y}
            top={insets.top + (low ? 60 : 84)}
          />
        ))}
      </Animated.ScrollView>

      <View style={[styles.bar, { top: insets.top + 4 }]}>
        <Round label="Back" icon={ArrowLeft} color={hours.text[now]} onPress={onBack} />
        <Animated.Text role="heading" maxFontSizeMultiplier={1.3} style={[styles.title, word]}>
          First day at {place.name}
        </Animated.Text>
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <View role="tablist" aria-label="Hours" style={styles.hours}>
          {place.day.map((moment, index) => (
            <Pressable
              key={moment.time}
              role="tab"
              aria-label={`${moment.time}, ${moment.title}`}
              aria-selected={index === now}
              onPress={() => scroller.current?.scrollTo({ y: index * height, animated: !still })}
              style={styles.hour}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.hourWord}>
                {moment.time}
              </Text>
              <View style={[styles.mark, index === now && { opacity: 1 }]} />
            </Pressable>
          ))}
        </View>
        <Pill
          light
          label={booked ? `Booked, ${place.leaves}` : `Book ${place.days} days, €${place.euros}`}
          onPress={onBook}
        />
      </View>
    </View>
  );
}

type HourProps = { moment: Moment; index: number; y: SharedValue<number>; top: number };

function Hour({ moment, index, y, top }: HourProps) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.3, height * 0.15, 128);
  const near = useAnimatedStyle(() => ({
    opacity: Math.max(0, 1 - Math.abs(y.get() - index) * 2.6),
  }));
  const color = { color: hours.text[index] };
  return (
    <Animated.View style={[styles.moment, { height, paddingTop: top }, near]}>
      <Text
        maxFontSizeMultiplier={1}
        style={[styles.time, color, { fontSize: size, lineHeight: size * 1.1 }]}
      >
        {moment.time}
      </Text>
      <Text role="heading" maxFontSizeMultiplier={1.2} style={[styles.name, color]}>
        {moment.title}
      </Text>
      <Text maxFontSizeMultiplier={1.2} style={[styles.text, color]}>
        {moment.text}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: {
    position: "absolute",
    left: 12,
    right: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  title: { ...tight, flex: 1, fontFamily: fonts.medium, fontSize: 18 },
  moment: { paddingHorizontal: 24 },
  time: { ...tight, marginLeft: -4, fontFamily: fonts.light, letterSpacing: -5 },
  name: { ...tight, marginTop: 4, fontFamily: fonts.medium, fontSize: 28, lineHeight: 34 },
  text: {
    ...tight,
    maxWidth: 310,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
  },
  foot: { position: "absolute", left: 0, right: 0, bottom: 0, gap: 14, paddingHorizontal: 24 },
  hours: { flexDirection: "row", justifyContent: "space-between", marginHorizontal: -6 },
  hour: { minWidth: 52, minHeight: 48, alignItems: "center", justifyContent: "center", gap: 6 },
  hourWord: { ...tight, fontFamily: fonts.medium, fontSize: 16, color: colors.cream },
  mark: { width: 28, height: 3, borderRadius: 2, backgroundColor: colors.cream, opacity: 0 },
});
