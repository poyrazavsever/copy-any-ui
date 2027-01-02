import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { useEffect } from "react";
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolateColor,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { type Item, NAMES } from "./data";
import { Letter } from "./parts";
import { colors, fonts, tight } from "./theme";

const TALL = 66;
const EASE = Easing.out(Easing.cubic);

type Props = {
  item: Item;
  /** 1 while this aisle is the green one. */
  lit: SharedValue<number>;
  /** Just added: it drops into its place. */
  fresh: boolean;
  onDone: (done: boolean) => void;
};

/** One thing to get. The finger draws the line through the word; a tap draws it for you. */
export function Line({ item, lit, fresh, onDone }: Props) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const size = Math.min(width * 0.082, 34);
  const wide = Math.min(width * 0.19, 78);
  const { done } = item;
  const struck = useSharedValue(done ? 1 : 0);
  const from = useSharedValue(0);
  /** How wide the word is, so the line keeps up with the finger. */
  const word = useSharedValue(160);
  const drop = useSharedValue(fresh && !still ? 0 : 1);

  useEffect(() => {
    struck.set(still ? Number(done) : withTiming(Number(done), { duration: 240, easing: EASE }));
  }, [done, still, struck]);
  useEffect(() => {
    drop.set(still ? 1 : withSpring(1, { stiffness: 190, damping: 19 }));
  }, [still, drop]);

  const mark = (to: boolean) => {
    if (Platform.OS !== "web") void Haptics.selectionAsync();
    onDone(to);
  };

  /** 1 from the first move until the next touch, so a swipe never ends as a tap too. */
  const dragged = useSharedValue(0);
  const pan = usePanGesture({
    // Only a clear move sideways; up and down belongs to the list.
    activeOffsetX: [-12, 12],
    failOffsetY: [-12, 12],
    onBegin: () => {
      "worklet";
      dragged.set(0);
    },
    onActivate: () => {
      "worklet";
      dragged.set(1);
      from.set(struck.get());
    },
    onUpdate: (event) => {
      "worklet";
      struck.set(Math.min(1, Math.max(0, from.get() + event.translationX / word.get())));
    },
    onDeactivate: (event) => {
      "worklet";
      const fast = Math.abs(event.velocityX) > 700;
      const to = fast ? event.velocityX > 0 : struck.get() > 0.5;
      struck.set(withTiming(to ? 1 : 0, { duration: 180, easing: EASE }));
      if (to !== done) scheduleOnRN(mark, to);
    },
  });

  const place = useAnimatedStyle(() => ({
    height: TALL * Math.min(1, drop.get()),
    opacity: Math.min(1, drop.get() * 1.4),
    transform: [{ translateY: (drop.get() - 1) * 44 }],
  }));
  const ink = useAnimatedStyle(() => ({
    color: interpolateColor(lit.get(), [0, 1], [colors.ink, colors.white]),
    opacity: 1 - struck.get() * 0.28,
  }));
  const strike = useAnimatedStyle(() => ({ transform: [{ scaleX: struck.get() }] }));
  const food = useAnimatedStyle(() => ({ opacity: 1 - struck.get() * 0.5 }));

  const many = item.count > 1 ? `, ${item.count}` : "";
  return (
    <Animated.View style={place}>
      <GestureDetector gesture={pan}>
        <View>
          <Pressable
            role="checkbox"
            aria-checked={done}
            aria-label={`${item.name}${many}, added by ${NAMES[item.by]}`}
            onPress={() => !dragged.get() && mark(!done)}
            style={styles.line}
          >
            <View
              style={styles.words}
              onLayout={(event) => word.set(Math.max(80, event.nativeEvent.layout.width))}
            >
              <Animated.Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
                style={[styles.name, { fontSize: size, lineHeight: size * 1.25 }, ink]}
              >
                {item.name}
              </Animated.Text>
              <Animated.View style={[styles.strike, strike]} />
            </View>
            {item.count > 1 && (
              <Animated.Text maxFontSizeMultiplier={1.15} style={[styles.count, ink]}>
                {item.count}
              </Animated.Text>
            )}
            <View style={styles.room} />
            {item.picture && (
              <Animated.View style={food}>
                <Image
                  source={item.picture}
                  alt=""
                  contentFit="contain"
                  style={[styles.food, { width: wide }]}
                />
              </Animated.View>
            )}
            <Letter who={item.by} size={30} />
          </Pressable>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  line: { height: TALL, flexDirection: "row", alignItems: "center", gap: 10 },
  words: { flexShrink: 1, justifyContent: "center" },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -0.8 },
  strike: {
    position: "absolute",
    left: -4,
    right: -4,
    top: "50%",
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.strike,
    transformOrigin: "left",
  },
  count: { ...tight, fontFamily: fonts.body, fontSize: 22 },
  room: { flex: 1 },
  food: { height: 56 },
});
