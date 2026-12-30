import { Image } from "expo-image";
import { ArrowLeft, Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PLACE, WALKS, type Walk } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

const MARGIN = 20;

type Props = { walk: string; onWalk: (id: string) => void; onPack: () => void; onBack: () => void };

export function PlacePage({ walk, onWalk, onPack, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const low = height < 640;
  const tall = height * (low ? 0.4 : 0.5);
  /** Scrolling this far turns the full photo into a framed one. */
  const range = tall * 0.34;
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    y.set(event.contentOffset.y);
  });

  // The top edge stays on the screen while the bottom edge comes up; the sides move in.
  const frame = useAnimatedStyle(() => {
    if (still) return { top: 0, left: 0, right: 0, borderRadius: 0 };
    const part = interpolate(y.get(), [0, range], [0, 1], "clamp");
    return {
      top: Math.min(Math.max(y.get(), 0), range) + part * insets.top,
      left: part * MARGIN,
      right: part * MARGIN,
      borderRadius: part * 22,
    };
  });
  // The picture itself never changes size, only the window onto it.
  const picture = useAnimatedStyle(() => {
    const part = still ? 0 : interpolate(y.get(), [0, range], [0, 1], "clamp");
    return {
      transform: [
        { translateX: -part * MARGIN },
        { translateY: still ? 0 : -part * (range + insets.top) * 0.55 },
      ],
    };
  });

  return (
    <View style={styles.page}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 12 }}
      >
        <View style={{ height: tall }}>
          <Animated.View style={[styles.frame, frame]}>
            <Animated.View style={[{ width, height: tall }, picture]}>
              <Image
                source={PLACE.picture}
                alt=""
                contentFit="cover"
                contentPosition={{ left: "62%", top: "50%" }}
                style={{ flex: 1 }}
              />
            </Animated.View>
          </Animated.View>
        </View>

        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.name}>
            {PLACE.name}
          </Text>
          <Text style={styles.dates}>{PLACE.dates}</Text>
          <View style={styles.facts}>
            {PLACE.facts.map((fact) => (
              <View key={fact.word} style={styles.fact}>
                <Text maxFontSizeMultiplier={1.2} style={styles.value}>
                  {fact.value}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.word}>
                  {fact.word}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.text}>{PLACE.text}</Text>

          <Text role="heading" style={styles.heading}>
            Pick your walk
          </Text>
          <View role="radiogroup" aria-label="Walk">
            {WALKS.map((one) => (
              <WalkRow
                key={one.id}
                walk={one}
                on={one.id === walk}
                onPress={() => onWalk(one.id)}
              />
            ))}
          </View>
        </View>
      </Animated.ScrollView>

      <Pressable
        role="button"
        aria-label="Back"
        onPress={onBack}
        style={({ pressed }) => [
          styles.back,
          { top: insets.top + 10 },
          pressed && { opacity: 0.8 },
        ]}
      >
        <ArrowLeft size={24} color={colors.ink} />
      </Pressable>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) + 4 }]}>
        <Button label="Pack for three days" onPress={onPack} />
      </View>
    </View>
  );
}

function WalkRow({ walk, on, onPress }: { walk: Walk; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      onPress={onPress}
      style={({ pressed }) => [styles.walk, pressed && { opacity: 0.7 }]}
    >
      <Image source={walk.picture} alt="" contentFit="cover" style={styles.thumb} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={styles.walkName}>{walk.name}</Text>
        <Text style={styles.word}>{walk.facts}</Text>
      </View>
      <View style={[styles.tick, on && styles.ticked]}>
        {on && <Check size={18} strokeWidth={2.6} color={colors.onForest} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.mist },
  frame: { position: "absolute", bottom: 0, overflow: "hidden" },
  words: { paddingHorizontal: 24, paddingTop: 20 },
  name: {
    ...tight,
    fontFamily: fonts.title,
    fontSize: 54,
    lineHeight: 58,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  dates: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 24, color: colors.muted },
  facts: { flexDirection: "row", gap: 12, marginTop: 22 },
  fact: { flex: 1, gap: 2 },
  value: { ...tight, fontFamily: fonts.bold, fontSize: 24, lineHeight: 30, color: colors.ink },
  word: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  text: {
    ...tight,
    marginTop: 22,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 27,
    color: colors.ink,
  },
  heading: {
    ...tight,
    marginTop: 32,
    marginBottom: 8,
    fontFamily: fonts.title,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  walk: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 8 },
  thumb: { width: 92, height: 92, borderRadius: 14 },
  walkName: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  tick: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.muted,
    borderRadius: 15,
  },
  ticked: { backgroundColor: colors.forest, borderColor: colors.forest },
  back: {
    position: "absolute",
    left: 28,
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mist,
    borderRadius: 14,
  },
  foot: { paddingHorizontal: 24, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
});
