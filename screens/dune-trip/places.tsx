import { Image } from "expo-image";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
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
import { PLACES, type Place } from "./data";
import { Pill, Round } from "./parts";
import { colors, fonts, tight } from "./theme";

const STOPS = PLACES.map((_, index) => index);
const GROUNDS = PLACES.map((place) => place.ground);

type Props = {
  at: number;
  booked: string[];
  onMove: (at: number) => void;
  onOpen: () => void;
  onBack: () => void;
};

export function Places({ at, booked, onMove, onOpen, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const pager = useRef<Animated.ScrollView>(null);
  const first = useRef(at);
  const x = useSharedValue(at);
  const [tall, setTall] = useState(0);
  const place = PLACES[at] ?? PLACES[0];

  const onScroll = useAnimatedScrollHandler((event) => {
    x.set(event.contentOffset.x / width);
  });
  useAnimatedReaction(
    () => Math.round(x.get()),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(onMove, now);
    },
  );
  // Coming back from a day, the pager opens on the place you left.
  useEffect(() => {
    pager.current?.scrollTo({ x: first.current * width, animated: false });
  }, [width]);

  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(x.get(), STOPS, GROUNDS),
  }));
  const step = (by: number) => pager.current?.scrollTo({ x: (at + by) * width, animated: !still });

  return (
    <Animated.View style={[styles.page, ground]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4 }}>
        <View style={styles.bar}>
          <Round label="Back" icon={ArrowLeft} onPress={onBack} />
          <View style={{ flex: 1 }} />
          <Round label="Place before" icon={ChevronLeft} off={at === 0} onPress={() => step(-1)} />
          <Round
            label="Next place"
            icon={ChevronRight}
            off={at === PLACES.length - 1}
            onPress={() => step(1)}
          />
        </View>
        <Animated.ScrollView
          ref={pager}
          horizontal
          tabIndex={0}
          onLayout={(event) => setTall(event.nativeEvent.layout.height)}
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={onScroll}
          style={{ flexGrow: 1 }}
        >
          {PLACES.map((one, index) => (
            <Slide key={one.id} place={one} index={index} x={x} width={width} tall={tall} />
          ))}
        </Animated.ScrollView>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
        <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.facts}>
          {booked.includes(place?.id ?? "")
            ? `Booked, ${place?.leaves}`
            : `${place?.days} days on foot, €${place?.euros} each`}
        </Text>
        <Pill label="See the first day" onPress={onOpen} />
      </View>
    </Animated.View>
  );
}

type SlideProps = {
  place: Place;
  index: number;
  x: SharedValue<number>;
  width: number;
  /** Height of the pager, so the picture takes all that is left. */
  tall: number;
};

function Slide({ place, index, x, width, tall }: SlideProps) {
  const { height } = useWindowDimensions();
  const size = Math.min(width * 0.21, height * 0.12, 92);
  const drift = useAnimatedStyle(() => ({
    transform: [{ translateX: (x.get() - index) * width * 0.18 }],
  }));
  return (
    <View style={[styles.slide, { width, minHeight: tall }]}>
      <Text
        role="heading"
        maxFontSizeMultiplier={1.05}
        style={[styles.name, { fontSize: size, lineHeight: size * 1.12 }]}
      >
        {place.name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.line}>
        {place.line}
      </Text>
      <View style={[styles.frame, { minHeight: height * 0.3 }]}>
        <Animated.View style={[styles.picture, drift]}>
          <Image
            source={place.picture}
            alt=""
            contentFit="cover"
            contentPosition={{ left: place.focus, top: "50%" }}
            style={{ flex: 1 }}
          />
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  bar: { flexDirection: "row", paddingHorizontal: 12 },
  slide: { paddingHorizontal: 24 },
  name: { ...tight, fontFamily: fonts.light, letterSpacing: -3, color: colors.ink },
  line: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.ink,
  },
  frame: { flex: 1, marginTop: 20, overflow: "hidden", borderRadius: 36 },
  // Wider than its frame: the spare sides are what it drifts into.
  picture: { position: "absolute", top: 0, bottom: 0, left: "-18%", right: "-18%" },
  foot: { gap: 14, paddingHorizontal: 24, paddingTop: 18 },
  facts: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.ink },
});
