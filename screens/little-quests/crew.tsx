import { Image } from "expo-image";
import { useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  interpolate,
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
import { CREW, type Mate, type MateId } from "./data";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

const STOPS = CREW.map((_, index) => index);
const GROUNDS = CREW.map((mate) => mate.ground);

/** Swipe through the crew: the whole page takes on the colour of whoever is in front. */
export function Crew({ picked, onPick }: { picked: MateId; onPick: (id: MateId) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const first = Math.max(
    0,
    CREW.findIndex((mate) => mate.id === picked),
  );
  const [shown, setShown] = useState(first);
  const row = useRef<ScrollViewInstance>(null);
  // Where the row stands, counted in characters: 1.5 is half-way between the second and the third.
  const at = useSharedValue(first);

  const onScroll = useAnimatedScrollHandler((event) => {
    at.set(event.contentOffset.x / width);
  });
  useAnimatedReaction(
    () => Math.max(0, Math.min(CREW.length - 1, Math.round(at.get()))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setShown, now);
    },
  );
  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(at.get(), STOPS, GROUNDS),
  }));

  const mate = CREW[shown] ?? CREW[0];
  if (!mate) return null;
  const show = (index: number) => row.current?.scrollTo({ x: index * width, animated: !still });

  return (
    <Animated.View style={[styles.fill, ground]}>
      <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.title}>
          Who walks with you?
        </Text>
        <View style={styles.stage}>
          <Animated.ScrollView
            ref={row}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={onScroll}
            onLayout={() => row.current?.scrollTo({ x: shown * width, animated: false })}
            style={styles.row}
          >
            {CREW.map((one, index) => (
              <Figure key={one.id} mate={one} index={index} at={at} still={still} />
            ))}
          </Animated.ScrollView>
        </View>

        <View style={styles.foot}>
          <View aria-live="polite">
            <Text
              maxFontSizeMultiplier={1.15}
              style={[styles.name, { fontSize: Math.min(64, height * 0.076) }]}
            >
              {mate.name}
            </Text>
            <Text style={styles.about}>{mate.about}</Text>
          </View>
          <View role="radiogroup" aria-label="Crew" style={styles.dots}>
            {CREW.map((one, index) => (
              <Pressable
                key={one.id}
                role="radio"
                aria-label={one.name}
                aria-checked={index === shown}
                onPress={() => show(index)}
                style={styles.dotBox}
              >
                <View style={[styles.dot, index === shown && styles.dotOn]} />
              </Pressable>
            ))}
          </View>
          <MainButton
            label={mate.id === picked ? `Keep walking with ${mate.name}` : `Go with ${mate.name}`}
            onPress={() => onPick(mate.id)}
          />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function Figure({
  mate,
  index,
  at,
  still,
}: {
  mate: Mate;
  index: number;
  at: SharedValue<number>;
  still: boolean;
}) {
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.94, height * (height < 640 ? 0.4 : 0.46));
  const lean = useAnimatedStyle(() => {
    const off = still ? 0 : at.get() - index;
    return {
      transform: [
        { rotate: `${interpolate(off, [-1, 0, 1], [10, 0, -10])}deg` },
        { scale: interpolate(Math.abs(off), [0, 1], [1, 0.72], "clamp") },
      ],
    };
  });
  return (
    <View style={[styles.figure, { width }]}>
      <Animated.View style={[{ transformOrigin: "50% 100%" }, lean]}>
        <Image
          source={mate.picture}
          alt={mate.name}
          contentFit="contain"
          contentPosition="bottom"
          style={{ width: size, height: size }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: { flexGrow: 1 },
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.medium,
    fontSize: 22,
    lineHeight: 30,
    color: colors.cream,
  },
  stage: { flexGrow: 1, justifyContent: "flex-end" },
  row: { flexGrow: 0 },
  figure: { alignItems: "center", justifyContent: "flex-end" },
  foot: { paddingHorizontal: 24, paddingBottom: 20 },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -2.4, color: colors.cream },
  about: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.cream },
  dots: { flexDirection: "row", marginLeft: -8, marginVertical: 6 },
  dotBox: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: colors.cream },
  dotOn: { width: 28, backgroundColor: colors.cream },
});
